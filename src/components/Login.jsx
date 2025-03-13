import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Login.css';
import RegisterHeader from './RegisterHeader';

function Login() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Types d'utilisateurs et leurs routes correspondantes
  const userTypes = {
    etudiant: {
      apiType: 'student',
      route: '/student/dashboard',
      label: 'Email académique'
    },
    enseignant: {
      apiType: 'supervisor',
      route: '/teacher/dashboard',
      label: 'Email professionnel'
    },
    admin: {
      apiType: 'admin',
      route: '/admin/dashboard',
      label: 'Email administrateur'
    }
  };

  const handleUserTypeSelect = (type) => {
    setUserType(type);
    setError('');
    setFormData({ email: '', password: '' }); // Réinitialiser le formulaire
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validation des entrées
      if (!formData.email || !formData.password) {
        throw new Error('Veuillez remplir tous les champs');
      }

      if (!userType || !userTypes[userType]) {
        throw new Error('Veuillez sélectionner un type d\'utilisateur valide');
      }

      // Préparation des données pour l'API
      const loginData = {
        email: formData.email.trim(),
        password: formData.password,
        userType: userTypes[userType].apiType
      };

      // Configuration de la requête
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      };

      // Appel à l'API
      const response = await axios.post(
        'http://localhost:5001/api/auth/login',
        loginData,
        config
      );

      // Vérification de la réponse
      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || 'Échec de la connexion');
      }

      const { token, user } = response.data.data;

      if (!token || !user) {
        throw new Error('Données de connexion invalides');
      }

      // Stockage des informations
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({
        ...user,
        userType: userTypes[userType].apiType
      }));

      // Redirection
      navigate(userTypes[userType].route);

    } catch (error) {
      console.error('Erreur de connexion:', error);
      
      const errorMessage = error.response?.data?.message 
        || error.message 
        || 'Erreur lors de la connexion. Veuillez réessayer.';
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <>
      <RegisterHeader />
      <div className="login-container">
        <h2>Connexion</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        {!userType ? (
          <div className="user-type-selection">
            <h3>Je suis :</h3>
            <div className="type-cards">
              <div 
                className="type-card" 
                onClick={() => handleUserTypeSelect('etudiant')}
              >
                <div className="card-icon">👨‍🎓</div>
                <h4>Étudiant</h4>
                <p>Connectez-vous avec votre email académique</p>
              </div>
              <div 
                className="type-card" 
                onClick={() => handleUserTypeSelect('enseignant')}
              >
                <div className="card-icon">👨‍🏫</div>
                <h4>Enseignant</h4>
                <p>Connectez-vous avec votre email professionnel</p>
              </div>
              <div 
                className="type-card" 
                onClick={() => handleUserTypeSelect('admin')}
              >
                <div className="card-icon">👨‍💼</div>
                <h4>Administrateur</h4>
                <p>Accédez à l'espace administration</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label>{userTypes[userType].label}</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Entrez votre email"
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label>Mot de passe</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Entrez votre mot de passe"
                autoComplete="current-password"
              />
            </div>
            <div className="form-buttons">
              <button 
                type="submit" 
                className="submit-btn"
                disabled={loading}
              >
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>
              <button 
                type="button" 
                className="back-btn"
                onClick={() => handleUserTypeSelect('')}
                disabled={loading}
              >
                Retour
              </button>
            </div>
            {userType !== 'admin' && (
              <div className="auth-links">
                <p className="register-link">
                  Vous n'avez pas de compte ? <Link to="/register">Inscrivez-vous</Link>
                </p>
              </div>
            )}
          </form>
        )}
      </div>
    </>
  );
}

export default Login;