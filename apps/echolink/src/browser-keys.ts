import { AsyncLocalStorage } from 'node:async_hooks';
import type { Request, Response, NextFunction } from 'express';

export const KEY_PROVIDERS = ['gemini', 'resend', 'sendgrid', 'minimax', 'heygen'] as const;
type KeyProvider = typeof KEY_PROVIDERS[number];
const requestKeys = new AsyncLocalStorage<Record<string, string>>();

export function attachBrowserKeys(req: Request, res: Response, next: NextFunction): void {
  const values: Record<string, string> = {};
  for (const name of [...KEY_PROVIDERS, 'model', 'from-email', 'from-name']) {
    const value = req.get(`x-echo-key-${name}`)?.trim() || '';
    if (value.length > 500 || /[\r\n]/.test(value)) {
      res.status(400).json({ error: 'invalid_browser_key_header' }); return;
    }
    values[name] = value;
  }
  requestKeys.run(values, next);
}

export function browserKey(provider: KeyProvider): string {
  return requestKeys.getStore()?.[provider] || '';
}

export function browserSetting(name: 'model' | 'from-email' | 'from-name'): string {
  return requestKeys.getStore()?.[name] || '';
}
