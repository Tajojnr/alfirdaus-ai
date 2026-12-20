// src/lib/export-pdf.ts

import jsPDF from 'jspdf';
import { Message, ExportOptions } from '@/types';

function isArabic(text: string): boolean {
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicPattern.test(text);
}

function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`{3}[\s\S]*?`{3}/g, (match) =>
      match.replace(/`{3}\w*\n?/g, '').trim()
    )
    .replace(/`(.*?)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-*+]\s/gm, '• ')
    .replace(/^>\s/gm, '  ')
    .replace(/---/g, '────────────────')
    .trim();
}

export async function exportToPDF(
  messages: Message[],
  options: ExportOptions
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // Title
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(options.title || 'Document', pageWidth / 2, y, { align: 'center' });
  y += 12;

  // Author and date
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  if (options.author) {
    doc.text(`Author: ${options.author}`, pageWidth / 2, y, { align: 'center' });
    y += 6;
  }
  doc.text(
    `Date: ${new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 10;

  // Divider line
  doc.setDrawColor(200, 180, 100);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;
  doc.setTextColor(0, 0, 0);

  // Filter messages
  const filteredMessages = messages.filter((m) => {
    if (m.role === 'system' && !options.includeSystemPrompt) return false;
    if (options.onlyAssistant && m.role !== 'assistant') return false;
    return true;
  });

  for (const message of filteredMessages) {
    const cleanContent = stripMarkdown(message.content);
    const roleLabel =
      message.role === 'user'
        ? 'User'
        : message.role === 'assistant'
          ? 'Assistant'
          : 'System';

    if (y > pageHeight - 40) {
      doc.addPage();
      y = margin;
    }

    // Role header
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    if (message.role === 'user') doc.setTextColor(37, 99, 235);
    else if (message.role === 'assistant') doc.setTextColor(5, 150, 105);
    else doc.setTextColor(156, 163, 175);

    doc.text(roleLabel, margin, y);

    if (options.includeTimestamps) {
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        new Date(message.timestamp).toLocaleString(),
        pageWidth - margin,
        y,
        { align: 'right' }
      );
    }
    y += 7;

    // Content
    doc.setFontSize(options.fontSize || 11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 40, 40);

    const lines = doc.splitTextToSize(cleanContent, contentWidth);
    for (const line of lines) {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = margin;
      }
      if (isArabic(line)) {
        doc.text(line, pageWidth - margin, y, { align: 'right' });
      } else {
        doc.text(line, margin, y);
      }
      y += 6;
    }
    y += 5;

    // Separator
    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.2);
    doc.line(margin + 10, y, pageWidth - margin - 10, y);
    y += 8;
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });
  }

  doc.save(`${options.title || 'document'}.pdf`);
}