import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Register.css';
import RegisterHeader from './RegisterHeader';
import API_URL from '../config/api';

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

  const [filieres, setFilieres] = useState([]);
  const [departements, setDepartements] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Charger les filières et départements depuis la base de données
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Chargement des données depuis:', API_URL);
        setLoading(true);
        setError('');

        const [filieresRes, departementsRes] = await Promise.all([
          axios.get(`${API_URL}/api/filieres`),
          axios.get(`${API_URL}/api/departements`)
        ]);

        console.log('Filières reçues:', filieresRes.data);
        console.log('Départements reçus:', departementsRes.data);

        setFilieres(filieresRes.data);
        setDepartements(departementsRes.data);
        setLoading(false);
      } catch (error) {
        console.error('Erreur détaillée:', error);
        if (error.response) {
          console.error('Réponse du serveur:', error.response.data);
          setError(`Erreur serveur: ${error.response.data.message || 'Erreur inconnue'}`);
        } else if (error.request) {
          console.error('Pas de réponse du serveur');
          setError('Le serveur ne répond pas. Veuillez réessayer plus tard.');
        } else {
          console.error('Erreur de configuration:', error.message);
          setError('Erreur de configuration de la requête');
        }
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleUserTypeSelect = (type) => {
    setUserType(type);
    setError('');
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

      const response = await axios.post(`${API_URL}/api/auth/register`, {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        password: formData.password,
        user_type: userType,
        ...(userType === 'etudiant' && {
          cin: formData.cin,
          code_massar: formData.codeMassar,
          filiere_id: parseInt(formData.filiere),
          annee: parseInt(formData.annee)
        }),
        ...(userType === 'enseignant' && {
          departement_id: parseInt(formData.departement)
        })
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        navigate('/login', {
          state: {
            message: 'Inscription réussie ! Veuillez vous connecter.'
          }
        });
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

        {loading && (
          <div className="loading-message">
            Chargement des données...
          </div>
        )}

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
                    {filieres.map(filiere => (
                      <option key={filiere.id} value={filiere.id}>
                        {filiere.nom} ({filiere.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Année d'étude *</label>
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
                  {departements.map(dept => (
                    <option key={dept.id} value={dept.id}>
                      {dept.nom}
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
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'Inscription en cours...' : 'S\'inscrire'}
            </button>
          </form>
        )}
      </div>
    </>
  );
}

export default Register; 