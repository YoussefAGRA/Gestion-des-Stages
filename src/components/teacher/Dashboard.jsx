import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../student/Dashboard.css';
import './Dashboard.css';
import axios from 'axios';

// URL du backend
const BACKEND_URL = 'http://localhost:5001';

// Créer une instance Axios avec la configuration de base
const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('accueil');
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stages, setStages] = useState([]);
  const [projets, setProjets] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('tous');
  const [messages, setMessages] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [contacts, setContacts] = useState([]);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.userType !== 'enseignant') {
          navigate('/login');
          return;
        }
        setUserData(user);
        await fetchData();
      } catch (error) {
        console.error('Erreur lors de la récupération des données utilisateur:', error);
        setError('Erreur lors de la récupération des données utilisateur');
      }
    };

    fetchUserData();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Récupérer les stages supervisés par l'enseignant
      const stagesResponse = await api.get('/stages/supervised', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setStages(stagesResponse.data);

      // Récupérer les projets à évaluer
      const projetsResponse = await api.get('/projets/teacher', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setProjets(projetsResponse.data);

      // Récupérer les documents soumis par les étudiants
      const documentsResponse = await api.get('/documents/teacher', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setDocuments(documentsResponse.data);

      // Récupérer les étudiants supervisés et leurs messages
      const contactsResponse = await api.get('/messages/teacher/conversations', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setContacts(contactsResponse.data);

      setLoading(false);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Erreur:', err);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5000000) {
        alert('L\'image est trop grande. Taille maximum: 5MB');
        return;
      }

      const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        alert('Format d\'image invalide. Utilisez JPG ou PNG');
        return;
      }

      try {
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await api.post('/teacher/profile-image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        setProfileImage(response.data.imageUrl);
      } catch (error) {
        console.error('Erreur lors du téléchargement de l\'image:', error);
        alert('Erreur lors du téléchargement de l\'image');
      }
    }
  };

  const handleValiderStage = async (stageId) => {
    try {
      await api.put(`/stages/${stageId}/validate`, {}, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Mettre à jour l'état local
      setStages(stages.map(stage => 
        stage.id === stageId ? { ...stage, status: 'valide' } : stage
      ));
    } catch (error) {
      console.error('Erreur lors de la validation du stage:', error);
      alert('Erreur lors de la validation du stage');
    }
  };

  const handleRefuserStage = async (stageId) => {
    try {
      await api.put(`/stages/${stageId}/reject`, {}, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Mettre à jour l'état local
      setStages(stages.map(stage => 
        stage.id === stageId ? { ...stage, status: 'refuse' } : stage
      ));
    } catch (error) {
      console.error('Erreur lors du refus du stage:', error);
      alert('Erreur lors du refus du stage');
    }
  };

  const handleNoterProjet = async (projetId, note) => {
    if (note < 0 || note > 20) {
      alert('La note doit être comprise entre 0 et 20');
      return;
    }
    try {
      await api.put(`/projets/${projetId}/grade`, {
        note: parseFloat(note)
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Mettre à jour l'état local
      setProjets(projets.map(projet =>
        projet.id === projetId ? { ...projet, note: parseFloat(note) } : projet
      ));
    } catch (error) {
      console.error('Erreur lors de la notation du projet:', error);
      alert('Erreur lors de la notation du projet');
    }
  };

  const handleMarquerCommentLu = async (documentId) => {
    try {
      await api.put(`/documents/${documentId}/mark-as-read`, {}, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Mettre à jour l'état local
      setDocuments(documents.map(doc =>
        doc.id === documentId ? { ...doc, status: 'lu' } : doc
      ));
    } catch (error) {
      console.error('Erreur lors du marquage du document:', error);
      alert('Erreur lors du marquage du document');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    try {
      const response = await api.post('/messages/send', {
        receiverId: selectedContact.id,
        content: newMessage
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const newMsg = {
        id: response.data.id,
        text: newMessage,
        date: new Date().toISOString(),
        sender: 'teacher'
      };

      // Mettre à jour l'état local
      setContacts(contacts.map(contact =>
        contact.id === selectedContact.id
          ? { ...contact, messages: [...contact.messages, newMsg] }
          : contact
      ));

      setNewMessage('');
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      alert('Erreur lors de l\'envoi du message');
    }
  };

  const handleContactSelect = (contact) => {
    setSelectedContact(contact);
  };

  const filteredStages = stages.filter(stage => {
    const matchesSearch = stage.etudiant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stage.entreprise.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stage.sujet.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'tous' || stage.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const renderEmptyState = (message, icon) => (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <p>{message}</p>
    </div>
  );

  const renderContent = () => {
    if (loading) {
      return <div className="loading">Chargement<span className="loading-dots">...</span></div>;
    }

    if (error) {
      return <div className="error">{error}</div>;
    }

    switch (activeTab) {
      case 'accueil':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Tableau de bord</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            
            <div className="dashboard-stats">
              <div className="stat-card">
                <h3>Stages en attente</h3>
                <div className="stat-value">{stages.filter(s => s.status === 'en_attente').length}</div>
              </div>
              <div className="stat-card">
                <h3>Projets à noter</h3>
                <div className="stat-value">{projets.filter(p => p.note === null).length}</div>
              </div>
              <div className="stat-card">
                <h3>Documents non lus</h3>
                <div className="stat-value">{documents.filter(d => d.status === 'non_lu').length}</div>
              </div>
            </div>

            <div className="status-section">
              <div className="section-header">
                <h2>Stages en attente de validation</h2>
                <div className="filters">
                  <input
                    type="text"
                    placeholder="Rechercher un stage..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="status-filter"
                  >
                    <option value="tous">Tous les statuts</option>
                    <option value="en_attente">En attente</option>
                    <option value="valide">Validés</option>
                    <option value="refuse">Refusés</option>
                  </select>
                </div>
              </div>

              {filteredStages.length > 0 ? (
                <div className="stages-list">
                  {filteredStages.map(stage => (
                    <div key={stage.id} className={`stage-card ${stage.status}`}>
                      <div className="stage-header">
                        <h3>{stage.etudiant}</h3>
                        <span className="stage-date">Soumis le {stage.dateSubmission}</span>
                      </div>
                      <div className="stage-details">
                        <p><strong>Filière:</strong> {stage.filiere}</p>
                        <p><strong>Entreprise:</strong> {stage.entreprise}</p>
                        <p><strong>Sujet:</strong> {stage.sujet}</p>
                      </div>
                      {stage.status === 'en_attente' && (
                        <div className="stage-actions">
                          <button 
                            className="validate-btn"
                            onClick={() => handleValiderStage(stage.id)}
                          >
                            Valider
                          </button>
                          <button 
                            className="refuse-btn"
                            onClick={() => handleRefuserStage(stage.id)}
                          >
                            Refuser
                          </button>
                        </div>
                      )}
                      {stage.status === 'valide' && (
                        <div className="status-badge success">Validé</div>
                      )}
                      {stage.status === 'refuse' && (
                        <div className="status-badge error">Refusé</div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                renderEmptyState(
                  searchTerm 
                    ? "Aucun stage ne correspond à votre recherche" 
                    : "Aucun stage n'est en attente de validation",
                  "🔍"
                )
              )}
            </div>
          </div>
        );

      case 'notation':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Notation des projets</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            {projets.length > 0 ? (
              <div className="projets-list">
                {projets.map(projet => (
                  <div key={projet.id} className={`projet-card ${projet.note ? 'noted' : ''}`}>
                    <div className="projet-header">
                      <h3>{projet.etudiant}</h3>
                      <span className="projet-date">À rendre avant le {projet.dateLimit}</span>
                    </div>
                    <div className="projet-details">
                      <p><strong>Filière:</strong> {projet.filiere}</p>
                      <p><strong>Sujet:</strong> {projet.sujet}</p>
                    </div>
                    <div className="notation-section">
                      <label>Note:</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.5"
                        value={projet.note || ''}
                        onChange={(e) => handleNoterProjet(projet.id, e.target.value)}
                        className="note-input"
                      />
                      <span>/20</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              renderEmptyState("Aucun projet à noter pour le moment", "📝")
            )}
          </div>
        );

      case 'documents':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Documents et Rapports</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            {documents.length > 0 ? (
              <div className="documents-list">
                {documents.map(doc => (
                  <div key={doc.id} className={`document-item ${doc.status}`}>
                    <span className="document-icon">📄</span>
                    <div className="document-info">
                      <div className="document-header">
                        <h3>{doc.etudiant}</h3>
                        <span className="document-date">{doc.date}</span>
                      </div>
                      <p className="document-name">{doc.nom}</p>
                      <span className="document-size">{doc.taille}</span>
                    </div>
                    <div className="document-actions">
                      <button className="download-btn">Télécharger</button>
                      {doc.status === 'non_lu' && (
                        <button 
                          className="mark-read-btn"
                          onClick={() => handleMarquerCommentLu(doc.id)}
                        >
                          Marquer comme lu
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              renderEmptyState("Aucun document n'a été soumis", "📂")
            )}
          </div>
        );

      case 'messagerie':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Messagerie</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            <div className="messaging-section">
              <div className="contacts-list">
                <h3>Étudiants</h3>
                {contacts.map(contact => (
                  <div
                    key={contact.id}
                    className={`contact-item ${selectedContact?.id === contact.id ? 'active' : ''} ${contact.status}`}
                    onClick={() => handleContactSelect(contact)}
                  >
                    <span className="contact-avatar">{contact.avatar}</span>
                    <div className="contact-info">
                      <span className="contact-name">{contact.nom}</span>
                      <span className="contact-status">
                        {contact.status === 'en_ligne' ? 'En ligne' : 'Hors ligne'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="messages-area">
                {selectedContact ? (
                  <>
                    <div className="messages-header">
                      <h3>{selectedContact.nom}</h3>
                    </div>
                    <div className="messages-list">
                      {selectedContact.messages.map(message => (
                        <div
                          key={message.id}
                          className={`message ${message.sender === 'teacher' ? 'sent' : 'received'}`}
                        >
                          <p>{message.text}</p>
                          <span className="message-date">
                            {new Date(message.date).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                    <form className="message-form" onSubmit={handleSendMessage}>
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Écrivez votre message..."
                      />
                      <button type="submit">Envoyer</button>
                    </form>
                  </>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">💬</div>
                    <p>Sélectionnez un étudiant pour commencer une conversation</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Dashboard Enseignant</h2>
        </div>
        <div className="profile-section">
          <div className="profile-image-container">
            <div className="profile-image-wrapper">
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className="profile-image"
                />
              ) : (
                <div className="profile-image-placeholder">
                  👤
                </div>
              )}
            </div>
            <label htmlFor="profile-image-input" className="profile-image-upload">
              <span>Changer la photo</span>
              <input
                type="file"
                id="profile-image-input"
                accept="image/jpeg,image/png,image/jpg"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'accueil' ? 'active' : ''}`}
            onClick={() => setActiveTab('accueil')}
          >
            🏠 Accueil
          </button>
          <button 
            className={`nav-item ${activeTab === 'notation' ? 'active' : ''}`}
            onClick={() => setActiveTab('notation')}
          >
            📊 Notation
          </button>
          <button 
            className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            📄 Documents
          </button>
          <button 
            className={`nav-item ${activeTab === 'messagerie' ? 'active' : ''}`}
            onClick={() => setActiveTab('messagerie')}
          >
            💬 Messagerie
          </button>
        </nav>
      </div>
      <div className="main-content">
        {renderContent()}
      </div>
    </div>
  );
}

export default Dashboard; 