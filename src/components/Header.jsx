// src/Header.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../assets/images/logo.png';

function Header() {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    navigate('/register');
  };

  const handleLoginClick = () => {
    navigate('/login');
  };
  
  const handleHomeClick = () => {
    navigate('/');
  };
  
  const handleContactClick = () => {
    navigate('/contact');
  };

  return (
    <nav className="navbar bg-white shadow-md">
      <div className="navbar-left">
        <img src={logo} alt="logo" onClick={handleHomeClick} style={{ cursor: 'pointer' }} />
        <div className="nav-links">
           <div className="dropdown">
            <button className="dropdown-btn text-gray-700" onClick={handleHomeClick}> Accueil</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn text-gray-700"> À propos</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn text-gray-700" onClick={handleContactClick}>Contact</button>
          </div>
        </div>
      </div>
      <div className="navbar-right">
        <button className="sign-in-btn text-gray-700" onClick={handleRegisterClick} style={{ marginRight: "10px" }}>Inscription</button>
        <button className="sign-in-btn text-gray-700" onClick={handleLoginClick}>Connexion</button>
      </div>
    </nav>
  );
}

export default Header;