import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import RegisterHeader from './RegisterHeader';

function Login() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleUserTypeSelect = (type) => {
    setUserType(type);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', { userType, ...formData });
    
    // Redirection vers le dashboard approprié selon le type d'utilisateur
    if (userType === 'etudiant') {
      navigate('/student/dashboard');
    } else if (userType === 'enseignant') {
      navigate('/teacher/dashboard');
    } else if (userType === 'admin') {
      navigate('/admin/dashboard');
    }
  };

  return (
    <>
      {!userType && <RegisterHeader />}
      <div className="login-container">
        <h2>Connexion</h2>
        
        {!userType ? (
          <div className="user-type-selection">
            <h3>Je suis :</h3>
            <div className="type-cards">
              <div className="type-card" onClick={() => handleUserTypeSelect('etudiant')}>
                <div className="card-icon">👨‍🎓</div>
                <h4>Étudiant</h4>
                <p>Connectez-vous avec votre email académique</p>
              </div>
              <div className="type-card" onClick={() => handleUserTypeSelect('enseignant')}>
                <div className="card-icon">👨‍🏫</div>
                <h4>Enseignant</h4>
                <p>Connectez-vous avec votre email</p>
              </div>
              <div className="type-card" onClick={() => handleUserTypeSelect('admin')}>
                <div className="card-icon">👨‍💼</div>
                <h4>Administrateur</h4>
                <p>Accédez à l'espace administration</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label>
                {userType === 'etudiant' ? 'Email académique' : 'Email'}
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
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
              />
            </div>
            <button type="submit" className="submit-btn">Se connecter</button>
            <button 
              type="button" 
              className="back-btn"
              onClick={() => navigate('/')}
            >
              Accueil
            </button>
          </form>
        )}
      </div>
    </>
  );
}

export default Login; 