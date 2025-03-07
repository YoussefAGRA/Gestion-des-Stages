// src/components/Footer.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Footer.css';

function Footer() {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>À propos</h4>
          <p>Application de gestion des stages pour faciliter la collaboration entre étudiants, enseignants et administration.</p>
        </div>

        <div className="footer-section">
          <h4>Liens Rapides</h4>
          <ul>
            <li><a href="#" onClick={() => handleNavigation('/')}>Accueil</a></li>
            <li><a href="#" onClick={() => handleNavigation('/register')}>Inscription</a></li>
            <li><a href="#" onClick={() => handleNavigation('/about')}>À propos</a></li>
            <li><a href="#" onClick={() => handleNavigation('/contact')}>Contact</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <ul>
            <li>Email: contact@stages-university.ma</li>
            <li>Téléphone: +212 5XX XX XX XX</li>
            <li>Adresse: Université, Agadir</li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Gestion des Stages. Tous droits réservés.</p>
      </div>
    </footer>
  );
}

export default Footer;
