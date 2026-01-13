/**
 * Utilities for working with PDF through pdf-lib
 */

import { PDFDocument } from 'pdf-lib';
import type { ImageFile } from './files';
import { ErrorType } from './errorHandler';

/**
 * Convert images to PDF
 * Each image becomes a separate page
 */
export async function convertImagesToPdf(images: ImageFile[]): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error('No images to convert. Please add at least one image.');
  }

  const pdfDoc = await PDFDocument.create();

  for (const image of images) {
    try {
      // Read file as byte array
      const arrayBuffer = await image.file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Determine image type
      let imageType: 'jpg' | 'png';
      if (image.file.type === 'image/png') {
        imageType = 'png';
      } else {
        imageType = 'jpg';
      }

      // Embed image in PDF
      let pdfImage;
      if (imageType === 'png') {
        pdfImage = await pdfDoc.embedPng(uint8Array);
      } else {
        pdfImage = await pdfDoc.embedJpg(uint8Array);
      }

      // Create new page with image dimensions
      const page = pdfDoc.addPage([pdfImage.width, pdfImage.height]);

      // Draw image on page
      page.drawImage(pdfImage, {
        x: 0,
        y: 0,
        width: pdfImage.width,
        height: pdfImage.height,
      });
    } catch (error) {
      console.error(`Failed to add image ${image.file.name} to PDF:`, error);
      throw new Error(`Failed to process image ${image.file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Generate PDF
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Sanitize filename to prevent path traversal attacks
 */
function sanitizeFilename(filename: string): string {
  // Remove path separators and dangerous characters
  const sanitized = filename
    .replace(/[\/\\?%*:|"<>]/g, '') // Remove path separators and special chars
    .replace(/^\.+/, '') // Remove leading dots
    .trim();

  // Ensure it has .pdf extension
  const nameWithoutExt = sanitized.replace(/\.pdf$/i, '');
  return nameWithoutExt || 'images';
}

/**
 * Download PDF file
 * Returns a Promise that resolves after successful download
 */
export function downloadPdf(pdfBytes: Uint8Array, filename: string = 'images.pdf'): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      // Sanitize filename to prevent security issues
      const safeFilename = `${sanitizeFilename(filename)}.pdf`;

      // Create a new ArrayBuffer to ensure compatibility with Blob
      const buffer = new ArrayBuffer(pdfBytes.length);
      const view = new Uint8Array(buffer);
      view.set(pdfBytes);

      const blob = new Blob([buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = safeFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Give browser time to download the file
      setTimeout(() => {
        URL.revokeObjectURL(url);
        resolve();
      }, 500); // Increased delay to ensure successful download
    } catch (error) {
      reject(new Error(`Failed to download PDF: ${error instanceof Error ? error.message : 'Unknown error'}`));
    }
  });
}
