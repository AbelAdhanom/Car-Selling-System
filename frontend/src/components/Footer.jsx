import { Link } from 'react-router-dom';
import { Car, Phone, MapPin, Mail } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          {/* Company Info */}
          <div className="footer-section">
            <div className="footer-logo">
              <Car size={32} />
              <div>
                <h3>Abel Car Corner</h3>
                <p className="footer-tagline">Car Selling</p>
              </div>
            </div>
            <p className="footer-description">
              Your trusted partner in finding the perfect vehicle. Quality cars with transparent pricing and excellent customer service.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/cars">Browse Cars</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="footer-section">
            <h4>Contact Us</h4>
            <ul className="footer-contact">
              <li>
                <MapPin size={18} />
                <span>Mekelle, Tigray, Ethiopia</span>
              </li>
              <li>
                <Phone size={18} />
                <a href="tel:+251900097170">+251 900 097 170</a>
              </li>
              <li>
                <Mail size={18} />
                <span>Abel Adhanom</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Abel Car Corner. All rights reserved.</p>
          <p>Made with care for quality vehicles</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
