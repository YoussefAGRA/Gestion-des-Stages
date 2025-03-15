import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

// Composant de route privée qui vérifie l'authentification et le type d'utilisateur
const PrivateRoute = ({ children, userType }) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCorrectUserType, setHasCorrectUserType] = useState(false);

  useEffect(() => {
    // Vérifier l'authentification depuis localStorage
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    
    console.log("Vérification d'authentification:", { token });
    console.log("Données utilisateur:", userData);
    console.log("Type d'utilisateur attendu:", userType);
    console.log("Type d'utilisateur actuel:", userData.role);

    const isAuth = !!token;
    const correctType = userData.role === userType;
    
    console.log("Est authentifié:", isAuth);
    console.log("A le bon type:", correctType);
    
    setIsAuthenticated(isAuth);
    setHasCorrectUserType(correctType);
    setLoading(false);
  }, [userType]);

  if (loading) {
    return <div>Chargement...</div>;
  }

  if (!isAuthenticated) {
    console.log("Redirection vers /login car non authentifié");
    return <Navigate to="/login" replace />;
  }

  if (!hasCorrectUserType) {
    console.log("Redirection vers / car mauvais type d'utilisateur");
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;