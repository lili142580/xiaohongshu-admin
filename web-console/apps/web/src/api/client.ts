interface ApiEnvelope<T> {
  code: number;
  msg: string;
  data: T;
}

function isApiEnvelope<T>(payload: unknown): payload is ApiEnvelope<T> {
  return typeof payload === 'object' && payload !== null && 'code' in payload && 'msg' in payload && 'data' in payload;
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    credentials: 'include',
    ...options,
    headers,
  });

  const raw = await response.text();
  const payload = raw ? safelyParse(raw) : {};

  if (!response.ok || (isApiEnvelope<T>(payload) && payload.code !== 200)) {
    const message = isApiEnvelope<T>(payload)
      ? payload.msg
      : typeof payload === 'object' && payload !== null && 'detail' in payload
        ? String((payload as { detail?: string }).detail || `HTTP ${response.status}`)
        : `HTTP ${response.status}`;
    throw new Error(message);
  }

  return isApiEnvelope<T>(payload) ? payload.data : payload as T;
}

function safelyParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}
