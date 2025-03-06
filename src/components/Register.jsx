import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Register.css';
import RegisterHeader from './RegisterHeader';

function Register() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('');
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    cin: '',
    codeMassar: '',
    numeroAppoge: '',
    filiere: '',
    annee: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Champs spécifiques au professeur
    departement: ''
  });

  const filieres = [
    'Réseaux et Télécommunication (RT)',
    'Marketing et Gestion des Projets Digitaux Innovants (MGPDI)',
    'Management Logistique et Transport (MLT)',
    'Finance, Banque et Transformation Digitale (FBTD)',
    'Ingénierie Logiciel et Cybersécurity (ILCS)',
    'Génie civil – Construction Durable (GCCD)',
    'Informatique Décisionnelle et Sciences des Données (IDSD)',
    'Génie de l\'Eau et de l\'Environnement (GEE)',
    'Génie industriel 4.0 et Techniques Avancées de la Maintenance (GITAM)',
    'Web Marketing (WM)',
    'Développement d\'Applications Web & Mobile (DAWM)',
    'Intelligence Artificielle et Ingénierie des Données (IAID)'
  ];

  const departements = [
    'Informatique',
    'Économique'
  ];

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
  };

  return (
    <>
      {!userType && <RegisterHeader />}
      <div className="register-container">
        <h2>Créer un compte</h2>
        
        {!userType ? (
          <div className="user-type-selection">
            <h3>Je suis :</h3>
            <div className="type-cards">
              <div className="type-card" onClick={() => handleUserTypeSelect('etudiant')}>
                <div className="card-icon">👨‍🎓</div>
                <h4>Étudiant</h4>
                <p>Créez votre compte pour gérer vos stages</p>
              </div>
              <div className="type-card" onClick={() => handleUserTypeSelect('enseignant')}>
                <div className="card-icon">👨‍🏫</div>
                <h4>Enseignant</h4>
                <p>Supervisez et encadrez les stages</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                name="prenom"
                value={formData.prenom}
                onChange={handleInputChange}
                required
              />
            </div>

            {userType === 'etudiant' ? (
              <>
                <div className="form-group">
                  <label>CIN</label>
                  <input
                    type="text"
                    name="cin"
                    value={formData.cin}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Code Massar</label>
                  <input
                    type="text"
                    name="codeMassar"
                    value={formData.codeMassar}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Numéro Appogé</label>
                  <input
                    type="text"
                    name="numeroAppoge"
                    value={formData.numeroAppoge}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Filière</label>
                  <select
                    name="filiere"
                    value={formData.filiere}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Sélectionnez une filière</option>
                    {filieres.map((filiere, index) => (
                      <option key={index} value={filiere}>{filiere}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Année d'études</label>
                  <select
                    name="annee"
                    value={formData.annee}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Sélectionnez l'année</option>
                    <option value="1">1ère année</option>
                    <option value="2">2ème année</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Email académique</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Département</label>
                  <select
                    name="departement"
                    value={formData.departement}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Sélectionnez un département</option>
                    {departements.map((dept, index) => (
                      <option key={index} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </>
            )}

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
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group full-width">
              <button type="submit" className="submit-btn">S'inscrire</button>
              <button 
                type="button" 
                className="back-btn"
                onClick={() => navigate('/')}
              >
                Accueil
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export default Register; 