import './ThankYouPage.css';

function ThankYouPage({ onCreateNew }) {
  return (
    <div className="thank-you-page">
      <div className="thank-you-page__container">
        <div className="thank-you-page__icon">🎉</div>
        <h1 className="thank-you-page__title">Thank you for using our service!</h1>
        <p className="thank-you-page__message">
          We hope our tool helped you create a PDF file from your images.
        </p>
        <button 
          className="thank-you-page__button"
          onClick={onCreateNew}
        >
          Create Another PDF
        </button>
      </div>
    </div>
  );
}

export default ThankYouPage;
