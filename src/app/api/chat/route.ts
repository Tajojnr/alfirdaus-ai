// src/app/api/chat/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { AI_MODELS } from '@/lib/constants';

export const runtime = 'edge';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

function isAnthropicMessage(value: unknown): value is AnthropicMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    'role' in value &&
    (value.role === 'user' || value.role === 'assistant') &&
    'content' in value &&
    typeof value.content === 'string'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { provider, model, apiKey, messages, system } = body;

    if (
      provider !== 'anthropic' ||
      typeof model !== 'string' ||
      !AI_MODELS.some(
        (availableModel) =>
          availableModel.id === model &&
          availableModel.provider === 'anthropic'
      ) ||
      typeof apiKey !== 'string' ||
      !apiKey.trim() ||
      !Array.isArray(messages) ||
      messages.length === 0 ||
      !messages.every(isAnthropicMessage) ||
      (system !== undefined && typeof system !== 'string')
    ) {
      return NextResponse.json(
        { error: 'Invalid Anthropic request parameters.' },
        { status: 400 }
      );
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 8192,
        system: system || '',
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error: unknown = await response.json().catch(() => null);
      const errorMessage =
        typeof error === 'object' &&
        error !== null &&
        'error' in error &&
        typeof error.error === 'object' &&
        error.error !== null &&
        'message' in error.error &&
        typeof error.error.message === 'string'
          ? error.error.message
          : `Anthropic request failed (${response.status}).`;
      return NextResponse.json(
        { error: errorMessage },
        {
          status: response.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    return new NextResponse(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-store',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Internal server error',
      },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}