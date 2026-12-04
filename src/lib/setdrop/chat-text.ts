// The support chat is told to answer in plain prose, but the model still sometimes
// emits Markdown (**bold**, `code`, # headings, [links](url)), and the widget shows
// text as-is, so readers see stray asterisks. Strip the markers and keep the words.
// This runs on partial text while a reply streams, so a lone "**" is removed too.

export function stripChatMarkdown(text: string): string {
  return text
    // [label](https://url) -> label (https://url)
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1 ($2)')
    // Headings at the start of a line.
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    // Bold and bold-italic markers, including an unmatched one mid-stream.
    .replace(/\*{2,3}/g, '')
    // __bold__ pairs (a single underscore inside a word or URL is left alone).
    .replace(/__([^_\n]+)__/g, '$1')
    // Inline code and code fences.
    .replace(/`{1,3}/g, '');
}
