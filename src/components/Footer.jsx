// src/components/Footer.jsx
import React from 'react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>&copy; 2025 StageHub. All Rights Reserved.</p>
        <div className="social-links">
          <a href="#facebook" className="social-icon">Facebook</a>
          <a href="#twitter" className="social-icon">Twitter</a>
          <a href="#linkedin" className="social-icon">LinkedIn</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
