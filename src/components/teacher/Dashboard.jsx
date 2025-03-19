import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import axios from 'axios';
import { Table, Button, message, Modal, Card, Typography, Badge } from 'antd';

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
        await Promise.all([
          fetchProfileData(),
          fetchDemandes()
        ]);
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        setError("Une erreur est survenue lors du chargement des données.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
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
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) {
        setUserInfo(prev => ({
          ...prev,
          nom: userData.lastName,
          prenom: userData.firstName,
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

  // Fonctions pour la gestion des demandes de stages
  const fetchDemandes = async () => {
    try {
      const userId = JSON.parse(localStorage.getItem('user'))?.id;
      
      if (!userId) {
        console.error('ID utilisateur non trouvé dans le localStorage');
        message.error('Erreur d\'authentification');
        return [];
      }
      
      console.log('Récupération des demandes pour l\'enseignant:', userId);
      
      // La route API correcte pour récupérer les demandes de stage 
      const response = await axios.get(`${API_URL}/api/enseignant/stages/en-attente`);
      console.log("Demandes reçues:", response.data);
      
      // Si les données reçues sont vides ou null, afficher un message
      if (!response.data || response.data.length === 0) {
        console.log('Aucune demande trouvée pour cet enseignant');
      }
      
      setDemandes(response.data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes:', error);
      
      // Message d'erreur plus spécifique
      if (error.response) {
        // Le serveur a répondu avec un statut d'erreur
        console.error('Statut de la réponse:', error.response.status);
        console.error('Détails de la réponse:', error.response.data);
        message.error(`Erreur ${error.response.status}: ${error.response.data.message || 'Erreur du serveur'}`);
      } else if (error.request) {
        // La requête a été envoyée mais pas de réponse
        console.error('Requête sans réponse:', error.request);
        message.error('Le serveur ne répond pas. Vérifiez votre connexion internet ou contactez l\'administrateur.');
      } else {
        // Erreur dans la configuration de la requête
        console.error('Erreur de requête:', error.message);
        message.error('Erreur lors de la récupération des demandes: ' + error.message);
      }
      
      return [];
    }
  };

  const handleDecision = async (decision) => {
    try {
      console.log(`Prise de décision '${decision}' pour la demande:`, selectedDemande.id);
      
      setLoading(true);
      
      // Utilisation de l'endpoint correct pour la validation des stages
      const response = await axios.post(`${API_URL}/api/enseignant/stages/${selectedDemande.id}/validation`, {
        statut: decision === 'accepter' ? 'valide' : 'refuse',
        commentaire: ''
      });
      
      console.log('Réponse de la décision:', response.data);
      
      message.success(`Demande ${decision === 'accepter' ? 'acceptée' : 'refusée'} avec succès`);
      setIsModalVisible(false);
      
      // Rafraîchir les données après la prise de décision
      await fetchDemandes();
    } catch (error) {
      console.error('Erreur lors de la prise de décision:', error);
      
      // Message d'erreur plus spécifique
      if (error.response) {
        // Le serveur a répondu avec un statut d'erreur
        console.error('Statut de la réponse:', error.response.status);
        console.error('Détails de la réponse:', error.response.data);
        message.error(`Erreur ${error.response.status}: ${error.response.data.message || 'Erreur du serveur'}`);
      } else if (error.request) {
        // La requête a été envoyée mais pas de réponse
        console.error('Requête sans réponse:', error.request);
        message.error('Le serveur ne répond pas. Vérifiez votre connexion internet ou contactez l\'administrateur.');
      } else {
        // Erreur dans la configuration de la requête
        console.error('Erreur de requête:', error.message);
        message.error('Erreur lors de la prise de décision: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemandeDetails = (record) => {
    console.log('Détails de la demande sélectionnée:', record);
    setSelectedDemande(record);
    setIsModalVisible(true);
  };

  // Fonction utilitaire pour obtenir le statut approprié pour les badges
  const getStatusBadgeProps = (statut) => {
    let status = 'default';
    let text = statut || 'Inconnu';
    
    switch(statut) {
      case 'acceptée':
        status = 'success';
        text = 'Acceptée';
        break;
      case 'refusée':
        status = 'error';
        text = 'Refusée';
        break;
      case 'assignée':
        status = 'processing';
        text = 'En attente';
        break;
      case 'en_attente_enseignant':
        status = 'processing';
        text = 'En attente';
        break;
      default:
        // Conserver les valeurs par défaut
        break;
    }
    
    return { status, text };
  };

  const demandesColumns = [
    {
      title: 'Étudiant',
      key: 'etudiant',
      render: (_, record) => `${record.nom} ${record.prenom}`
    },
    {
      title: 'Titre',
      dataIndex: 'titre',
      key: 'titre',
    },
    {
      title: 'Entreprise',
      dataIndex: 'entreprise',
      key: 'entreprise',
    },
    {
      title: 'Date de début',
      dataIndex: 'date_debut',
      key: 'date_debut',
      render: (text) => new Date(text).toLocaleDateString()
    },
    {
      title: 'Date de fin',
      dataIndex: 'date_fin',
      key: 'date_fin',
      render: (text) => new Date(text).toLocaleDateString()
    },
    {
      title: 'Statut',
      dataIndex: 'statut',
      key: 'statut',
      render: (statut) => {
        const { status, text } = getStatusBadgeProps(statut);
        return <Badge status={status} text={text} />;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button 
          type="primary"
          onClick={() => handleDemandeDetails(record)}
          disabled={record.statut !== 'assignée'}
        >
          {record.statut === 'assignée' ? 'Prendre une décision' : 'Voir les détails'}
        </Button>
      ),
    },
  ];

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
        return (
          <div className="dashboard-content">
            <div className="section-header">
              <Title level={2}>Demandes de Stage</Title>
              <Button 
                type="primary" 
                icon={<span>🔄</span>}
                onClick={fetchDemandes}
                loading={loading}
              >
                Rafraîchir
              </Button>
            </div>

            {demandes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <Title level={4}>Aucune demande de stage</Title>
                <Text>Il n'y a pas de demandes de stage assignées pour le moment.</Text>
              </div>
            ) : (
              <>
                <Table 
                  columns={demandesColumns} 
                  dataSource={demandes}
                  loading={loading}
                  rowKey="id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Total ${total} demandes`,
                    position: ['bottomCenter']
                  }}
                />

                <Modal
                  title="Détails de la demande"
                  open={isModalVisible}
                  onCancel={() => setIsModalVisible(false)}
                  width={600}
                  footer={
                    selectedDemande && selectedDemande.statut === 'assignée' ? [
                      <Button key="refuser" danger onClick={() => handleDecision('refuser')}>
                        Refuser
                      </Button>,
                      <Button key="accepter" type="primary" onClick={() => handleDecision('accepter')}>
                        Accepter
                      </Button>
                    ] : null
                  }
                >
                  {selectedDemande && (
                    <Card>
                      <div className="demande-details">
                        <div className="detail-section">
                          <Title level={4}>Informations de l'étudiant</Title>
                          <p><Text strong>Nom :</Text> {selectedDemande.nom} {selectedDemande.prenom}</p>
                          <p><Text strong>Email :</Text> {selectedDemande.email}</p>
                          <p><Text strong>Niveau :</Text> {selectedDemande.niveau || 'Non spécifié'}</p>
                        </div>

                        <div className="detail-section">
                          <Title level={4}>Informations du stage</Title>
                          <p><Text strong>Titre :</Text> {selectedDemande.titre}</p>
                          <p><Text strong>Entreprise :</Text> {selectedDemande.entreprise}</p>
                          <p><Text strong>Date de début :</Text> {selectedDemande.date_debut}</p>
                          <p><Text strong>Date de fin :</Text> {selectedDemande.date_fin}</p>
                          <p><Text strong>Superviseur externe :</Text> {selectedDemande.superviseur_externe}</p>
                        </div>

                        <div className="detail-section">
                          <Title level={4}>Description du stage</Title>
                          <p>{selectedDemande.description}</p>
                        </div>

                        <div className="detail-section">
                          <Title level={4}>Contact de l'entreprise</Title>
                          <p><Text strong>Nom :</Text> {selectedDemande.contact_nom}</p>
                          <p><Text strong>Email :</Text> {selectedDemande.contact_email}</p>
                          <p><Text strong>Téléphone :</Text> {selectedDemande.contact_telephone}</p>
                        </div>
                        
                        <div className="detail-section">
                          <Title level={4}>Statut</Title>
                          <p>
                            <Badge 
                              status={getStatusBadgeProps(selectedDemande.statut).status}
                              text={getStatusBadgeProps(selectedDemande.statut).text}
                            />
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}
                </Modal>
              </>
            )}
          </div>
        );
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
              {renderContent()}
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default ProfesseurDashboard; 