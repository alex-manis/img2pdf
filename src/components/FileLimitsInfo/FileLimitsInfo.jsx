import { FileImage, Maximize2, Hash, HardDrive } from "lucide-react";
import { MAX_FILE_SIZE, MAX_FILE_COUNT, MAX_TOTAL_SIZE } from '../../lib/files';
import './FileLimitsInfo.css';

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function FileLimitsInfo() {
  return (
    <div className="file-limits-info">
      <h3 className="file-limits-info__title">File Requirements</h3>
      <ul className="file-limits-info__list">
        <li className="file-limits-info__item">
          <span className="file-limits-info__icon">
            <FileImage size={16} />
          </span>
          <span className="file-limits-info__text">
            <strong>File types:</strong> JPG, PNG only
          </span>
        </li>
        <li className="file-limits-info__item">
          <span className="file-limits-info__icon">
            <Maximize2 size={16} />
          </span>
          <span className="file-limits-info__text">
            <strong>Max file size:</strong> {formatFileSize(MAX_FILE_SIZE)}
          </span>
        </li>
        <li className="file-limits-info__item">
          <span className="file-limits-info__icon">
            <Hash size={16} />
          </span>
          <span className="file-limits-info__text">
            <strong>Max files:</strong> {MAX_FILE_COUNT} images
          </span>
        </li>
        <li className="file-limits-info__item">
          <span className="file-limits-info__icon">
            <HardDrive size={16} />
          </span>
          <span className="file-limits-info__text">
            <strong>Max total size:</strong> {formatFileSize(MAX_TOTAL_SIZE)}
          </span>
        </li>
      </ul>
    </div>
  );
}

export default FileLimitsInfo;
