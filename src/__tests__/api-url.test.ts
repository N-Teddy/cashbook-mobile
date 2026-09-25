import { describe, expect, it } from 'vitest';
import { normalizeApiUrl } from '@/config/api-url.service';

describe('normalizeApiUrl', () => {
  it('should trim whitespace', () => {
    expect(normalizeApiUrl('  https://abc.ngrok.app  ')).toBe('https://abc.ngrok.app/api/v1');
  });

  it('should add https:// by default to ngrok and remote URLs', () => {
    expect(normalizeApiUrl('abc.ngrok-free.app')).toBe('https://abc.ngrok-free.app/api/v1');
    expect(normalizeApiUrl('api.mycashbook.com')).toBe('https://api.mycashbook.com/api/v1');
  });

  it('should add http:// to localhost and local LAN IPs', () => {
    expect(normalizeApiUrl('localhost:3000')).toBe('http://localhost:3000/api/v1');
    expect(normalizeApiUrl('192.168.1.100:3000')).toBe('http://192.168.1.100:3000/api/v1');
    expect(normalizeApiUrl('10.0.0.5:3000')).toBe('http://10.0.0.5:3000/api/v1');
  });

  it('should preserve existing http/https protocols', () => {
    expect(normalizeApiUrl('http://my-server.com')).toBe('http://my-server.com/api/v1');
    expect(normalizeApiUrl('https://my-server.com')).toBe('https://my-server.com/api/v1');
  });

  it('should strip trailing slashes before appending /api/v1', () => {
    expect(normalizeApiUrl('https://abc.ngrok.app/')).toBe('https://abc.ngrok.app/api/v1');
    expect(normalizeApiUrl('https://abc.ngrok.app///')).toBe('https://abc.ngrok.app/api/v1');
  });

  it('should not duplicate /api/v1 if already present', () => {
    expect(normalizeApiUrl('https://abc.ngrok.app/api/v1')).toBe('https://abc.ngrok.app/api/v1');
    expect(normalizeApiUrl('https://abc.ngrok.app/api/v1/')).toBe('https://abc.ngrok.app/api/v1');
    expect(normalizeApiUrl('http://localhost:3000/api/v1')).toBe('http://localhost:3000/api/v1');
  });
});
