import React from 'react';
import Header from './components/Header'; // Importation du Header
import Footer from './components/Footer'; // Importation du Footer
import './App.css'; // Importation des styles globaux (si nécessaire)

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* En-tête */}
      <Header />

      {/* Contenu principal */}
      <main className="flex-grow bg-gray-100 flex items-center justify-center">
        <h1 className="text-4xl font-bold text-blue-500">
          Bienvenue sur StageHub !
        </h1>
      </main>

      {/* Pied de page */}
      <Footer />
    </div>
  );
}

export default App;
