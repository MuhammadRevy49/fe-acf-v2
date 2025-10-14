// Image validation utilities
export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
}

export interface ImageFile {
  file: File;
  name: string;
  size: number;
  type: string;
}

// Allowed image formats
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg', 
  'image/png'
];

// Maximum file size in bytes (2MB)
export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

// File extensions mapping
export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

/**
 * Validates if file is a valid image format
 */
export function validateImageType(file: File): ImageValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `Format file tidak didukung. Hanya JPG, JPEG, dan PNG yang diperbolehkan.`
    };
  }
  
  return { isValid: true };
}

/**
 * Validates if file size is within limit
 */
export function validateImageSize(file: File): ImageValidationResult {
  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `Ukuran file terlalu besar. Maksimal ${MAX_FILE_SIZE / (1024 * 1024)}MB.`
    };
  }
  
  return { isValid: true };
}

/**
 * Validates file extension
 */
export function validateImageExtension(fileName: string): ImageValidationResult {
  const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
  
  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      isValid: false,
      error: `Ekstensi file tidak didukung. Hanya .jpg, .jpeg, dan .png yang diperbolehkan.`
    };
  }
  
  return { isValid: true };
}

/**
 * Comprehensive image validation
 */
export function validateImage(file: File): ImageValidationResult {
  // Check file type
  const typeValidation = validateImageType(file);
  if (!typeValidation.isValid) {
    return typeValidation;
  }
  
  // Check file size
  const sizeValidation = validateImageSize(file);
  if (!sizeValidation.isValid) {
    return sizeValidation;
  }
  
  // Check file extension
  const extensionValidation = validateImageExtension(file.name);
  if (!extensionValidation.isValid) {
    return extensionValidation;
  }
  
  return { isValid: true };
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Get file extension from filename
 */
export function getFileExtension(fileName: string): string {
  return fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
}

/**
 * Check if file is image by MIME type
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}
