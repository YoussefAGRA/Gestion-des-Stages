import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Composant de route privée qui vérifie l'authentification et le type d'utilisateur
const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  console.log("PrivateRoute - Token:", token);
  console.log("PrivateRoute - User:", user);
  console.log("PrivateRoute - Location:", location.pathname);

  if (!token || !user) {
    console.log("PrivateRoute - Non authentifié, redirection vers /login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Vérification du type d'utilisateur
  const path = location.pathname;
  const userType = user.role;

  console.log("PrivateRoute - Vérification du type d'utilisateur:", {
    path,
    userType
  });

  // Redirection basée sur le type d'utilisateur
  if (path.startsWith('/student/') && userType !== 'etudiant') {
    console.log("PrivateRoute - Accès non autorisé pour étudiant");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (path.startsWith('/teacher/') && userType !== 'enseignant') {
    console.log("PrivateRoute - Accès non autorisé pour enseignant");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (path.startsWith('/admin/') && userType !== 'admin') {
    console.log("PrivateRoute - Accès non autorisé pour admin");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  console.log("PrivateRoute - Accès autorisé");
  return children;
};

export default PrivateRoute;