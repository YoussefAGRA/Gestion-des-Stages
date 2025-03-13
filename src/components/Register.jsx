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
    cin: '',
    codeMassar: '',
    filiere: '',
    annee: '',
    departement: '',
    email: '',
    password: '',
    confirmPassword: ''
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
    'Economique'
  ];

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUserTypeSelect = (type) => {
    setUserType(type);
    setError('');
    // Réinitialiser le formulaire lors du changement de type
    setFormData({
      firstName: '',
      lastName: '',
      cin: '',
      codeMassar: '',
      filiere: '',
      annee: '',
      departement: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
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
      // Validation commune
      if (!formData.firstName.trim() || !formData.lastName.trim() || 
          !formData.email.trim() || !formData.password || !formData.confirmPassword) {
        setError('Tous les champs marqués * sont obligatoires');
        setLoading(false);
        return;
      }

      // Validation spécifique pour les étudiants
      if (userType === 'etudiant') {
        if (!formData.cin || !formData.codeMassar || !formData.filiere || !formData.annee) {
          setError('Tous les champs sont obligatoires pour les étudiants');
          setLoading(false);
          return;
        }
      }

      // Validation spécifique pour les enseignants
      if (userType === 'enseignant' && !formData.departement) {
        setError('Le département est obligatoire pour les enseignants');
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        setLoading(false);
        return;
      }

      // Ajout de logs pour déboguer
      console.log('Données du formulaire avant envoi:', {
        ...formData,
        userType
      });

      const response = await axios.post('http://localhost:5001/api/auth/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        userType: userType,
        ...(userType === 'etudiant' && {
          cin: formData.cin,
          codeMassar: formData.codeMassar,
          filiere: formData.filiere,
          annee: formData.annee
        }),
        ...(userType === 'enseignant' && {
          departement: formData.departement
        })
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));

        switch (userType) {
          case 'etudiant':
            navigate('/student/dashboard', { 
              state: { 
                userName: formData.firstName,
                message: `Bienvenue ${formData.firstName} !`
              }
            });
            break;
          case 'enseignant':
            navigate('/teacher/dashboard', { 
              state: { 
                userName: formData.firstName,
                message: `Bienvenue Professeur ${formData.firstName} !`
              }
            });
            break;
          default:
            setError("Type d'utilisateur non valide");
        }
      }
    } catch (error) {
      console.error('Erreur détaillée:', error.response?.data);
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
                <p>Inscrivez-vous avec votre code Massar</p>
              </div>
              <div className="type-card" onClick={() => handleUserTypeSelect('enseignant')}>
                <div className="card-icon">👨‍🏫</div>
                <h4>Enseignant</h4>
                <p>Inscrivez-vous avec votre email professionnel</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label>Prénom *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Entrez votre prénom"
              />
            </div>
            
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Entrez votre nom"
              />
            </div>

            {userType === 'etudiant' && (
              <>
                <div className="form-group">
                  <label>CIN *</label>
                  <input
                    type="text"
                    name="cin"
                    value={formData.cin}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                    placeholder="Entrez votre CIN"
                  />
                </div>

                <div className="form-group">
                  <label>Code Massar *</label>
                  <input
                    type="text"
                    name="codeMassar"
                    value={formData.codeMassar}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                    placeholder="Entrez votre code Massar"
                  />
                </div>

                <div className="form-group">
                  <label>Filière *</label>
                  <select
                    name="filiere"
                    value={formData.filiere}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  >
                    <option value="">Sélectionnez votre filière</option>
                    {filieres.map((filiere, index) => (
                      <option key={index} value={filiere}>
                        {filiere}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Année *</label>
                  <select
                    name="annee"
                    value={formData.annee}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  >
                    <option value="">Sélectionnez votre année</option>
                    <option value="1">1ère année</option>
                    <option value="2">2ème année</option>
                  </select>
                </div>
              </>
            )}

            {userType === 'enseignant' && (
              <div className="form-group">
                <label>Département *</label>
                <select
                  name="departement"
                  value={formData.departement}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                >
                  <option value="">Sélectionnez votre département</option>
                  {departements.map((departement, index) => (
                    <option key={index} value={departement}>
                      {departement}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Entrez votre email"
              />
            </div>

            <div className="form-group">
              <label>Mot de passe *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Entrez votre mot de passe"
              />
            </div>

            <div className="form-group">
              <label>Confirmer le mot de passe *</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="Confirmez votre mot de passe"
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
              onClick={() => setUserType('')}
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