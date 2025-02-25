import React from "react";
import "./App.css";

// Nous intégrons le Header directement dans App.jsx
function App() {
  return (
    <div className="app">
      {/* Header intégré ici */}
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
          <button className="sign-in-btn">Sign In</button>
        </div>
      </nav>
      
      {/* Vous pouvez ajouter le reste du contenu ici plus tard */}
    </div>
  );
}

export default App;