import React, { useState } from 'react';
import './Contact.css';
import Header from './Header';
import Footer from './Footer';
import { motion } from 'framer-motion';

function Contact() {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    sujet: '',
    message: ''
  });
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simuler l'envoi du formulaire
    setSubmitStatus('loading');
    setTimeout(() => {
      setSubmitStatus('success');
      // Réinitialiser le formulaire
      setFormData({
        nom: '',
        email: '',
        sujet: '',
        message: ''
      });
      // Réinitialiser le statut après 3 secondes
      setTimeout(() => {
        setSubmitStatus(null);
      }, 3000);
    }, 1500);
  };

  return (
    <motion.div
      className="contact-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="contact-container">
        <h1>Contactez-nous</h1>
        <p className="contact-intro">
          Vous avez des questions concernant la gestion des stages ? Nous sommes là pour vous aider.
          Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais.
        </p>

        <div className="contact-content">
          <div className="contact-info">
            <div className="info-item">
              <div className="info-icon">📍</div>
              <div className="info-text">
                <h3>Adresse</h3>
<<<<<<< HEAD
                <p>123 Rue des Universités<br />Nador, Maroc</p>
=======
                <p>123 Rue des Universités<br />Agadir, Maroc</p>
>>>>>>> master
              </div>
            </div>
            
            <div className="info-item">
              <div className="info-icon">✉️</div>
              <div className="info-text">
                <h3>Email</h3>
                <p>contact@stages-university.ma</p>
              </div>
            </div>
            
            <div className="info-item">
              <div className="info-icon">📞</div>
              <div className="info-text">
                <h3>Téléphone</h3>
                <p>+212 5XX XX XX XX</p>
              </div>
            </div>
            
            <div className="info-item">
              <div className="info-icon">🕒</div>
              <div className="info-text">
                <h3>Horaires</h3>
                <p>Du lundi au vendredi<br />8h30 - 16h30</p>
              </div>
            </div>
          </div>

          <div className="contact-form-container">
            <h2>Envoyez-nous un message</h2>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="nom">Nom complet</label>
                <input
                  type="text"
                  id="nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group full-width">
                <label htmlFor="sujet">Sujet</label>
                <input
                  type="text"
                  id="sujet"
                  name="sujet"
                  value={formData.sujet}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group full-width">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                ></textarea>
              </div>
              
              <button type="submit" className="submit-btn" disabled={submitStatus === 'loading'}>
                {submitStatus === 'loading' ? 'Envoi en cours...' : 'Envoyer'}
              </button>
              
              {submitStatus === 'success' && (
                <div className="success-message">
                  Message envoyé avec succès ! Nous vous répondrons bientôt.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

<<<<<<< HEAD
export default Contact;
=======
export default Contact; 
>>>>>>> master
