import './SuccessModal.css';

function SuccessModal({ onClose }) {
  return (
    <div className="success-modal-overlay" onClick={onClose}>
      <div className="success-modal" onClick={(e) => e.stopPropagation()}>
        <div className="success-modal__icon">✓</div>
        <h2 className="success-modal__title">Conversion Successful!</h2>
        <p className="success-modal__message">
          Your PDF file has been successfully created and downloaded.
        </p>
        <button 
          className="success-modal__button"
          onClick={onClose}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

export default SuccessModal;
