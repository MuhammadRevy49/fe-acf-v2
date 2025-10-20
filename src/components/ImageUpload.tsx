"use client";

import { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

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
  maxImages = 1, // Default to 1 image, implying replacement behavior for single image
  className = ""
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false); // Changed from isUploading to be more generic
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Clear previous object URLs when images change or component unmounts
  useEffect(() => {
    return () => {
      uploadedImages.forEach(img => URL.revokeObjectURL(img.preview));
    };
  }, []); // Only on mount/unmount to avoid revoking active URLs during updates

  // Note: onImageChange is now called directly in setUploadedImages to avoid stale state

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

  // New function: process and validate a single file, does not modify state directly
  const processAndValidateImage = async (file: File): Promise<{ uploadedImage: UploadedImage | null; isValid: boolean; error?: string }> => {
    const validation = validateImage(file);
    if (!validation.isValid) {
      return { uploadedImage: null, isValid: false, error: validation.error };
    }

    const preview = URL.createObjectURL(file);
    const uploadedImage: UploadedImage = {
      file,
      preview,
      name: file.name,
      size: file.size,
      formattedSize: formatFileSize(file.size)
    };
    return { uploadedImage, isValid: true };
  };

  const removeImage = (indexToRemove: number) => {
    setUploadedImages(prev => {
      const newImages = [...prev];
      if (newImages[indexToRemove]) {
        URL.revokeObjectURL(newImages[indexToRemove].preview);
        newImages.splice(indexToRemove, 1);
      }
      return newImages;
    });
    setError(null); // Clear any previous errors
  };

  const clearError = () => {
    setError(null);
  };

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    clearError();
    setIsProcessing(true);

    const processedNewImages: UploadedImage[] = [];
    let stopProcessing = false;
    const filesArray = Array.from(files);

    // Handle replacement logic for maxImages = 1
    if (maxImages === 1) {
      if (filesArray.length > 1) {
        setError(`Hanya 1 gambar yang diizinkan untuk diupload. Hanya file pertama yang akan diproses.`);
        // Proceed with only the first file
      }
      // Revoke the URL of any existing image before replacing
      if (uploadedImages.length > 0) {
        URL.revokeObjectURL(uploadedImages[0].preview);
      }
    }

    for (let i = 0; i < filesArray.length; i++) {
      const file = filesArray[i];

      // Check if we've reached max images
      // Cek jumlah total (yg sudah ada + yg baru diproses di batch ini)
      if (uploadedImages.length + processedNewImages.length >= maxImages) {
        setError(`Maksimal ${maxImages} gambar yang bisa diupload.`);
        stopProcessing = true; // Set flag untuk menghentikan loop
        break; // Stop adding new files for this batch
      }

      const validation = validateImage(file);
      if (!validation.isValid) {
        setError(validation.error || 'File tidak valid');
        stopProcessing = true; // Set flag jika ada error validasi di tengah jalan
        break; // Stop processing further files if one fails validation
      }

      try {
        const preview = URL.createObjectURL(file);
        processedNewImages.push({
          file,
          preview,
          name: file.name,
          size: file.size,
          formattedSize: formatFileSize(file.size)
        });
      } catch (err) {
        const errorMessage = 'Terjadi kesalahan saat membuat preview file';
        setError(errorMessage);
        stopProcessing = true;
        break;
      }
    }

    // Only update state if there are new valid images or if error happened but we processed some
    if (processedNewImages.length > 0 || stopProcessing) {
      setUploadedImages(prev => {
        let updatedImages;
        if (maxImages === 1) {
          // For single image, replace existing
          updatedImages = processedNewImages;
        } else {
          // For multiple images, append to existing
          updatedImages = [...prev, ...processedNewImages];
        }
        
        // Panggil onImageChange di sini, memastikan state-nya sudah paling baru
        if (onImageChange) {
          onImageChange(updatedImages);
        }
        return updatedImages;
      });
    }

    setIsProcessing(false);
  }, [maxImages, uploadedImages, onImageChange]); // Dependencies for useCallback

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
    // Clear the input value so the same file can be selected again
    e.target.value = '';
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="mt-3 w-full">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-[11px] text-gray-500">{subtitle}</p>
        <p className="text-[11px] text-rose-500 mt-1">
          * Maksimal ukuran file: 2 MB. Format: JPG, JPEG, PNG {maxImages > 1 ? `(Max ${maxImages} gambar)` : ''}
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
          <div className="w-full h-full p-2">
            {maxImages === 1 ? (
              // Single image display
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
                  aria-label="Hapus gambar"
                >
                  ×
                </button>
              </div>
            ) : (
              // Multiple images display
              <div className="grid grid-cols-2 gap-2 h-full">
                {uploadedImages.slice(0, 4).map((image, index) => (
                  <div key={index} className="relative">
                    <Image
                      src={image.preview}
                      alt={`Uploaded image ${index + 1}`}
                      fill
                      className="object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage(index);
                      }}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                      aria-label={`Hapus gambar ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {uploadedImages.length > 4 && (
                  <div className="relative bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-xs text-gray-600">
                      +{uploadedImages.length - 4} lagi
                    </span>
                  </div>
                )}
              </div>
            )}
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
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" ry="3" />
              <circle cx="16" cy="11" r="2.5" />
              <path d="M3 15l4-3 3 2 4-3 7 5" />
              <path d="M12 4v6M9 7h6" />
            </svg>
            <p className="text-sm text-gray-500">
              {isProcessing ? 'Processing...' : 'Klik atau seret untuk upload'}
            </p>
          </div>
        )}
      </div>

      {/* Upload Button removed: use the upload box to select files */}

      {/* Error Message */}
      {error && (
        <div className="mt-2 flex items-center gap-2 text-red-600" role="alert">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* File Info */}
      {uploadedImages.length > 0 && (
        <div className="mt-2 text-xs text-gray-500">
          {maxImages === 1 ? (
            // For single image, show first image info
            `${uploadedImages[0].name} (${uploadedImages[0].formattedSize})`
          ) : (
            // For multiple images, show count and summary
            <div className="space-y-1">
              <div className="font-medium">
                {uploadedImages.length}/{maxImages} gambar terupload
              </div>
              <div className="text-gray-400">
                {uploadedImages.slice(0, 3).map((img, index) => (
                  <span key={index}>
                    {img.name} ({img.formattedSize})
                    {index < Math.min(uploadedImages.length, 3) - 1 && ', '}
                  </span>
                ))}
                {uploadedImages.length > 3 && (
                  <span> dan {uploadedImages.length - 3} lainnya</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        multiple={maxImages > 1} // Correctly sets multiple based on maxImages
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}
