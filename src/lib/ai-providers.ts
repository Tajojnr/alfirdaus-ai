export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ApiKeys {
  openai?: string;
  anthropic?: string;
  gemini?: string;
  groq?: string;
}

export interface StreamParams {
  model: string;
  messages: Message[];
  apiKeys: ApiKeys;
  onChunk: (chunk: string) => void;
  systemPrompt?: string;
  signal?: AbortSignal;
}

export async function generateAnthropicStream(
  messages: Message[],
  apiKey: string,
  model: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal
) {
  if (!apiKey) {
    throw new Error('Please add your Anthropic API key in Settings.');
  }

  const systemMessages = messages
    .filter((message) => message.role === 'system')
    .map((message) => message.content);
  const conversationMessages = messages.filter(
    (message) => message.role !== 'system'
  );

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      provider: 'anthropic',
      model,
      apiKey,
      messages: conversationMessages,
      system: systemMessages.join('\n\n'),
    }),
  });

  if (!response.ok) {
    const errorData: unknown = await response.json().catch(() => null);
    const errorMessage =
      typeof errorData === 'object' &&
      errorData !== null &&
      'error' in errorData &&
      typeof errorData.error === 'string'
        ? errorData.error
        : `Anthropic request failed (${response.status}).`;
    throw new Error(errorMessage);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('Failed to open the Anthropic response stream.');

  const decoder = new TextDecoder();
  let buffer = '';

  const processLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data: ')) return;

    const data = trimmed.slice(6);
    if (data === '[DONE]') return;

    let event: unknown;
    try {
      event = JSON.parse(data);
    } catch {
      throw new Error('Received an invalid Anthropic stream event.');
    }

    if (
      typeof event === 'object' &&
      event !== null &&
      'type' in event &&
      event.type === 'content_block_delta' &&
      'delta' in event &&
      typeof event.delta === 'object' &&
      event.delta !== null &&
      'text' in event.delta &&
      typeof event.delta.text === 'string'
    ) {
      onChunk(event.delta.text);
    } else if (
      typeof event === 'object' &&
      event !== null &&
      'type' in event &&
      event.type === 'error' &&
      'error' in event &&
      typeof event.error === 'object' &&
      event.error !== null &&
      'message' in event.error &&
      typeof event.error.message === 'string'
    ) {
      throw new Error(event.error.message);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) processLine(line);
    if (done) {
      if (buffer) processLine(buffer);
      break;
    }
  }
}

/**
 * Groq Streaming (100% Free via Groq API)
 */
export async function generateGroqStream(
  messages: Message[],
  apiKey: string,
  model: string,
  onChunk: (chunk: string) => void,
  systemPrompt?: string,
  signal?: AbortSignal
) {
  if (!apiKey) {
    throw new Error('مفتاح Groq API غير مدخل. يمكنك الحصول عليه مجاناً من console.groq.com');
  }

  const formattedMessages = systemPrompt 
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: formattedMessages.map(m => ({ role: m.role, content: m.content })),
      stream: true,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `خطأ في اتصال Groq (${response.status})`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('فشل فتح مجرى البيانات');

  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === 'data: [DONE]') continue;

      if (trimmed.startsWith('data: ')) {
        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) onChunk(delta);
        } catch {
          // ignore chunk parse error
        }
      }
    }
  }
}

/**
 * Google Gemini Streaming
 */
export async function generateGeminiStream(
  messages: Message[],
  apiKey: string,
  model: string,
  onChunk: (chunk: string) => void,
  systemPrompt?: string,
  signal?: AbortSignal
) {
  if (!apiKey) {
    throw new Error('مفتاح Google Gemini API غير مدخل. احصل عليه مجاناً من aistudio.google.com');
  }

  let targetModel = model;
  if (model === 'gemini-2.0-flash' || model === 'gemini-2.0-flash-exp') {
    targetModel = 'gemini-2.0-flash-exp';
  } else if (model === 'gemini-1.5-pro') {
    targetModel = 'gemini-1.5-pro';
  } else if (model === 'gemini-1.5-flash') {
    targetModel = 'gemini-1.5-flash';
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:streamGenerateContent?alt=sse&key=${apiKey}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const requestBody = {
    contents,
    generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    ],
    ...(systemPrompt
      ? { systemInstruction: { parts: [{ text: systemPrompt }] } }
      : {}),
  };

  const response = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `خطأ Gemini (${response.status})`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('فشل مجرى البيانات');

  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;

      try {
        const json = JSON.parse(trimmed.slice(6));
        const textChunk = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textChunk) onChunk(textChunk);
      } catch {
        // Skip incomplete chunks
      }
    }
  }
}

/**
 * OpenAI Streaming
 */
export async function generateOpenAIStream(
  messages: Message[],
  apiKey: string,
  model: string,
  onChunk: (chunk: string) => void,
  systemPrompt?: string,
  signal?: AbortSignal
) {
  if (!apiKey) {
    throw new Error('مفتاح OpenAI API غير مدخل في الإعدادات.');
  }

  const formattedMessages = systemPrompt 
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: formattedMessages.map(m => ({ role: m.role, content: m.content })),
      stream: true,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `خطأ OpenAI (${response.status})`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('فشل مجرى البيانات');

  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === 'data: [DONE]') continue;

      if (trimmed.startsWith('data: ')) {
        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) onChunk(delta);
        } catch {
          // ignore parse error
        }
      }
    }
  }
}

/**
 * Main Dispatcher
 */
export async function generateAIResponse(params: StreamParams): Promise<void> {
  const { model, messages, apiKeys, onChunk, systemPrompt, signal } = params;

  if (model.startsWith('claude-')) {
    const requestMessages = systemPrompt
      ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
      : messages;
    return generateAnthropicStream(
      requestMessages,
      apiKeys.anthropic || '',
      model,
      onChunk,
      signal
    );
  }

  if (model.startsWith('llama-') || model.startsWith('deepseek-')) {
    return generateGroqStream(messages, apiKeys.groq || '', model, onChunk, systemPrompt, signal);
  }

  if (model.startsWith('gemini-')) {
    return generateGeminiStream(messages, apiKeys.gemini || '', model, onChunk, systemPrompt, signal);
  }

  if (model.startsWith('gpt-')) {
    return generateOpenAIStream(messages, apiKeys.openai || '', model, onChunk, systemPrompt, signal);
  }

  throw new Error(`نموذج غير معروف: ${model}`);
}