// src/Header.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    navigate('/register');
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleContactClick = () => {
    navigate('/contact');
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src="src/assets/images/logo.png" alt="logo" />
        <div className="nav-links">
           <div className="dropdown">
            <button className="dropdown-btn" onClick={() => navigate('/')}> Acceuil</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn"> À propos</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn" onClick={handleContactClick}>Contact</button>
          </div>
        </div>
      </div>
      <div className="navbar-right">
        <button className="sign-in-btn" onClick={handleRegisterClick} style={{ marginRight: "10px" }}>Inscription</button>
        <button className="sign-in-btn" onClick={handleLoginClick}>Connexion</button>
      </div>

    </nav>
  );
}

export default Header;