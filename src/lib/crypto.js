// Password hashing with Web Crypto PBKDF2-SHA256 (needs a secure context: https or localhost).
import { t } from '../i18n';

const enc = new TextEncoder();
export const ITERATIONS = 100000;

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));

export const cryptoAvailable = () => typeof crypto !== 'undefined' && !!crypto.subtle;

export const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)));

export async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations: ITERATIONS },
    key,
    256,
  );
  return toHex(bits);
}

/** Comparison that does not stop at the first different character. */
export function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Returns an error message, or '' when the password is acceptable. */
export function passwordProblem(pw) {
  if (pw.length < 8) return t('パスワードは8文字以上にしてください');
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return t('パスワードには英字と数字の両方を含めてください');
  return '';
}
