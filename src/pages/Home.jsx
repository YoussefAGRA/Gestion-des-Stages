// src/pages/Home.jsx
import React from 'react';
import Header from '../components/Header';

const Home = () => {
  return (
    <div>
      <Header />
      <main>
        <section>
          <h2>Bienvenue sur la page d'accueil</h2>
          <p>Ceci est un exemple de page d'accueil créée avec React et Vite.</p>
        </section>
      </main>
    </div>
  );
};

export default Home;