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

  const userTypes = {
    etudiant: {
      apiType: 'etudiant',
      route: '/student/dashboard',
      label: 'Email académique'
    },
    enseignant: {
      apiType: 'enseignant',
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
      console.log("Tentative de connexion avec:", {
        email: formData.email,
        password: formData.password,
        userType: userType
      });

      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: formData.email,
        password: formData.password,
        userType: userTypes[userType].apiType
      });

      console.log("Réponse complète du serveur:", response);

      if (response.data.success) {
        // Stocker le token
        localStorage.setItem('token', response.data.token);
        
        // Stocker les données utilisateur
        const userData = {
          id: response.data.user.id,
          email: response.data.user.email,
          firstName: response.data.user.first_name,
          lastName: response.data.user.last_name,
          role: userType // Utiliser le type d'utilisateur sélectionné plutôt que celui de l'API
        };
        
        console.log("Données utilisateur stockées:", userData);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Redirection basée sur le type d'utilisateur sélectionné
        const userTypeConfig = userTypes[userType];
        console.log("Configuration de redirection:", userTypeConfig);
        
        if (userTypeConfig) {
          console.log("Redirection vers:", userTypeConfig.route);
          navigate(userTypeConfig.route, { 
            replace: true, 
            state: { authenticated: true } 
          });
        } else {
          console.error("Type d'utilisateur non reconnu:", userType);
          setError('Type d\'utilisateur non reconnu');
        }
      } else {
        setError(response.data.message || 'Erreur de connexion');
      }
    } catch (err) {
      console.error("Erreur de connexion:", err);
      setError(err.response?.data?.message || 'Erreur lors de la connexion');
    } finally {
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
                <p>Connectez-vous avec votre email et accédez à l'espace étudiant</p>
              </div>
              <div 
                className="type-card" 
                onClick={() => handleUserTypeSelect('enseignant')}
              >
                <div className="card-icon">👨‍🏫</div>
                <h4>Enseignant</h4>
                <p>Connectez-vous avec votre email et accédez à l'espace professeur</p>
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
              <label>{userTypes[userType]?.label || 'Email'}</label>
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
              onClick={() => {
                setUserType('');
                setFormData({ email: '', password: '' });
                setError('');
              }}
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