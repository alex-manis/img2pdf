import { Mail, Linkedin, Github, Globe } from "lucide-react";
import './SocialLinks.css';

function SocialLinks() {
  const socialLinks = [
    {
      name: 'My E-mail',
      url: 'mailto:alex.manis@outlook.com',
      icon: <Mail size={16} />,
      ariaLabel: 'Send email to Alex Manis'
    },
    {
      name: 'My LinkedIn',
      url: 'https://www.linkedin.com/in/alex-manis',
      icon: <Linkedin size={16} />,
      ariaLabel: 'Visit Alex Manis LinkedIn profile'
    },
    {
      name: 'My GitHub',
      url: 'https://github.com/alex-manis',
      icon: <Github size={16} />,
      ariaLabel: 'Visit Alex Manis GitHub profile'
    },
    {
      name: 'Portfolio',
      url: 'https://alex-manis.github.io/',
      icon: <Globe size={16} />,
      ariaLabel: 'Visit Alex Manis portfolio'
    }
  ];

  return (
    <div className="social-links">
      <div className="social-links__container">
        <div className="social-links__content">
          {socialLinks.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-links__link"
              aria-label={link.ariaLabel}
              title={link.name}
            >
              <span className="social-links__icon">{link.icon}</span>
              <span className="social-links__name">{link.name}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SocialLinks;
