import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function timestamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

export async function exportAllToPng(containerEl: HTMLElement): Promise<void> {
  document.body.classList.add('exporting');
  try {
    const canvas = await html2canvas(containerEl, {
      backgroundColor: '#ffffff',
      scale: Math.max(2, window.devicePixelRatio || 1),
      useCORS: true,
      logging: false,
      windowWidth: document.documentElement.scrollWidth,
      windowHeight: document.documentElement.scrollHeight,
    });
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `hanzi-cards-${timestamp()}.png`;
    a.click();
  } finally {
    document.body.classList.remove('exporting');
  }
}

export async function exportAllToPdf(
  containerEl: HTMLElement,
  cardHeightPx: number,
  gapPx: number
): Promise<void> {
  document.body.classList.add('exporting');
  try {
    const canvas = await html2canvas(containerEl, {
      backgroundColor: '#ffffff',
      scale: Math.max(2, window.devicePixelRatio || 1),
      useCORS: true,
      logging: false,
      windowWidth: document.documentElement.scrollWidth,
      windowHeight: document.documentElement.scrollHeight,
    });

    const imgWidthPx = canvas.width;
    const imgHeightPx = canvas.height;

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const scaleToWidth = pageWidth / imgWidthPx; // px -> mm scaling factor

    const idealSliceHeightPx = pageHeight / scaleToWidth; // the px height that fits one page
    const blockPx = Math.max(1, cardHeightPx + gapPx); // predictable block height

    let y = 0;
    let isFirst = true;

    while (y < imgHeightPx) {
      let sliceHeightPx = idealSliceHeightPx;
      // try to align to nearest block boundary to avoid splitting a card
      const remainder = sliceHeightPx % blockPx;
      if (remainder > blockPx / 2) {
        sliceHeightPx = sliceHeightPx + (blockPx - remainder);
      } else {
        sliceHeightPx = sliceHeightPx - remainder;
        if (sliceHeightPx < blockPx) sliceHeightPx = blockPx;
      }

      if (y + sliceHeightPx > imgHeightPx) {
        sliceHeightPx = imgHeightPx - y; // last slice
      }

      // draw slice onto a temporary canvas
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = imgWidthPx;
      pageCanvas.height = Math.ceil(sliceHeightPx);
      const ctx = pageCanvas.getContext('2d');
      if (!ctx) break;
      ctx.drawImage(canvas, 0, y, imgWidthPx, sliceHeightPx, 0, 0, imgWidthPx, sliceHeightPx);

      const imgData = pageCanvas.toDataURL('image/png');
      const renderedHeightMm = (pageCanvas.height * pageWidth) / imgWidthPx;

      if (!isFirst) doc.addPage();
      isFirst = false;

      doc.addImage(imgData, 'PNG', 0, 0, pageWidth, renderedHeightMm);

      y += sliceHeightPx;
    }

    doc.save(`hanzi-cards-${timestamp()}.pdf`);
  } finally {
    document.body.classList.remove('exporting');
  }
}
