// src/Header.jsx
import React from 'react';
import './Header.css';

function Header() {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="logo">StageHub</div>
        <div className="nav-links">
          <div className="dropdown">
            <button className="dropdown-btn">Features <span>▼</span></button>
          </div>
          <a href="#pricing">Pricing</a>
          <div className="dropdown">
            <button className="dropdown-btn">About <span>▼</span></button>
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