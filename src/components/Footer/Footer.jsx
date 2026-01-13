import './Footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container">
        <p className="footer__copyright">
          © {currentYear} <strong>Alex Manis</strong> — Frontend / Fullstack Developer
        </p>
      </div>
    </footer>
  );
}

export default Footer;
