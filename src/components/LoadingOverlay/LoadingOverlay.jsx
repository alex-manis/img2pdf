import './LoadingOverlay.css';

function LoadingOverlay({ progress, total, percentage }) {
  const displayPercentage = percentage || (total > 0 ? Math.round((progress / total) * 100) : 0);
  const displayProgress = progress || 0;

  return (
    <div className="loading-overlay">
      <div className="loading-overlay__content">
        <div className="loading-overlay__spinner">
          <div className="spinner"></div>
        </div>
        <h3 className="loading-overlay__title">Converting to PDF...</h3>
        <p className="loading-overlay__message">
          {displayProgress > 0 && total > 0 
            ? `Processing ${displayProgress} of ${total} images`
            : 'Preparing for conversion...'}
        </p>
        <div className="loading-overlay__progress-bar">
          <div 
            className="loading-overlay__progress-fill"
            style={{ width: `${displayPercentage}%` }}
          ></div>
        </div>
        <p className="loading-overlay__percentage">{displayPercentage}%</p>
      </div>
    </div>
  );
}

export default LoadingOverlay;
