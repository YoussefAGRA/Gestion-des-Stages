import React from 'react';
import { Navigate } from 'react-router-dom';

function PrivateRoute({ children, userType }) {
  // Récupérer les informations d'authentification du localStorage
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Vérifier si l'utilisateur est connecté
  if (!token || !user) {
    console.log('Pas de token ou utilisateur, redirection vers login');
    return <Navigate to="/login" />;
  }

  // Mapping des types pour la vérification
  const typeMapping = {
    'student': 'student',
    'supervisor': 'supervisor',
    'admin': 'admin'
  };

  // Vérifier si l'utilisateur a le bon type pour accéder à cette route
  if (user.userType !== typeMapping[userType]) {
    console.log('Type utilisateur incorrect:', user.userType, 'attendu:', typeMapping[userType]);
    return <Navigate to="/login" />;
  }

  // Si tout est OK, afficher le composant protégé
  return children;
}

export default PrivateRoute; 