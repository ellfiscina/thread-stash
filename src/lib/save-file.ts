// Safari on iPhone and iPad only: true in an app opened from the home screen
const isHomeScreenApp = () =>
  'standalone' in navigator && navigator.standalone === true;

// Hands a file to the person: 'saved' to their downloads, 'shared' from the
// share sheet, 'closed' if they closed that, or 'blocked' if the browser wants
// another press first, because making the file took too long.
export async function saveFile(file: File) {
  // A download in a home screen app opens a preview with no way back, which
  // would lose the pattern. The share sheet has Save to Files instead.
  if (isHomeScreenApp() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      const name = error instanceof DOMException ? error.name : '';
      if (name === 'AbortError') return 'closed';
      if (name === 'NotAllowedError') return 'blocked';
      throw error;
    }
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return 'saved';
}
