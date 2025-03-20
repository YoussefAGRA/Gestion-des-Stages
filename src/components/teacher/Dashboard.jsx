import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import axios from 'axios';
import { Table, Button, message, Modal, Card, Typography, Tag, Space } from 'antd';

const { Title, Text } = Typography;
const API_URL = 'http://localhost:5001';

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

  // État pour les demandes de stages
  const [demandes, setDemandes] = useState([]);
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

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
    { id: 'demandes-stages', icon: '📋', label: 'Demandes de Stage' },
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
      
      // Configurez un intercepteur pour déboguer les réponses
      axios.interceptors.response.use(
        response => response,
        error => {
          console.error('Erreur Axios:', error);
          if (error.response) {
            console.error('Statut:', error.response.status);
            console.error('Données:', error.response.data);
            console.error('Headers:', error.response.headers);
          } else if (error.request) {
            console.error('Requête sans réponse:', error.request);
          } else {
            console.error('Erreur:', error.message);
          }
          return Promise.reject(error);
        }
      );
    }
    
    // Charger les données initiales
    const fetchData = async () => {
      try {
        setLoading(true);
        await fetchProfileData();
        await fetchDemandes();
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        setError("Une erreur est survenue lors du chargement des données.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Fonction pour récupérer les données du profil enseignant
  const fetchProfileData = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/enseignant/profile`);
      const profileData = response.data;
      
      if (profileData.success) {
        setUserInfo({
          nom: profileData.last_name || '',
          prenom: profileData.first_name || '',
          email: profileData.email || '',
          departement: profileData.departement || 'Département',
          profileImage: null
        });
      } else {
        throw new Error('Erreur lors de la récupération des données du profil');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      message.error('Erreur lors de la récupération des données du profil');
    }
  };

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
        
        try {
          // Récupérer les stages en attente
          const stagesResponse = await axios.get(`${API_URL}/api/teacher/pending-stages`);
          if (stagesResponse.data) {
            setStagesEnAttente(stagesResponse.data);
          }
        } catch (err) {
          console.warn('Erreur lors de la récupération des stages:', err);
          // Ne pas bloquer le chargement si cette requête échoue
        }

        try {
          // Récupérer les projets à noter
          const projetsResponse = await axios.get(`${API_URL}/api/teacher/pending-projects`);
          if (projetsResponse.data) {
            setProjetsANoter(projetsResponse.data);
          }
        } catch (err) {
          console.warn('Erreur lors de la récupération des projets:', err);
          // Ne pas bloquer le chargement si cette requête échoue
        }

        try {
          // Récupérer les rapports à évaluer
          const rapportsResponse = await axios.get(`${API_URL}/api/teacher/pending-reports`);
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
      await axios.post(`${API_URL}/api/teacher/validate-stage/${stageId}`, { decision });
      // Rafraîchir la liste des stages après validation
      const response = await axios.get(`${API_URL}/api/teacher/pending-stages`);
      setStagesEnAttente(response.data);
    } catch (err) {
      console.error('Erreur lors de la validation du stage:', err);
      alert('Une erreur est survenue lors de la validation du stage');
    }
  };

  // Fonction pour noter un projet
  const handleNoterProjet = async (projetId, note, commentaire) => {
    try {
      await axios.post(`${API_URL}/api/teacher/grade-project/${projetId}`, { 
        note, 
        commentaire 
      });
      // Rafraîchir la liste des projets après notation
      const response = await axios.get(`${API_URL}/api/teacher/pending-projects`);
      setProjetsANoter(response.data);
    } catch (err) {
      console.error('Erreur lors de la notation du projet:', err);
      alert('Une erreur est survenue lors de la notation du projet');
    }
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
      await axios.put(`${API_URL}/api/teacher/profile`, userInfo);
      alert('Profil mis à jour avec succès');
      
      // Rafraîchir les données utilisateur
      const userData = await fetchProfileData();
      if (userData) {
        setUserInfo(prev => ({
          ...prev,
          nom: userData.last_name,
          prenom: userData.first_name,
          email: userData.email
        }));
      }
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
      await axios.put(`${API_URL}/api/teacher/change-password`, passwords);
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

  // Fonction pour récupérer les demandes de stage
  const fetchDemandes = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/enseignant/demandes-stages`);
      setDemandes(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes:', error);
      message.error('Erreur lors de la récupération des demandes de stage');
    }
  };

  // Fonction pour prendre une décision sur une demande
  const handleDecision = async (demandeId, decision) => {
    try {
      await axios.post(`${API_URL}/api/enseignant/decision-stage`, {
        demandeId,
        decision
      });
      
      message.success(`Demande ${decision === 'accepter' ? 'acceptée' : 'refusée'} avec succès`);
      setIsModalVisible(false);
      fetchDemandes(); // Rafraîchir la liste des demandes
    } catch (error) {
      console.error('Erreur lors de la prise de décision:', error);
      message.error('Erreur lors de la prise de décision sur la demande');
    }
  };

  // Configuration des colonnes pour la table des demandes
  const demandesColumns = [
    {
      title: 'Étudiant',
      dataIndex: 'etudiant_nom',
      key: 'etudiant',
      render: (_, record) => `${record.etudiant_prenom} ${record.etudiant_nom}`
    },
    {
      title: 'Entreprise',
      dataIndex: 'entreprise',
      key: 'entreprise'
    },
    {
      title: 'Titre du stage',
      dataIndex: 'titre',
      key: 'titre'
    },
    {
      title: 'Date de début',
      dataIndex: 'date_debut',
      key: 'date_debut',
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Statut',
      dataIndex: 'statut',
      key: 'statut',
      render: (statut) => (
        <Tag color={
          statut === 'en_attente' ? 'gold' :
          statut === 'acceptée' ? 'green' :
          statut === 'refusée' ? 'red' : 'blue'
        }>
          {statut.replace('_', ' ').toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="primary" onClick={() => showDemandeDetails(record)}>
            Voir détails
          </Button>
          {record.statut === 'en_attente' && (
            <>
              <Button type="primary" onClick={() => handleDecision(record.id, 'accepter')} style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}>
                Accepter
              </Button>
              <Button danger onClick={() => handleDecision(record.id, 'refuser')}>
                Refuser
              </Button>
            </>
          )}
        </Space>
      )
    }
  ];

  // Fonction pour afficher les détails d'une demande
  const showDemandeDetails = (demande) => {
    setSelectedDemande(demande);
    setIsModalVisible(true);
  };

  // Rendu du contenu des demandes de stage
  const renderDemandesContent = () => (
    <div className="content-section">
      <Title level={3}>Demandes de Stage</Title>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={fetchDemandes} loading={loading}>
          Rafraîchir
        </Button>
      </div>
      <Table
        dataSource={demandes}
        columns={demandesColumns}
        rowKey="id"
        loading={loading}
      />
      <Modal
        title="Détails de la demande de stage"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsModalVisible(false)}>
            Fermer
          </Button>,
          selectedDemande?.statut === 'en_attente' && (
            <>
              <Button
                key="accept"
                type="primary"
                style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                onClick={() => handleDecision(selectedDemande.id, 'accepter')}
              >
                Accepter
              </Button>
              <Button
                key="reject"
                danger
                onClick={() => handleDecision(selectedDemande.id, 'refuser')}
              >
                Refuser
              </Button>
            </>
          )
        ].filter(Boolean)}
        width={800}
      >
        {selectedDemande && (
          <div>
            <Title level={4}>Informations de l'étudiant</Title>
            <p><strong>Nom :</strong> {selectedDemande.etudiant_prenom} {selectedDemande.etudiant_nom}</p>
            <p><strong>Email :</strong> {selectedDemande.etudiant_email}</p>

            <Title level={4}>Informations du stage</Title>
            <p><strong>Entreprise :</strong> {selectedDemande.entreprise}</p>
            <p><strong>Titre :</strong> {selectedDemande.titre}</p>
            <p><strong>Description :</strong> {selectedDemande.description}</p>
            <p><strong>Superviseur externe :</strong> {selectedDemande.superviseur_externe}</p>
            <p><strong>Date de début :</strong> {new Date(selectedDemande.date_debut).toLocaleDateString()}</p>
            <p><strong>Date de fin :</strong> {new Date(selectedDemande.date_fin).toLocaleDateString()}</p>
            <p><strong>Statut :</strong> {' '}
              <Tag color={
                selectedDemande.statut === 'en_attente' ? 'gold' :
                selectedDemande.statut === 'acceptée' ? 'green' :
                selectedDemande.statut === 'refusée' ? 'red' : 'blue'
              }>
                {selectedDemande.statut.replace('_', ' ').toUpperCase()}
              </Tag>
            </p>

            <Title level={4}>Contact dans l'entreprise</Title>
            <p><strong>Nom :</strong> {selectedDemande.contact_nom}</p>
            <p><strong>Email :</strong> {selectedDemande.contact_email}</p>
            <p><strong>Téléphone :</strong> {selectedDemande.contact_telephone}</p>
          </div>
        )}
      </Modal>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'accueil':
        return (
          <div className="dashboard-content">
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
        );
      case 'validation':
        return (
          <div className="dashboard-content">
                  <div className="section-header">
                    <h2>Validation des stages</h2>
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
        );
      case 'notation':
        return (
          <div className="dashboard-content">
                  <div className="section-header">
                    <h2>Notation des PFE</h2>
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
        );
      case 'rapports':
        return (
          <div className="dashboard-content">
                  <div className="section-header">
                    <h2>Rapports à évaluer</h2>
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
        );
      case 'parametres':
        return (
          <div className="dashboard-content">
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
        );
      case 'demandes-stages':
        return renderDemandesContent();
      default:
        return null;
    }
  };

  // Pour l'onglet Demandes de Stage
  useEffect(() => {
    if (activeTab === 'demandes-stages') {
      fetchDemandes();
    }
  }, [activeTab]);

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
              <h2>Pr. {userInfo.prenom} {userInfo.nom}</h2>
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
              {renderContent()}
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default ProfesseurDashboard; 