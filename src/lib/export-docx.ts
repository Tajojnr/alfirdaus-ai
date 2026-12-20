// src/lib/export-docx.ts

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
} from 'docx';
import { saveAs } from 'file-saver';
import { Message, ExportOptions } from '@/types';

function isArabic(text: string): boolean {
  const arabicPattern =
    /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicPattern.test(text);
}

function parseInlineFormatting(
  text: string,
  fontSize: number,
  rtl: boolean
): TextRun[] {
  const runs: TextRun[] = [];
  const font = rtl ? 'Traditional Arabic' : 'Calibri';
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/);

  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**')) {
      runs.push(
        new TextRun({
          text: part.slice(2, -2),
          bold: true,
          size: fontSize * 2,
          font,
          rightToLeft: rtl,
        })
      );
    } else if (part.startsWith('*') && part.endsWith('*')) {
      runs.push(
        new TextRun({
          text: part.slice(1, -1),
          italics: true,
          size: fontSize * 2,
          font,
          rightToLeft: rtl,
        })
      );
    } else if (part.startsWith('`') && part.endsWith('`')) {
      runs.push(
        new TextRun({
          text: part.slice(1, -1),
          font: 'Courier New',
          size: fontSize * 2,
          rightToLeft: rtl,
        })
      );
    } else if (part) {
      runs.push(
        new TextRun({
          text: part,
          size: fontSize * 2,
          font,
          rightToLeft: rtl,
        })
      );
    }
  }
  return runs;
}

function parseContentToParagraphs(
  content: string,
  fontSize: number
): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  const lines = content.split('\n');
  const rtl = isArabic(content);
  const alignment = rtl ? AlignmentType.RIGHT : AlignmentType.LEFT;

  for (const line of lines) {
    // Headings
    const headingMatch = line.match(/^(#{1,6})\s(.+)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingLevels = [
        HeadingLevel.HEADING_1,
        HeadingLevel.HEADING_2,
        HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4,
        HeadingLevel.HEADING_5,
        HeadingLevel.HEADING_6,
      ];
      paragraphs.push(
        new Paragraph({
          heading: headingLevels[level - 1],
          alignment,
          bidirectional: rtl,
          children: [
            new TextRun({
              text: headingMatch[2],
              bold: true,
              size: (fontSize + 8 - level * 2) * 2,
              font: rtl ? 'Traditional Arabic' : 'Calibri',
              rightToLeft: rtl,
            }),
          ],
        })
      );
      continue;
    }

    // Empty line
    if (!line.trim()) {
      paragraphs.push(new Paragraph({ text: '' }));
      continue;
    }

    // Bullet points
    const bulletMatch = line.match(/^[-*+]\s(.+)/);
    if (bulletMatch) {
      paragraphs.push(
        new Paragraph({
          alignment,
          bidirectional: rtl,
          bullet: { level: 0 },
          children: parseInlineFormatting(bulletMatch[1], fontSize, rtl),
        })
      );
      continue;
    }

    // Regular paragraph
    paragraphs.push(
      new Paragraph({
        alignment,
        bidirectional: rtl,
        spacing: { after: 120 },
        children: parseInlineFormatting(line, fontSize, rtl),
      })
    );
  }

  return paragraphs;
}

export async function exportToDocx(
  messages: Message[],
  options: ExportOptions
): Promise<void> {
  const children: Paragraph[] = [];
  const rtl = isArabic(messages.map((m) => m.content).join(''));

  // Title
  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: options.title || 'Alfirdaus AI Document',
          bold: true,
          size: 48,
          font: rtl ? 'Traditional Arabic' : 'Calibri',
          color: '1E3A5F',
        }),
      ],
    })
  );

  // Author and date
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: `${options.author || 'Alfirdaus AI'} | ${new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}`,
          size: 22,
          color: '666666',
        }),
      ],
    })
  );

  // Divider
  children.push(
    new Paragraph({
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 3, color: 'C8B464' },
      },
      spacing: { after: 400 },
      children: [new TextRun({ text: '' })],
    })
  );

  // Filter messages
  const filteredMessages = messages.filter((m) => {
    if (m.role === 'system' && !options.includeSystemPrompt) return false;
    if (options.onlyAssistant && m.role !== 'assistant') return false;
    return true;
  });

  for (const message of filteredMessages) {
    const roleLabel =
      message.role === 'user'
        ? 'User'
        : message.role === 'assistant'
          ? 'Assistant'
          : 'System';
    const roleColor =
      message.role === 'user'
        ? '2563EB'
        : message.role === 'assistant'
          ? '059669'
          : '9CA3AF';

    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        children: [
          new TextRun({
            text: roleLabel,
            bold: true,
            size: 24,
            color: roleColor,
          }),
          ...(options.includeTimestamps
            ? [
                new TextRun({
                  text: `  (${new Date(message.timestamp).toLocaleString()})`,
                  size: 16,
                  color: '999999',
                }),
              ]
            : []),
        ],
      })
    );

    children.push(
      ...parseContentToParagraphs(message.content, options.fontSize || 12)
    );

    children.push(
      new Paragraph({
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E5E5E5' },
        },
        spacing: { before: 200, after: 200 },
        children: [new TextRun({ text: '' })],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: options.title || 'Alfirdaus AI Document',
                    size: 18,
                    color: '999999',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 18,
                    color: '999999',
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${options.title || 'document'}.docx`);
}