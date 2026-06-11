import { ServiceUnavailableException } from '@nestjs/common';

export default async function fetchJson<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  } catch {
    throw new ServiceUnavailableException('External service is unavailable');
  }
  if (!res.ok) {
    throw new ServiceUnavailableException('External service returned an error');
  }
  return res.json() as Promise<T>;
}
