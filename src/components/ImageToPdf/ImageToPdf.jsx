import { useState, useRef, useEffect } from 'react';
import { processImageFiles, revokeAllPreviews, MAX_FILE_SIZE, MAX_FILE_COUNT, MAX_TOTAL_SIZE } from '../../lib/files';
import { convertImagesToPdf, downloadPdf } from '../../lib/pdf';
import { validateFileCount, validateTotalSize, createErrorMessage, ErrorType } from '../../lib/errorHandler';
import SuccessModal from '../SuccessModal/SuccessModal';
import ThankYouPage from '../ThankYouPage/ThankYouPage';
import LoadingOverlay from '../LoadingOverlay/LoadingOverlay';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import FileLimitsInfo from '../FileLimitsInfo/FileLimitsInfo';
import './ImageToPdf.css';

function ImageToPdf() {
  const [images, setImages] = useState([]);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionProgress, setConversionProgress] = useState(0);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const fileInputRef = useRef(null);
  const progressIntervalRef = useRef(null);

  // Clean up previews on unmount
  useEffect(() => {
    return () => {
      revokeAllPreviews(images);
      // Clean up progress interval if component unmounts during conversion
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    };
  }, [images]);

  const handleFileSelect = async (e) => {
    setError(null);
    
    try {
      const files = e.target.files;
      if (!files || files.length === 0) {
        return;
      }

      // Validate file count limit
      const currentCount = images.length;
      const fileCountError = validateFileCount(currentCount, files.length, MAX_FILE_COUNT);
      if (fileCountError) {
        setError(createErrorMessage(fileCountError));
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Validate total size of all files
      const currentTotalSize = images.reduce((sum, img) => sum + img.file.size, 0);
      let newFilesTotalSize = 0;
      for (let i = 0; i < files.length; i++) {
        newFilesTotalSize += files[i].size;
      }
      
      const totalSizeError = validateTotalSize(currentTotalSize, newFilesTotalSize, MAX_TOTAL_SIZE);
      if (totalSizeError) {
        setError(createErrorMessage(totalSizeError));
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Process files (includes individual file validation)
      const { images: newImages, errors: processingErrors } = await processImageFiles(files);
      
      // Show processing errors if any
      if (processingErrors.length > 0) {
        const errorMessage = processingErrors.length === 1 
          ? processingErrors[0]
          : `Multiple errors occurred:\n${processingErrors.map((err, i) => `${i + 1}. ${err}`).join('\n')}`;
        setError(errorMessage);
      }
      
      // If no valid images were processed, don't update state
      if (newImages.length === 0) {
        if (processingErrors.length === 0) {
          setError('No valid image files selected. Please select JPG or PNG files.');
        }
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Add successfully processed images
      setImages(prev => [...prev, ...newImages]);
      
      // Clear input to allow re-uploading the same files
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process files');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (id) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === id);
      if (imageToRemove) {
        revokeAllPreviews([imageToRemove]);
      }
      return prev.filter(img => img.id !== id);
    });
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    
    setImages(prev => {
      const newImages = [...prev];
      [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
      return newImages;
    });
  };

  const handleMoveDown = (index) => {
    setImages(prev => {
      if (index === prev.length - 1) return prev;
      
      const newImages = [...prev];
      [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]];
      return newImages;
    });
  };

  const handleConvert = async () => {
    if (images.length === 0) {
      setError('Please add at least one image');
      return;
    }

    // Prevent race condition: if already converting, ignore
    if (isConverting) {
      return;
    }

    setIsConverting(true);
    setError(null);
    setConversionProgress(0);

    try {
      // Update progress during conversion
      progressIntervalRef.current = setInterval(() => {
        setConversionProgress(prev => {
          // Gradually increase progress to 75% during conversion
          if (prev < 75) {
            return Math.min(prev + 5, 75);
          }
          return prev;
        });
      }, 150);

      // Convert images to PDF
      const pdfBytes = await convertImagesToPdf(images);
      
      // Clear progress interval
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      
      // Update progress to 85% after conversion
      setConversionProgress(85);

      // Download file and wait for completion
      await downloadPdf(pdfBytes, 'images.pdf');
      
      // Update progress to 100% after download
      setConversionProgress(100);
      
      // Small delay for smooth transition and animation completion
      await new Promise(resolve => setTimeout(resolve, 400));
      
      // Show success pop-up only after successful download
      setIsConverting(false);
      setShowSuccessModal(true);
    } catch (err) {
      // Clear interval on error
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setIsConverting(false);
      setConversionProgress(0);
      
      // Create detailed error message
      const errorMessage = err instanceof Error 
        ? err.message 
        : 'Failed to convert images to PDF';
      
      setError(createErrorMessage({
        type: ErrorType.CONVERSION_ERROR,
        message: errorMessage,
      }));
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    // Show thank you page
    setShowThankYou(true);
  };

  const handleCreateNew = () => {
    // Clear all data and return to main screen
    revokeAllPreviews(images);
    setImages([]);
    setError(null);
    setShowThankYou(false);
    setShowSuccessModal(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearAll = () => {
    revokeAllPreviews(images);
    setImages([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // If showing thank you page
  if (showThankYou) {
    return <ThankYouPage onCreateNew={handleCreateNew} />;
  }

  return (
    <div className="image-to-pdf">
      <ThemeToggle />
      {isConverting && (
        <LoadingOverlay 
          progress={Math.ceil((conversionProgress / 100) * images.length)}
          total={images.length}
          percentage={conversionProgress}
        />
      )}
      {showSuccessModal && (
        <SuccessModal onClose={handleSuccessModalClose} />
      )}
      <div className="image-to-pdf__container">
        <h1 className="image-to-pdf__title">Images → PDF</h1>
        
        <FileLimitsInfo />
        
        <div className="image-to-pdf__upload-section">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            multiple
            onChange={handleFileSelect}
            className="image-to-pdf__file-input"
            id="file-input"
            disabled={isConverting}
          />
          <label 
            htmlFor="file-input" 
            className={`image-to-pdf__upload-button ${isConverting ? 'disabled' : ''}`}
          >
            Select Images (JPG/PNG)
          </label>
        </div>

        {error && (
          <div className="image-to-pdf__error">
            <div className="image-to-pdf__error-content">
              <span className="image-to-pdf__error-icon">⚠️</span>
              <div className="image-to-pdf__error-text">
                {error.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {images.length > 0 && (
          <>
            <div className="image-to-pdf__preview-list">
              {images.map((image, index) => (
                <div key={image.id} className="image-to-pdf__preview-item">
                  <div className="image-to-pdf__preview-image-wrapper">
                    <img 
                      src={image.preview} 
                      alt={image.file.name}
                      className="image-to-pdf__preview-image"
                    />
                    <button
                      onClick={() => handleRemove(image.id)}
                      className="image-to-pdf__remove-button"
                      disabled={isConverting}
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                  <div className="image-to-pdf__preview-info">
                    <p className="image-to-pdf__preview-name" title={image.file.name}>
                      {image.file.name}
                    </p>
                    <div className="image-to-pdf__preview-controls">
                      <button
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0 || isConverting}
                        className="image-to-pdf__control-button"
                        aria-label="Move up"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => handleMoveDown(index)}
                        disabled={index === images.length - 1 || isConverting}
                        className="image-to-pdf__control-button"
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="image-to-pdf__actions">
              <button
                onClick={handleClearAll}
                className="image-to-pdf__clear-button"
                disabled={isConverting}
              >
                Clear All
              </button>
              <button
                onClick={handleConvert}
                className="image-to-pdf__convert-button"
                disabled={isConverting || images.length === 0}
              >
                {isConverting ? 'Converting...' : 'Convert to PDF'}
              </button>
            </div>
          </>
        )}

        {images.length === 0 && !error && (
          <p className="image-to-pdf__empty-state">
            Select images to get started
          </p>
        )}
      </div>
    </div>
  );
}

export default ImageToPdf;
