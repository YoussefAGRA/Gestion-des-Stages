import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

function RegisterHeader() {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src="src/assets/stage.png" alt="logo" />
        <div className="nav-links">
          <div className="dropdown">
            <button className="dropdown-btn">Acceuil</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn">À propos</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn">Contact</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default RegisterHeader; 