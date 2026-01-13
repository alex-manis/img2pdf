/**
 * Utilities for working with image files
 */

export interface ImageFile {
  id: string;
  file: File;
  preview: string;
}

// Maximum file size: 50MB per file (prevent DoS attacks)
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
// Maximum number of files
export const MAX_FILE_COUNT = 100;
// Maximum total size: 500MB (10x max file size)
export const MAX_TOTAL_SIZE = MAX_FILE_SIZE * 10; // 500MB

/**
 * Image file validation
 */
export function isValidImageFile(file: File): boolean {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return false;
  }
  
  // Check MIME type
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  if (!validTypes.includes(file.type)) {
    return false;
  }
  
  // Check file extension as additional validation
  const fileName = file.name.toLowerCase();
  const validExtensions = ['.jpg', '.jpeg', '.png'];
  const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
  
  return hasValidExtension;
}

/**
 * Create preview for file
 */
export function createImagePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // Add timeout to prevent hanging on corrupted files
    const timeout = setTimeout(() => {
      reader.abort();
      reject(new Error('File reading timeout - file may be corrupted'));
    }, 30000); // 30 second timeout
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      clearTimeout(timeout);
      const result = e.target?.result;
      if (typeof result === 'string') {
        resolve(result);
      } else {
        reject(new Error('Failed to create preview'));
      }
    };
    
    reader.onerror = () => {
      clearTimeout(timeout);
      reject(new Error('Failed to read file'));
    };
    
    reader.onabort = () => {
      clearTimeout(timeout);
      reject(new Error('File reading was aborted'));
    };
    
    try {
      reader.readAsDataURL(file);
    } catch (error) {
      clearTimeout(timeout);
      reject(new Error(`Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`));
    }
  });
}

/**
 * Process uploaded files
 * Returns processed files and validation errors
 */
export async function processImageFiles(
  files: FileList | null
): Promise<{ images: ImageFile[]; errors: string[] }> {
  if (!files || files.length === 0) {
    return { images: [], errors: [] };
  }

  const imageFiles: ImageFile[] = [];
  const errors: string[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`${file.name}: File size (${formatFileSize(file.size)}) exceeds the maximum allowed size of ${formatFileSize(MAX_FILE_SIZE)}.`);
      continue;
    }
    
    if (!isValidImageFile(file)) {
      errors.push(`${file.name}: Invalid file type. Only JPG and PNG images are allowed.`);
      continue;
    }
    
    try {
      const preview = await createImagePreview(file);
      imageFiles.push({
        id: `${Date.now()}-${i}-${Math.random()}`,
        file,
        preview,
      });
    } catch (error) {
      console.error(`Failed to process file ${file.name}:`, error);
      errors.push(`${file.name}: Failed to read file. The file may be corrupted or inaccessible.`);
      // Continue processing other files
    }
  }
  
  return { images: imageFiles, errors };
}

/**
 * Format file size in human-readable format
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Release preview resources
 * DataURL (data:) doesn't require release, only blob: URL
 */
export function revokeImagePreview(preview: string): void {
  if (preview.startsWith('blob:')) {
    URL.revokeObjectURL(preview);
  }
  // DataURL (data:image/...) doesn't require release
}

/**
 * Release all preview resources
 */
export function revokeAllPreviews(images: ImageFile[]): void {
  images.forEach(img => revokeImagePreview(img.preview));
}
