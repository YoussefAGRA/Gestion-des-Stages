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
    setError('');
    setLoading(true);

    try {
      console.log("Tentative de connexion avec:", {
        email: formData.email,
        role: userType
      });

      const response = await axios.post('http://localhost:5001/api/auth/login', {
        email: formData.email,
        password: formData.password
      });

      console.log("Réponse du serveur:", response.data);

      if (response.data.success && response.data.data.token) {
        // Stocker le token et les données utilisateur
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify({
          id: response.data.data.user.id,
          email: response.data.data.user.email,
          role: response.data.data.user.role,
          firstName: response.data.data.user.firstName,
          lastName: response.data.data.user.lastName
        }));

        console.log("Données utilisateur stockées:", {
          token: response.data.data.token,
          user: response.data.data.user
        });

        // Redirection basée sur le rôle
        let redirectPath = '/';
        switch (response.data.data.user.role) {
          case 'student':
            redirectPath = '/student/dashboard';
            break;
          case 'supervisor':
            redirectPath = '/teacher/dashboard';
            break;
          case 'admin':
            redirectPath = '/admin/dashboard';
            break;
          default:
            throw new Error('Rôle utilisateur invalide');
        }

        console.log("Redirection vers:", redirectPath);
        navigate(redirectPath);
      } else {
        throw new Error('Token non reçu');
      }
    } catch (err) {
      console.error("Erreur de connexion:", err);
      if (err.response) {
        // Le serveur a répondu avec un code d'erreur
        console.error("Détails de l'erreur:", {
          status: err.response.status,
          data: err.response.data
        });
        setError(err.response.data.message || 'Une erreur est survenue lors de la connexion');
      } else if (err.request) {
        // La requête a été faite mais aucune réponse n'a été reçue
        console.error("Pas de réponse du serveur");
        setError('Impossible de joindre le serveur. Veuillez vérifier votre connexion internet.');
      } else {
        // Une erreur s'est produite lors de la configuration de la requête
        console.error("Erreur de configuration:", err.message);
        setError('Une erreur est survenue lors de la configuration de la requête');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour obtenir le label de l'email selon le type d'utilisateur
  const getEmailLabel = () => {
    switch (userType) {
      case 'student':
        return 'Email ';
      case 'supervisor':
        return 'Email ';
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