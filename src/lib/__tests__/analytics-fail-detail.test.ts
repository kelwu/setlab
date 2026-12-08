import { describe, it, expect } from 'vitest';
import { failDetailParams, sanitizeErrorMessage } from '../analytics';

describe('failDetailParams', () => {
  it('rounds file size to one decimal MB', () => {
    expect(failDetailParams({ fileSizeBytes: 52_428_800 }).file_size_mb).toBe(50);
    expect(failDetailParams({ fileSizeBytes: 73_400_320 }).file_size_mb).toBe(70);
    expect(failDetailParams({ fileSizeBytes: 1_572_864 }).file_size_mb).toBe(1.5);
  });

  it('omits fields that are missing', () => {
    expect(failDetailParams({})).toEqual({});
  });

  it('stringifies and includes the status', () => {
    expect(failDetailParams({ status: 413 }).error_status).toBe('413');
  });

  it('ignores a non-finite size', () => {
    expect(failDetailParams({ fileSizeBytes: NaN })).toEqual({});
  });
});

describe('sanitizeErrorMessage', () => {
  it('scrubs UUIDs and storage paths', () => {
    const msg = sanitizeErrorMessage('Upload failed for 3f2b8c1e-1a2b-4c3d-8e9f-0123456789ab/lib/db.bin');
    expect(msg).not.toMatch(/3f2b8c1e/);
    expect(msg).toContain('<id>');
  });

  it('scrubs emails', () => {
    expect(sanitizeErrorMessage('bad user dj@example.com')).toBe('bad user <email>');
  });

  it('truncates to 100 chars (the GA4 limit)', () => {
    expect(sanitizeErrorMessage('x'.repeat(300))).toHaveLength(100);
  });

  it('keeps the useful part of a size error', () => {
    expect(sanitizeErrorMessage('Storage upload failed: The object exceeded the maximum allowed size'))
      .toBe('Storage upload failed: The object exceeded the maximum allowed size');
  });
});
