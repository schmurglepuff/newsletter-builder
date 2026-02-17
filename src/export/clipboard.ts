export async function copyHtmlToClipboard(html: string): Promise<void> {
  const blob = new Blob([html], { type: 'text/html' });
  const textBlob = new Blob([html], { type: 'text/plain' });
  const item = new ClipboardItem({
    'text/html': blob,
    'text/plain': textBlob,
  });
  await navigator.clipboard.write([item]);
}

export async function copyPlainHtmlToClipboard(html: string): Promise<void> {
  await navigator.clipboard.writeText(html);
}
