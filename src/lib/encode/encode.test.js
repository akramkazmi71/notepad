import { describe, test, expect } from 'vitest';
import {
  base64Encode,
  base64Decode,
  urlEncode,
  urlDecode,
  htmlEncode,
  htmlDecode,
  decodeJwt,
  parseTimestamp,
  hashAll,
  uuidV4,
} from './index';

describe('base64', () => {
  test('UTF-8 safe round trip', () => {
    const s = 'héllo 世界 🚀';
    expect(base64Decode(base64Encode(s))).toBe(s);
  });
  test('URL-safe variant has no +/=', () => {
    const enc = base64Encode('???>>>', true);
    expect(enc).not.toMatch(/[+/=]/);
    expect(base64Decode(enc, true)).toBe('???>>>');
  });
});

describe('url', () => {
  test('component vs full', () => {
    expect(urlEncode('a b/c?d=1')).toBe('a%20b%2Fc%3Fd%3D1');
    expect(urlEncode('a b/c?d=1', true)).toBe('a%20b/c?d=1');
    expect(urlDecode('a%20b')).toBe('a b');
  });
});

describe('html entities', () => {
  test('encode and decode', () => {
    expect(htmlEncode('<a href="x">&')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;');
    expect(htmlDecode('&lt;a&gt;&#39;&#x41;')).toBe("<a>'A");
  });
});

describe('jwt', () => {
  // {"alg":"HS256"} . {"name":"Al","exp":1} . sig  (signature not verified)
  const token =
    'eyJhbGciOiJIUzI1NiJ9.eyJuYW1lIjoiQWwiLCJleHAiOjF9.abc';
  test('decodes header and payload, flags expired', () => {
    const { header, payload, expired, times } = decodeJwt(token);
    expect(header.alg).toBe('HS256');
    expect(payload.name).toBe('Al');
    expect(expired).toBe(true);
    expect(times.exp.iso).toContain('1970');
  });
});

describe('timestamp', () => {
  test('auto-detects seconds vs milliseconds', () => {
    expect(parseTimestamp('0').unit).toBe('seconds');
    expect(parseTimestamp('1700000000').utc).toContain('2023');
    expect(parseTimestamp('1700000000000').unit).toBe('milliseconds');
  });
});

describe('hash + uuid', () => {
  test('md5 and sha digests', async () => {
    const h = await hashAll('abc');
    expect(h.md5).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(h.sha256).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  test('uuid v4 bulk', () => {
    const ids = uuidV4(3).split('\n');
    expect(ids).toHaveLength(3);
    expect(ids[0]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
