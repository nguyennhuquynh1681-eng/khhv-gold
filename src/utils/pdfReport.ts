import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

export async function exportA4PagesToPdf(
  container: HTMLElement,
  filename: string
): Promise<void> {
  const pageNodes = Array.from(container.querySelectorAll<HTMLElement>('.a4-pdf-page'));
  if (pageNodes.length === 0) {
    throw new Error('Không tìm thấy trang báo cáo A4 để xuất PDF.');
  }

  // Chờ font tiếng Việt load xong để đảm bảo không lỗi dấu
  if (document.fonts && typeof document.fonts.ready === 'object') {
    try {
      await document.fonts.ready;
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;

  for (let i = 0; i < pageNodes.length; i += 1) {
    const node = pageNodes[i];
    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width: node.offsetWidth || 794,
      height: node.offsetHeight || 1123,
      style: {
        transform: 'none',
        margin: '0',
        boxShadow: 'none',
      },
    });

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  }

  const safeName = filename
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_');

  pdf.save(safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`);
}
