import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import axios from 'axios';

function ProfesseurDashboard() {
  const [activeTab, setActiveTab] = useState('accueil');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    departement: '',
    profileImage: null
  });

  // État pour les stages en attente de validation
  const [stagesEnAttente, setStagesEnAttente] = useState([]);

  // État pour les projets à noter
  const [projetsANoter, setProjetsANoter] = useState([]);

  // État pour les rapports à évaluer
  const [rapportsAEvaluer, setRapportsAEvaluer] = useState([]);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const menuItems = [
    { id: 'accueil', icon: '🏠', label: 'Accueil' },
    { id: 'validation', icon: '✅', label: 'Validation des stages' },
    { id: 'notation', icon: '📊', label: 'Notation PFE' },
    { id: 'rapports', icon: '📝', label: 'Rapports' },
    { id: 'parametres', icon: '⚙️', label: 'Paramètres' }
  ];

  // Configuration d'axios avec le token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  const ProfileImage = () => {
    if (userInfo.profileImage) {
      return <img src={userInfo.profileImage} alt="Profile" className="profile-preview" />;
    }
    return (
      <div className="profile-circle">
        <span>{userInfo.prenom[0]}{userInfo.nom[0]}</span>
      </div>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Récupérer les informations du professeur depuis le localStorage
        const userData = JSON.parse(localStorage.getItem('user'));
        if (userData) {
          setUserInfo({
            nom: userData.lastName || '',
            prenom: userData.firstName || '',
            email: userData.email || '',
            departement: 'Département',
            profileImage: null
          });
        }

        try {
          // Récupérer les stages en attente
          const stagesResponse = await axios.get('http://localhost:5000/api/teacher/pending-stages');
          if (stagesResponse.data) {
            setStagesEnAttente(stagesResponse.data);
          }
        } catch (err) {
          console.warn('Erreur lors de la récupération des stages:', err);
          // Ne pas bloquer le chargement si cette requête échoue
        }

        try {
          // Récupérer les projets à noter
          const projetsResponse = await axios.get('http://localhost:5000/api/teacher/pending-projects');
          if (projetsResponse.data) {
            setProjetsANoter(projetsResponse.data);
          }
        } catch (err) {
          console.warn('Erreur lors de la récupération des projets:', err);
          // Ne pas bloquer le chargement si cette requête échoue
        }

        try {
          // Récupérer les rapports à évaluer
          const rapportsResponse = await axios.get('http://localhost:5000/api/teacher/pending-reports');
          if (rapportsResponse.data) {
            setRapportsAEvaluer(rapportsResponse.data);
          }
        } catch (err) {
          console.warn('Erreur lors de la récupération des rapports:', err);
          // Ne pas bloquer le chargement si cette requête échoue
        }

        setLoading(false);
      } catch (err) {
        console.error('Erreur générale:', err);
        setError('Une erreur est survenue lors du chargement des données');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fonction pour valider un stage
  const handleValiderStage = async (stageId, decision) => {
    try {
      await axios.post(`/api/teacher/validate-stage/${stageId}`, { decision });
      setStagesEnAttente(stages => stages.filter(stage => stage.id !== stageId));
    } catch (err) {
      console.error('Erreur lors de la validation du stage:', err);
      alert('Une erreur est survenue lors de la validation du stage');
    }
  };

  // Fonction pour noter un projet
  const handleNoterProjet = async (projetId, note, commentaire) => {
    try {
      await axios.post(`/api/teacher/grade-project/${projetId}`, { note, commentaire });
      setProjetsANoter(projets => projets.filter(projet => projet.id !== projetId));
    } catch (err) {
      console.error('Erreur lors de la notation du projet:', err);
      alert('Une erreur est survenue lors de la notation du projet');
    }
  };

  // Fonction pour simuler l'ajout d'un stage en attente
  const handleAjouterStageTest = () => {
    const nouveauStage = {
      id: Date.now(),
      etudiant: 'Mohammed SABIR',
      entreprise: 'TechCorp',
      sujet: 'Développement d\'une application web',
      dateDebut: '2024-02-01',
      dateFin: '2024-07-31'
    };
    setStagesEnAttente([...stagesEnAttente, nouveauStage]);
  };

  // Fonction pour simuler l'ajout d'un projet à noter
  const handleAjouterProjetTest = () => {
    const nouveauProjet = {
      id: Date.now(),
      etudiant: 'Mohammed SABIR',
      titre: 'Application de gestion des stages',
      dateRemise: '2024-06-15',
      type: 'PFE'
    };
    setProjetsANoter([...projetsANoter, nouveauProjet]);
  };

  // Fonction pour simuler l'ajout d'un rapport à évaluer
  const handleAjouterRapportTest = () => {
    const nouveauRapport = {
      id: Date.now(),
      etudiant: 'Mohammed SABIR',
      titre: 'Rapport de stage - Développement web',
      dateRemise: '2024-06-01',
      type: 'Rapport de stage'
    };
    setRapportsAEvaluer([...rapportsAEvaluer, nouveauRapport]);
  };

  const EmptyState = ({ title, message, icon, actionLabel, onAction }) => (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
      {actionLabel && onAction && (
        <button className="action-button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserInfo(prev => ({
          ...prev,
          profileImage: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUserInfoSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put('/api/teacher/profile', userInfo);
      alert('Profil mis à jour avec succès');
    } catch (err) {
      console.error('Erreur lors de la mise à jour du profil:', err);
      alert('Une erreur est survenue lors de la mise à jour du profil');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }
    try {
      await axios.put('/api/teacher/change-password', passwords);
      alert('Mot de passe modifié avec succès');
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      console.error('Erreur lors du changement de mot de passe:', err);
      alert('Une erreur est survenue lors du changement de mot de passe');
    }
  };

  return (
    <div className="dashboard-container">
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement en cours...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Réessayer</button>
        </div>
      ) : (
        <>
          <aside className="sidebar">
            <div className="user-profile">
              <div className="profile-image">
                <ProfileImage />
              </div>
              <h2>Pr. {userInfo.prenom || 'Enseignant'}</h2>
              <p className="user-role">{userInfo.departement}</p>
            </div>
            <nav className="sidebar-nav">
              {menuItems.map(item => (
                <button
                  key={item.id}
                  className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>
          </aside>

          <main className="main-content">
            <div className="content-body">
              {activeTab === 'accueil' && (
                <div className="dashboard-section fade-in">
                  <h2>Tableau de bord</h2>
                  <div className="dashboard-stats-grid">
                    <div className="stat-card">
                      <h3>Stages en attente</h3>
                      <p className="stat-value">{stagesEnAttente.length}</p>
                      <p className="stat-label">À valider</p>
                    </div>
                    <div className="stat-card">
                      <h3>Projets à noter</h3>
                      <p className="stat-value">{projetsANoter.length}</p>
                      <p className="stat-label">En attente</p>
                    </div>
                    <div className="stat-card">
                      <h3>Rapports</h3>
                      <p className="stat-value">{rapportsAEvaluer.length}</p>
                      <p className="stat-label">À évaluer</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'validation' && (
                <div className="dashboard-section fade-in">
                  <div className="section-header">
                    <h2>Validation des stages</h2>
                    <button className="add-button" onClick={handleAjouterStageTest}>
                      <span>+</span> Ajouter un stage (Test)
                    </button>
                  </div>

                  {stagesEnAttente.length === 0 ? (
                    <EmptyState
                      title="Aucun stage en attente"
                      message="Il n'y a pas de stages à valider pour le moment."
                      icon="✅"
                    />
                  ) : (
                    <div className="stages-grid">
                      {stagesEnAttente.map(stage => (
                        <div key={stage.id} className="stage-card">
                          <div className="stage-info">
                            <h3>{stage.etudiant}</h3>
                            <p className="entreprise">{stage.entreprise}</p>
                            <p className="sujet">{stage.sujet}</p>
                            <p className="dates">Du {stage.dateDebut} au {stage.dateFin}</p>
                          </div>
                          <div className="stage-actions">
                            <button
                              className="action-btn accept"
                              onClick={() => handleValiderStage(stage.id, true)}
                            >
                              Valider
                            </button>
                            <button
                              className="action-btn reject"
                              onClick={() => handleValiderStage(stage.id, false)}
                            >
                              Refuser
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'notation' && (
                <div className="dashboard-section fade-in">
                  <div className="section-header">
                    <h2>Notation des PFE</h2>
                    <button className="add-button" onClick={handleAjouterProjetTest}>
                      <span>+</span> Ajouter un projet (Test)
                    </button>
                  </div>

                  {projetsANoter.length === 0 ? (
                    <EmptyState
                      title="Aucun projet à noter"
                      message="Il n'y a pas de projets en attente de notation."
                      icon="📊"
                    />
                  ) : (
                    <div className="projets-grid">
                      {projetsANoter.map(projet => (
                        <div key={projet.id} className="projet-card">
                          <div className="projet-info">
                            <h3>{projet.titre}</h3>
                            <p className="etudiant">{projet.etudiant}</p>
                            <p className="type">{projet.type}</p>
                            <p className="date">Remis le {projet.dateRemise}</p>
                          </div>
                          <div className="notation-form">
                            <div className="form-group">
                              <label>Note (/20)</label>
                              <input
                                type="number"
                                min="0"
                                max="20"
                                step="0.5"
                                placeholder="Note"
                                className="note-input"
                              />
                            </div>
                            <div className="form-group">
                              <label>Commentaire</label>
                              <textarea
                                placeholder="Votre évaluation..."
                                className="commentaire-input"
                              ></textarea>
                            </div>
                            <button
                              className="submit-button"
                              onClick={() => handleNoterProjet(projet.id, 15, 'Excellent travail')}
                            >
                              Soumettre la note
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'rapports' && (
                <div className="dashboard-section fade-in">
                  <div className="section-header">
                    <h2>Rapports à évaluer</h2>
                    <button className="add-button" onClick={handleAjouterRapportTest}>
                      <span>+</span> Ajouter un rapport (Test)
                    </button>
                  </div>

                  {rapportsAEvaluer.length === 0 ? (
                    <EmptyState
                      title="Aucun rapport à évaluer"
                      message="Vous n'avez pas de rapports en attente d'évaluation."
                      icon="📝"
                    />
                  ) : (
                    <div className="rapports-grid">
                      {rapportsAEvaluer.map(rapport => (
                        <div key={rapport.id} className="rapport-card">
                          <div className="rapport-info">
                            <h3>{rapport.titre}</h3>
                            <p className="etudiant">{rapport.etudiant}</p>
                            <p className="type">{rapport.type}</p>
                            <p className="date">Remis le {rapport.dateRemise}</p>
                          </div>
                          <div className="rapport-actions">
                            <button className="action-btn">Télécharger</button>
                            <button className="action-btn">Évaluer</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'parametres' && (
                <div className="dashboard-section fade-in">
                  <h2>Paramètres</h2>
                  <div className="settings-container">
                    <div className="settings-section">
                      <h3>Photo de profil</h3>
                      <div className="profile-image-upload">
                        <div className="current-profile-image">
                          <ProfileImage />
                        </div>
                        <div className="profile-upload-controls">
                          <input
                            type="file"
                            id="profile-image"
                            accept="image/*"
                            onChange={handleProfileImageChange}
                            className="hidden-input"
                          />
                          <label htmlFor="profile-image" className="upload-button">
                            Changer la photo
                          </label>
                          {userInfo.profileImage && (
                            <button
                              className="remove-button"
                              onClick={() => setUserInfo(prev => ({ ...prev, profileImage: null }))}
                            >
                              Supprimer la photo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="settings-section">
                      <h3>Informations personnelles</h3>
                      <form onSubmit={handleUserInfoSubmit} className="settings-form">
                        <div className="form-group">
                          <label>NOM</label>
                          <input
                            type="text"
                            value={userInfo.nom}
                            onChange={(e) => setUserInfo(prev => ({ ...prev, nom: e.target.value }))}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>PRÉNOM</label>
                          <input
                            type="text"
                            value={userInfo.prenom}
                            onChange={(e) => setUserInfo(prev => ({ ...prev, prenom: e.target.value }))}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>EMAIL</label>
                          <input
                            type="email"
                            value={userInfo.email}
                            onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>TÉLÉPHONE</label>
                          <input
                            type="tel"
                            value={userInfo.telephone}
                            onChange={(e) => setUserInfo(prev => ({ ...prev, telephone: e.target.value }))}
                            required
                          />
                        </div>
                        <button type="submit" className="submit-button">
                          Enregistrer les modifications
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default ProfesseurDashboard; 