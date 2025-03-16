import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Composant de route privée qui vérifie l'authentification et le type d'utilisateur
const PrivateRoute = ({ children, userType }) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      console.log('Vérification de l\'authentification:', {
        hasToken: !!token,
        userData: user,
        expectedType: userType,
        actualType: user.role
      });

      if (!token || !user.role) {
        console.log('Non authentifié - redirection vers login');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      if (user.role !== userType) {
        console.log('Type d\'utilisateur incorrect');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      console.log('Authentification réussie');
      setIsAuthenticated(true);
      setLoading(false);
    };

    checkAuth();
  }, [userType]);

  if (loading) {
    return <div className="loading">Vérification de l'authentification...</div>;
  }

  if (!isAuthenticated) {
    console.log('Redirection vers /login');
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default PrivateRoute;