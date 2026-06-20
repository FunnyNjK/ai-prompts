// Unit tests for the `app:greet` IPC logic. These exercise the pure functions
// from greet.ts directly — no Electron runtime, no window, no IPC plumbing —
// which is exactly why the validation/handler logic lives in its own module.
import { describe, expect, it } from 'vitest';
import { handleGreet, parseGreetRequest } from './greet';

describe('parseGreetRequest (untrusted-input validation)', () => {
  it('accepts a valid request and trims the name', () => {
    expect(parseGreetRequest({ name: '  Ada  ' })).toEqual({ name: 'Ada' });
  });

  it('rejects non-object payloads', () => {
    expect(() => parseGreetRequest(null)).toThrow(TypeError);
    expect(() => parseGreetRequest('Ada')).toThrow(TypeError);
    expect(() => parseGreetRequest(42)).toThrow(TypeError);
  });

  it('rejects a missing or non-string name', () => {
    expect(() => parseGreetRequest({})).toThrow(TypeError);
    expect(() => parseGreetRequest({ name: 123 })).toThrow(TypeError);
  });

  it('rejects an empty or whitespace-only name', () => {
    expect(() => parseGreetRequest({ name: '' })).toThrow(RangeError);
    expect(() => parseGreetRequest({ name: '   ' })).toThrow(RangeError);
  });

  it('rejects an over-long name', () => {
    expect(() => parseGreetRequest({ name: 'x'.repeat(101) })).toThrow(RangeError);
  });

  it('ignores extra fields rather than trusting them', () => {
    expect(parseGreetRequest({ name: 'Ada', admin: true })).toEqual({ name: 'Ada' });
  });
});

describe('handleGreet', () => {
  it('builds the greeting message', () => {
    const response = handleGreet({ name: 'Ada' });
    expect(response.message).toBe('Hello, Ada!');
  });

  it('stamps the handling time', () => {
    const before = Date.now();
    const response = handleGreet({ name: 'Ada' });
    expect(response.at).toBeGreaterThanOrEqual(before);
    expect(response.at).toBeLessThanOrEqual(Date.now());
  });
});
