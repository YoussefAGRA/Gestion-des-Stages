import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Register.css';
import RegisterHeader from './RegisterHeader';

function Register() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

    // Validation détaillée des champs
    if (!formData.firstName.trim()) {
      setError('Le prénom est obligatoire');
      setLoading(false);
      return;
    }

    if (!formData.lastName.trim()) {
      setError('Le nom est obligatoire');
      setLoading(false);
      return;
    }

    if (!formData.email.trim()) {
      setError('L\'email est obligatoire');
      setLoading(false);
      return;
    }

    if (!formData.password) {
      setError('Le mot de passe est obligatoire');
      setLoading(false);
      return;
    }

    if (!formData.confirmPassword) {
      setError('La confirmation du mot de passe est obligatoire');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    try {
      // Ajout d'un console.log pour déboguer
      console.log('Données envoyées:', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        userType: userType
      });

      const response = await axios.post('http://localhost:5001/api/auth/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        userType: userType
      });

      if (response.data.success) {
        navigate('/login');
      }
    } catch (error) {
      console.log('Erreur complète:', error);
      setError(
        error.response?.data?.message || 
        'Une erreur est survenue lors de l\'inscription'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <RegisterHeader />
      <div className="register-container">
        <h2>Inscription</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        {!userType ? (
          <div className="user-type-selection">
            <h3>Je suis :</h3>
            <div className="type-cards">
              <div className="type-card" onClick={() => handleUserTypeSelect('etudiant')}>
                <div className="card-icon">👨‍🎓</div>
                <h4>Étudiant</h4>
                <p>Inscrivez-vous avec votre email académique</p>
              </div>
              <div className="type-card" onClick={() => handleUserTypeSelect('enseignant')}>
                <div className="card-icon">👨‍🏫</div>
                <h4>Enseignant</h4>
                <p>Inscrivez-vous avec votre email</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                disabled={loading}
              />
            </div>
            
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={loading}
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
              />
            </div>

            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? 'Inscription en cours...' : 'S\'inscrire'}
            </button>

            <button 
              type="button" 
              className="back-btn"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Retour
            </button>
          </form>
        )}
      </div>
    </>
  );
}

export default Register; 