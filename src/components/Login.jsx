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
  const [showForm, setShowForm] = useState(false);

  // Mapping des types d'utilisateurs
  const typeMapping = {
    'etudiant': 'student',
    'enseignant': 'supervisor',
    'admin': 'admin'
  };

  const handleUserTypeSelect = (type) => {
    console.log('Type sélectionné:', type);
    setUserType(type);
    setShowForm(true);
    setError('');
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleBack = () => {
    setUserType('');
    setShowForm(false);
    setFormData({
      email: '',
      password: ''
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!formData.email || !formData.password) {
        throw new Error('Veuillez remplir tous les champs');
      }

      const mappedType = typeMapping[userType];
      console.log('Type utilisateur mappé:', mappedType);

      const response = await axios.post('http://localhost:5001/api/auth/login', {
        email: formData.email,
        password: formData.password,
        userType: mappedType
      });

      console.log('Réponse du serveur:', response.data);

      if (!response.data?.data?.token) {
        throw new Error('Token invalide');
      }

      // Stocker les informations de l'utilisateur
      const userData = {
        ...response.data.data.user,
        userType: mappedType // S'assurer que le type est correctement stocké
      };
      
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(userData));

      console.log('Données stockées:', {
        token: response.data.data.token,
        user: userData
      });

      // Redirection basée sur le type d'utilisateur
      let dashboardPath = '';
      switch (userType) {
        case 'admin':
          dashboardPath = '/admin/dashboard';
          break;
        case 'etudiant':
          dashboardPath = '/student/dashboard';
          break;
        case 'enseignant':
          dashboardPath = '/teacher/dashboard';
          break;
        default:
          throw new Error("Type d'utilisateur non valide");
      }

      console.log('Redirection vers:', dashboardPath);
      navigate(dashboardPath, { replace: true });

    } catch (error) {
      console.error('Erreur de connexion:', error);
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        'Une erreur est survenue lors de la connexion';
      setError(errorMessage);
      setShowForm(true);
    } finally {
      setLoading(false);
    }
  };

  const getEmailLabel = () => {
    switch (userType) {
      case 'etudiant':
        return 'Email académique';
      case 'enseignant':
        return 'Email professionnel';
      case 'admin':
        return 'Email administrateur';
      default:
        return 'Email';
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
        
        {!showForm ? (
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
              <label>{getEmailLabel()}</label>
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
              onClick={handleBack}
              disabled={loading}
            >
              Retour
            </button>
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