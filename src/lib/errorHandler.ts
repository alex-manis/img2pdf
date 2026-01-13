/**
 * Error handler utility for file validation and processing errors
 */

export enum ErrorType {
  FILE_SIZE_EXCEEDED = 'FILE_SIZE_EXCEEDED',
  FILE_COUNT_EXCEEDED = 'FILE_COUNT_EXCEEDED',
  TOTAL_SIZE_EXCEEDED = 'TOTAL_SIZE_EXCEEDED',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  FILE_READ_ERROR = 'FILE_READ_ERROR',
  CONVERSION_ERROR = 'CONVERSION_ERROR',
  DOWNLOAD_ERROR = 'DOWNLOAD_ERROR',
  GENERIC_ERROR = 'GENERIC_ERROR',
}

export interface ValidationError {
  type: ErrorType;
  message: string;
  fileName?: string;
  fileSize?: number;
  maxSize?: number;
  currentCount?: number;
  maxCount?: number;
  totalSize?: number;
  maxTotalSize?: number;
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Create user-friendly error message
 */
export function createErrorMessage(error: ValidationError): string {
  switch (error.type) {
    case ErrorType.FILE_SIZE_EXCEEDED:
      return `${error.fileName || 'File'}: File size (${formatFileSize(error.fileSize || 0)}) exceeds the maximum allowed size of ${formatFileSize(error.maxSize || 0)}.`;
    
    case ErrorType.FILE_COUNT_EXCEEDED:
      return `Maximum ${error.maxCount} images allowed. You currently have ${error.currentCount} images and tried to add more.`;
    
    case ErrorType.TOTAL_SIZE_EXCEEDED:
      return `Total file size (${formatFileSize(error.totalSize || 0)}) exceeds the maximum allowed total size of ${formatFileSize(error.maxTotalSize || 0)}. Please reduce the number or size of images.`;
    
    case ErrorType.INVALID_FILE_TYPE:
      return `${error.fileName || 'File'}: Invalid file type. Only JPG and PNG images are allowed.`;
    
    case ErrorType.FILE_READ_ERROR:
      return `${error.fileName || 'File'}: Failed to read file. The file may be corrupted or inaccessible.`;
    
    case ErrorType.CONVERSION_ERROR:
      return `Failed to convert images to PDF: ${error.message}`;
    
    case ErrorType.DOWNLOAD_ERROR:
      return `Failed to download PDF: ${error.message}`;
    
    case ErrorType.GENERIC_ERROR:
    default:
      return error.message || 'An unexpected error occurred. Please try again.';
  }
}

/**
 * Validate file and return error if invalid
 */
export function validateFile(
  file: File,
  maxFileSize: number
): ValidationError | null {
  // Check file size
  if (file.size > maxFileSize) {
    return {
      type: ErrorType.FILE_SIZE_EXCEEDED,
      message: `File size exceeds ${formatFileSize(maxFileSize)}`,
      fileName: file.name,
      fileSize: file.size,
      maxSize: maxFileSize,
    };
  }

  // Check file type
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const fileName = file.name.toLowerCase();
  const validExtensions = ['.jpg', '.jpeg', '.png'];
  const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
  
  if (!validTypes.includes(file.type) || !hasValidExtension) {
    return {
      type: ErrorType.INVALID_FILE_TYPE,
      message: 'Invalid file type',
      fileName: file.name,
    };
  }

  return null;
}

/**
 * Validate file count
 */
export function validateFileCount(
  currentCount: number,
  newFilesCount: number,
  maxCount: number
): ValidationError | null {
  if (currentCount + newFilesCount > maxCount) {
    return {
      type: ErrorType.FILE_COUNT_EXCEEDED,
      message: `Maximum ${maxCount} files allowed`,
      currentCount,
      maxCount,
    };
  }
  return null;
}

/**
 * Validate total file size
 */
export function validateTotalSize(
  currentTotalSize: number,
  newFilesSize: number,
  maxTotalSize: number
): ValidationError | null {
  const totalSize = currentTotalSize + newFilesSize;
  if (totalSize > maxTotalSize) {
    return {
      type: ErrorType.TOTAL_SIZE_EXCEEDED,
      message: `Total size exceeds ${formatFileSize(maxTotalSize)}`,
      totalSize,
      maxTotalSize,
    };
  }
  return null;
}

/**
 * Aggregate multiple validation errors into a single message
 */
export function aggregateErrors(errors: ValidationError[]): string {
  if (errors.length === 0) return '';
  if (errors.length === 1) return createErrorMessage(errors[0]);
  
  const errorMessages = errors.map(err => createErrorMessage(err));
  return `Multiple errors occurred:\n${errorMessages.map((msg, i) => `${i + 1}. ${msg}`).join('\n')}`;
}
