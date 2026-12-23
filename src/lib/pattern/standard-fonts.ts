// Fonts every PDF reader is expected to have, such as Helvetica and Zapf
// Dingbats. A PDF may use them without including them, and its symbols stay
// blank without these. Each is fetched from our own site when a PDF needs it.
const files: Record<string, URL> = {
  'FoxitDingbats.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitDingbats.pfb',
    import.meta.url,
  ),
  'FoxitFixed.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitFixed.pfb',
    import.meta.url,
  ),
  'FoxitFixedBold.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitFixedBold.pfb',
    import.meta.url,
  ),
  'FoxitFixedBoldItalic.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitFixedBoldItalic.pfb',
    import.meta.url,
  ),
  'FoxitFixedItalic.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitFixedItalic.pfb',
    import.meta.url,
  ),
  'FoxitSerif.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitSerif.pfb',
    import.meta.url,
  ),
  'FoxitSerifBold.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitSerifBold.pfb',
    import.meta.url,
  ),
  'FoxitSerifBoldItalic.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitSerifBoldItalic.pfb',
    import.meta.url,
  ),
  'FoxitSerifItalic.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitSerifItalic.pfb',
    import.meta.url,
  ),
  'FoxitSymbol.pfb': new URL(
    'pdfjs-dist/standard_fonts/FoxitSymbol.pfb',
    import.meta.url,
  ),
  'LiberationSans-Bold.ttf': new URL(
    'pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf',
    import.meta.url,
  ),
  'LiberationSans-BoldItalic.ttf': new URL(
    'pdfjs-dist/standard_fonts/LiberationSans-BoldItalic.ttf',
    import.meta.url,
  ),
  'LiberationSans-Italic.ttf': new URL(
    'pdfjs-dist/standard_fonts/LiberationSans-Italic.ttf',
    import.meta.url,
  ),
  'LiberationSans-Regular.ttf': new URL(
    'pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',
    import.meta.url,
  ),
};

// Given to pdf.js, which asks for a font by its file name.
export class StandardFonts {
  async fetch({ filename }: { filename: string }) {
    const response = await fetch(files[filename]);
    if (!response.ok) throw new Error(`No font at ${response.url}`);
    return new Uint8Array(await response.arrayBuffer());
  }
}
