import type { jsPDF } from "jspdf";

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

let cachedFonts: { regular: string; bold: string } | null = null;

async function loadFontBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`フォントの読み込みに失敗しました: ${url}`);
  const buf = await res.arrayBuffer();
  return arrayBufferToBase64(buf);
}

/** Registers the self-hosted Noto Sans JP font with a jsPDF instance so Japanese text renders correctly. */
export async function registerJapaneseFont(pdf: jsPDF): Promise<void> {
  if (!cachedFonts) {
    const [regular, bold] = await Promise.all([
      loadFontBase64("/fonts/NotoSansJP-Regular.ttf"),
      loadFontBase64("/fonts/NotoSansJP-Bold.ttf"),
    ]);
    cachedFonts = { regular, bold };
  }
  pdf.addFileToVFS("NotoSansJP-Regular.ttf", cachedFonts.regular);
  pdf.addFont("NotoSansJP-Regular.ttf", "NotoSansJP", "normal");
  pdf.addFileToVFS("NotoSansJP-Bold.ttf", cachedFonts.bold);
  pdf.addFont("NotoSansJP-Bold.ttf", "NotoSansJP", "bold");
  pdf.setFont("NotoSansJP", "normal");
}
