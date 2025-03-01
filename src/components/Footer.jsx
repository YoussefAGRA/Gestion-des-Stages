// src/components/Footer.jsx
import React from 'react';
import './Footer.css';

function Footer() {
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
            <li><a href="/">Accueil</a></li>
            <li><a href="/register">Inscription</a></li>
            <li><a href="/about">À propos</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <ul>
            <li>Email: contact@stages.com</li>
            <li>Téléphone: +212 XXX XXX XXX</li>
            <li>Adresse: Votre Université</li>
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
