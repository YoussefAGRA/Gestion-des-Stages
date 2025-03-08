import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';

function RegisterHeader() {
  const navigate = useNavigate();
  
  const handleHomeClick = () => {
    navigate('/');
  };
  
  const handleContactClick = () => {
    navigate('/contact');
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src="src/assets/images/logo.png" alt="logo" onClick={handleHomeClick} style={{ cursor: 'pointer' }} />
        <div className="nav-links">
          <div className="dropdown">
            <button className="dropdown-btn" onClick={handleHomeClick}>Acceuil</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn">À propos</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn" onClick={handleContactClick}>Contact</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default RegisterHeader; 