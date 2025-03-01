import React from 'react';
import Header from './components/Header'; // Importation du Header
import Home from './components/Home';
import Footer from './components/Footer'; // Importation du Footer
import './App.css'; // Importation des styles globaux (si nécessaire)

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* En-tête */}
      <Header />
      {/* Contenu principal */}
      <Home />
      {/* Pied de page */}
      <Footer />
    </div>
  );
}

export default App;
