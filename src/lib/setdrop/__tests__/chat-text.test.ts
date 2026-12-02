import { describe, expect, it } from 'vitest';
import { stripChatMarkdown } from '../chat-text';

describe('stripChatMarkdown', () => {
  it('removes bold markers and keeps the words', () => {
    expect(stripChatMarkdown('Go to **Plan Set** in the top nav, then **Crates**.'))
      .toBe('Go to Plan Set in the top nav, then Crates.');
  });
  it('removes an unmatched marker while a reply is still streaming', () => {
    expect(stripChatMarkdown('Open **Plan')).toBe('Open Plan');
  });
  it('removes headings, code ticks and __bold__', () => {
    expect(stripChatMarkdown('## Steps\nClick `Export` then __Save__.')).toBe('Steps\nClick Export then Save.');
  });
  it('turns Markdown links into label (url)', () => {
    expect(stripChatMarkdown('See [the guide](https://setlab.ai/help/import).'))
      .toBe('See the guide (https://setlab.ai/help/import).');
  });
  it('leaves plain text, URLs and snake_case alone', () => {
    const plain = 'Visit setlab.ai/help/import or use re_engagement_send. 3 * 4 is fine.';
    expect(stripChatMarkdown(plain)).toBe(plain);
  });
});
