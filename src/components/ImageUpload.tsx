"use client";

import { useRef, useState } from 'react';
import Image from 'next/image';
// Define UploadedImage interface locally
interface UploadedImage {
  file: File;
  preview: string;
  name: string;
  size: number;
  formattedSize: string;
}

interface ImageUploadProps {
  title: string;
  subtitle: string;
  onImageChange?: (images: UploadedImage[]) => void;
  maxImages?: number;
  className?: string;
}

export default function ImageUpload({ 
  title, 
  subtitle, 
  onImageChange,
  maxImages = 1,
  className = ""
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Image validation functions
  const validateImage = (file: File) => {
    const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
    const MAX_SIZE = 2 * 1024 * 1024; // 2MB

    if (!ALLOWED_TYPES.includes(file.type)) {
      return { isValid: false, error: 'Format file tidak didukung. Hanya JPG, JPEG, dan PNG yang diperbolehkan.' };
    }

    if (file.size > MAX_SIZE) {
      return { isValid: false, error: 'Ukuran file terlalu besar. Maksimal 2MB.' };
    }

    return { isValid: true };
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const uploadImage = async (file: File) => {
    setIsUploading(true);
    setError(null);

    try {
      const validation = validateImage(file);
      
      if (!validation.isValid) {
        setError(validation.error || 'File tidak valid');
        return validation;
      }

      const preview = URL.createObjectURL(file);
      const uploadedImage: UploadedImage = {
        file,
        preview,
        name: file.name,
        size: file.size,
        formattedSize: formatFileSize(file.size)
      };

      setUploadedImages(prev => [...prev, uploadedImage]);
      return { isValid: true };
    } catch (err) {
      const errorMessage = 'Terjadi kesalahan saat mengupload file';
      setError(errorMessage);
      return { isValid: false, error: errorMessage };
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const clearError = () => {
    setError(null);
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    clearError();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Check if we've reached max images
      if (uploadedImages.length + i >= maxImages) {
        break;
      }

      const result = await uploadImage(file);
      if (!result.isValid) {
        break; // Stop uploading if validation fails
      }
    }

    // Notify parent component
    if (onImageChange) {
      onImageChange(uploadedImages);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="mt-3 w-full">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-[11px] text-gray-500">{subtitle}</p>
        <p className="text-[11px] text-rose-500 mt-1">
          * Maximum upload file size: 2 MB. Format: JPG, JPEG, PNG
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`w-full max-w-[360px] h-32 md:h-36 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors ${
          dragActive 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 bg-gray-100 hover:bg-gray-50'
        }`}
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {uploadedImages.length > 0 ? (
          <div className="relative w-full h-full">
            <Image
              src={uploadedImages[0].preview}
              alt="Uploaded image"
              fill
              className="object-cover rounded-xl"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeImage(0);
              }}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        ) : (
          <div className="text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-12 w-12 text-gray-400 mx-auto mb-2"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" ry="3" />
              <circle cx="16" cy="11" r="2.5" />
              <path d="M3 15l4-3 3 2 4-3 7 5" />
              <path d="M12 4v6M9 7h6" />
            </svg>
            <p className="text-sm text-gray-500">
              {isUploading ? 'Uploading...' : 'Click or drag to upload'}
            </p>
          </div>
        )}
      </div>

      {/* Upload Button removed: use the upload box to select files */}

      {/* Error Message */}
      {error && (
        <div className="mt-2 flex items-center gap-2 text-red-600">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* File Info */}
      {uploadedImages.length > 0 && (
        <div className="mt-2 text-xs text-gray-500">
          {uploadedImages[0].name} ({uploadedImages[0].formattedSize})
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        multiple={maxImages > 1}
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}
