// src/Header.jsx
import React from 'react';
import './Header.css';

function Header() {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src="src/assets/stage.png" alt="logo" />
        <div className="nav-links">
           <div className="dropdown">
            <button className="dropdown-btn"> Acceuil</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn"> À propos</button>
          </div>
          <div className="dropdown">
            <button className="dropdown-btn">Contact</button>
          </div>
        </div>
      </div>
      <div className="navbar-right">
        <button className="sign-in-btn" style={{ marginRight: "10px" }}>Inscription</button>
        <button className="sign-in-btn">Connexion</button>
      </div>

    </nav>
  );
}

export default Header;