"use client";

import { useEffect } from 'react';
import { CheckCircle, X, AlertTriangle, Info } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  showCloseButton?: boolean;
}

export default function Modal({ 
  isOpen, 
  onClose, 
  title, 
  message, 
  type = 'info',
  showCloseButton = true 
}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      // Restore body scroll when modal is closed
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle className='text-green-600'/>,
          bgColor: 'bg-gray-50',
          borderColor: 'border-green-600',
          textColor: 'text-green-600',
          buttonColor: 'bg-green-600 hover:bg-green-700'
        };
      case 'error':
        return {
          icon: <X className='text-red-600'/>,
          bgColor: 'bg-gray-50',
          borderColor: 'border-red-600',
          textColor: 'text-red-600',
          buttonColor: 'bg-red-600 hover:bg-red-700'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className='text-yellow-600'/>,
          bgColor: 'bg-gray-50',
          borderColor: 'border-yellow-600',
          textColor: 'text-yellow-600',
          buttonColor: 'bg-yellow-600 hover:bg-yellow-700'
        };
      default:
        return {
          icon: <Info className='text-blue-600'/>,
          bgColor: 'bg-gray-50',
          borderColor: 'border-blue-600',
          textColor: 'text-blue-600',
          buttonColor: 'bg-blue-600 hover:bg-blue-700'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className={`p-6 ${styles.bgColor} ${styles.borderColor} border-t-4 rounded-t-lg`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-2xl">{styles.icon}</span>
            </div>
            <div className="ml-3">
              <h3 className={`text-lg font-medium ${styles.textColor}`}>
                {title}
              </h3>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="mt-2">
            <p className="text-sm text-gray-600 whitespace-pre-line">
              {message}
            </p>
          </div>
          
          {showCloseButton && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={onClose}
                className={`px-4 py-2 text-white text-sm font-medium rounded-md transition-colors ${styles.buttonColor}`}
              >
                OK
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
