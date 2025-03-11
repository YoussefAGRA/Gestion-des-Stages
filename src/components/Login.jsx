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

  const handleUserTypeSelect = (type) => {
    // Convertir les types d'utilisateurs pour correspondre à l'enum du backend
    const typeMapping = {
      'etudiant': 'student',
      'enseignant': 'supervisor',
      'admin': 'admin'
    };
    setUserType(typeMapping[type]);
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
      if (!formData.email || !formData.password) {
        throw new Error('Veuillez remplir tous les champs');
      }

      const response = await axios.post('http://localhost:5001/api/auth/login', {
        email: formData.email,
        password: formData.password,
        userType: userType // Envoie le type d'utilisateur converti (student, supervisor, admin)
      });

      if (!response.data?.data?.token) {
        throw new Error('Token invalide');
      }

      // Stocker les informations de l'utilisateur
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));

      // Redirection basée sur le type d'utilisateur
      switch (userType) {
        case 'student':
          navigate('/student/dashboard');
          break;
        case 'supervisor':
          navigate('/teacher/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          setError("Type d'utilisateur non valide");
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        'Une erreur est survenue lors de la connexion';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour obtenir le label de l'email selon le type d'utilisateur
  const getEmailLabel = () => {
    switch (userType) {
      case 'student':
        return 'Email académique';
      case 'supervisor':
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
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Accueil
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