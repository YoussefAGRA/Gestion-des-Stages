import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    navigate('/register');
  };

  return (
    <div className="home-container">
     <div className="home-container">
    {/* Section Hero */}
  <section className="hero-section" style={{
    backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('src/assets/back.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    position: "relative"
  }}>
    {/* Optional overlay for better text visibility */}
    <div className="overlay" style={{
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      backgroundColor: "rgba(0, 0, 0, 0.4)"
    }}></div>
    
    <div className="hero-content" style={{ position: "relative", zIndex: 1 }}>
      <h1>Gestion des Stages Simplifiée</h1>
      <p>Une plateforme intuitive pour gérer vos projets de fin d'études de A à Z</p>
      <div className="cta-buttons">
        <button className="primary-btn" onClick={handleRegisterClick}>Commencer</button>
        <button className="secondary-btn">En savoir plus</button>
      </div>
    </div>
  </section>
</div>

      {/* Section Utilisateurs */}
      <section className="users-section">
        <h2>Une Solution pour Chaque Utilisateur</h2>
        <div className="cards-container">
          <div className="user-card">
            <div className="card-icon">👨‍🎓</div>
            <h3>Étudiants</h3>
            <ul>
              <li>Création de compte personnalisé</li>
              <li>Soumission des documents</li>
              <li>Suivi des validations</li>
              <li>Notifications en temps réel</li>
            </ul>
          </div>

          <div className="user-card">
            <div className="card-icon">👨‍🏫</div>
            <h3>Enseignants</h3>
            <ul>
              <li>Validation des stages</li>
              <li>Notation des projets</li>
              <li>Accès aux rapports</li>
              <li>Suivi des étudiants</li>
            </ul>
          </div>

          <div className="user-card">
            <div className="card-icon">👨‍💼</div>
            <h3>Administrateurs</h3>
            <ul>
              <li>Supervision globale</li>
              <li>Gestion des affectations</li>
              <li>Suivi des validations</li>
              <li>Administration système</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section Caractéristiques */}
      <section className="features-section">
        <h2>Pourquoi Choisir Notre Plateforme ?</h2>
        <div className="features-grid">
          <div className="feature">
            <h4>Centralisation</h4>
            <p>Toutes vos informations et documents au même endroit</p>
          </div>
          <div className="feature">
            <h4>Collaboration</h4>
            <p>Communication fluide entre tous les acteurs</p>
          </div>
          <div className="feature">
            <h4>Sécurité</h4>
            <p>Protection des données et accès sécurisé</p>
          </div>
          <div className="feature">
            <h4>Simplicité</h4>
            <p>Interface intuitive et facile à utiliser</p>
          </div>
        </div>
      </section>

      {/* Section Contact */}
      <section className="contact-section" style={{
        backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('src/assets/back2.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        position: "relative"
      }}>
        <h2>Prêt à Commencer ?</h2>
        <p>Rejoignez notre plateforme dès aujourd'hui</p>
        <button className="primary-btn" onClick={handleRegisterClick}>
          Créer un compte
        </button>
      </section>
    </div>
  );
}

export default Home; 