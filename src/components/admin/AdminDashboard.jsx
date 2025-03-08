import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './AdminDashboard.css';

// First, let's create a separate EditModal component outside the main AdminDashboard component
const EditModal = ({ 
  showEditModal, 
  setShowEditModal, 
  currentItem, 
  editFormData, 
  setEditFormData, 
  activeTab, 
  onSave 
}) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onSave(e);
  };

  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
      <div className="modal-content" onClick={handleModalClick}>
        <h3>{currentItem?.id ? 'Modifier' : 'Ajouter'} {activeTab === 'affectations' ? 'une affectation' : 'un stage'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>👤 Étudiant:</label>
            <input
              type="text"
              name="etudiant"
              value={editFormData.etudiant || ''}
              onChange={handleChange}
              required
            />
          </div>
          {activeTab === 'affectations' ? (
            <div className="form-group">
              <label>👨‍🏫 Encadrant:</label>
              <input
                type="text"
                name="encadrant"
                value={editFormData.encadrant || ''}
                onChange={handleChange}
                required
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>📊 Status:</label>
                <select
                  name="status"
                  value={editFormData.status || ''}
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionner un status</option>
                  <option value="En cours">En cours</option>
                  <option value="Terminé">Terminé</option>
                </select>
              </div>
              <div className="form-group">
                <label>📝 Note:</label>
                <input
                  type="text"
                  name="note"
                  value={editFormData.note || ''}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}
          <div className="form-group">
            <label>🏢 Entreprise:</label>
            <input
              type="text"
              name="entreprise"
              value={editFormData.entreprise || ''}
              onChange={handleChange}
              required
            />
          </div>
          <div className="modal-buttons">
            <button type="submit" className="save-btn">💾 Enregistrer</button>
            <button 
              type="button" 
              className="cancel-btn" 
              onClick={(e) => {
                e.stopPropagation();
                setShowEditModal(false);
              }}
            >
              ❌ Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Modify the ChatMessage component to be simpler:
const ChatMessage = ({ message }) => (
  <div className={`message ${message.sender === 'admin' ? 'sent' : 'received'}`}>
    {message.sender === 'student' && (
      <div className="message-sender">{message.studentName}</div>
    )}
    <p>{message.text}</p>
    <span className="message-date">
      {new Date(message.date).toLocaleTimeString()}
    </span>
  </div>
);

function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('accueil');
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // États pour les données
  const [stages, setStages] = useState([
    { id: 1, etudiant: 'Jean Dupont', entreprise: 'Enterprise A', status: 'En cours', note: '15/20' },
    { id: 2, etudiant: 'Marie Martin', entreprise: 'Enterprise B', status: 'Terminé', note: '18/20' },
  ]);

  const [affectations, setAffectations] = useState([
    { id: 1, etudiant: 'Jean Dupont', encadrant: 'Dr. Smith', entreprise: 'Enterprise A' },
    { id: 2, etudiant: 'Marie Martin', encadrant: 'Dr. Jones', entreprise: 'Enterprise B' },
  ]);

  // États pour les modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [editFormData, setEditFormData] = useState({
    etudiant: '',
    encadrant: '',
    entreprise: '',
    status: '',
    note: ''
  });

  // Update the messages state to include contacts
  const [contacts, setContacts] = useState([
    {
      id: 1,
      nom: 'Jean Dupont',
      status: 'en_ligne',
      avatar: '👨‍🎓',
      messages: [
        {
          id: 1,
          text: 'Bonjour, j\'ai une question concernant mon stage.',
          date: '2024-03-20T10:30:00',
          sender: 'student'
        },
        {
          id: 2,
          text: 'Bien sûr, je peux vous aider. Quelle est votre question ?',
          date: '2024-03-20T10:35:00',
          sender: 'admin'
        }
      ]
    },
    {
      id: 2,
      nom: 'Marie Martin',
      status: 'hors_ligne',
      avatar: '👩‍🎓',
      messages: [
        {
          id: 1,
          text: 'J\'ai soumis mon rapport final.',
          date: '2024-03-19T15:20:00',
          sender: 'student'
        }
      ]
    }
  ]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newMessage, setNewMessage] = useState('');

  // Check if we're on the admin route
  useEffect(() => {
    if (!location.pathname.includes('/admin')) {
      navigate('/admin/dashboard');
    }
  }, [location, navigate]);

  // Simuler le chargement des données
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Simuler un délai de chargement
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Ici, vous pouvez ajouter la logique pour charger les données depuis votre backend
        setLoading(false);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    // Navigate to home instead of student dashboard
    navigate('/');
  };

  const handleImageChange = (e) => {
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

      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Gestion des affectations
  const handleDeleteAffectation = (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette affectation ?')) {
      setAffectations(prev => prev.filter(aff => aff.id !== id));
    }
  };

  const handleEditAffectation = (affectation) => {
    setCurrentItem(affectation);
    setEditFormData({
      id: affectation.id,
      etudiant: affectation.etudiant,
      encadrant: affectation.encadrant,
      entreprise: affectation.entreprise
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      if (activeTab === 'affectations') {
        if (currentItem?.id) {
          setAffectations(prev => prev.map(aff => 
            aff.id === currentItem.id ? { ...aff, ...editFormData } : aff
          ));
        } else {
          setAffectations(prev => [...prev, { ...editFormData, id: Date.now() }]);
        }
      } else {
        setStages(prev => prev.map(stage => 
          stage.id === currentItem.id ? { ...stage, ...editFormData } : stage
        ));
      }
      setShowEditModal(false);
      setEditFormData({
        etudiant: '',
        encadrant: '',
        entreprise: '',
        status: '',
        note: ''
      });
    } catch (error) {
      console.error('Error saving:', error);
    }
  };

  const handleAddAffectation = () => {
    setCurrentItem(null);
    setEditFormData({
      etudiant: '',
      encadrant: '',
      entreprise: ''
    });
    setShowEditModal(true);
  };

  // Gestion des stages
  const handleEditStage = (stage) => {
    setCurrentItem(stage);
    setEditFormData({
      id: stage.id,
      etudiant: stage.etudiant,
      entreprise: stage.entreprise,
      status: stage.status,
      note: stage.note
    });
    setShowEditModal(true);
  };

  const handleViewStage = (stage) => {
    setCurrentItem(stage);
    setShowViewModal(true);
  };

  // Update the handleSendMessage function
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    const newMsg = {
      id: Date.now(),
      text: newMessage,
      date: new Date().toISOString(),
      sender: 'admin'
    };

    setContacts(contacts.map(contact =>
      contact.id === selectedContact.id
        ? { ...contact, messages: [...contact.messages, newMsg] }
        : contact
    ));

    setNewMessage('');
  };

  const handleContactSelect = (contact) => {
    setSelectedContact(contact);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error">
          <p>{error}</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'accueil':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Tableau de bord administrateur</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Déconnexion
              </button>
            </div>
            <div className="status-section">
              <h2>Aperçu des stages</h2>
              <div className="status-card">
                <div className="status-item">
                  <span className="status-icon">📊</span>
                  <div className="status-info">
                    <h3>Stages en cours</h3>
                    <p>{stages.filter(s => s.status === 'En cours').length}</p>
                  </div>
                </div>
                <div className="status-item">
                  <span className="status-icon">✅</span>
                  <div className="status-info">
                    <h3>Stages terminés</h3>
                    <p>{stages.filter(s => s.status === 'Terminé').length}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'affectations':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Gestion des affectations</h2>
              <button className="add-btn" onClick={handleAddAffectation}>
                ➕ Nouvelle Affectation
              </button>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Encadrant</th>
                    <th>Entreprise</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {affectations.map(affectation => (
                    <tr key={affectation.id}>
                      <td>{affectation.etudiant}</td>
                      <td>{affectation.encadrant}</td>
                      <td>{affectation.entreprise}</td>
                      <td>
                        <button className="edit-btn" onClick={() => handleEditAffectation(affectation)}>
                          ✏️ Modifier
                        </button>
                        <button className="delete-btn" onClick={() => handleDeleteAffectation(affectation.id)}>
                          🗑️ Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'stages':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Suivi des stages</h2>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Entreprise</th>
                    <th>Status</th>
                    <th>Note</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stages.map(stage => (
                    <tr key={stage.id}>
                      <td>{stage.etudiant}</td>
                      <td>{stage.entreprise}</td>
                      <td data-status={stage.status}>
                        {stage.status === 'En cours' ? '🔄' : '✅'} {stage.status}
                      </td>
                      <td data-type="note">📝 {stage.note}</td>
                      <td>
                        <button className="edit-btn" onClick={() => handleEditStage(stage)}>
                          ✏️ Modifier
                        </button>
                        <button className="view-btn" onClick={() => handleViewStage(stage)}>
                          👁️ Détails
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'messages':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Messages</h2>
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
                          className={`message ${message.sender === 'admin' ? 'sent' : 'received'}`}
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

  // Composants Modal
  const ViewModal = () => (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Détails du Stage</h3>
        <div className="stage-details">
          <p>
            <strong>👤 Étudiant:</strong>
            <span>{currentItem?.etudiant}</span>
          </p>
          <p>
            <strong>🏢 Entreprise:</strong>
            <span>{currentItem?.entreprise}</span>
          </p>
          <p data-status={currentItem?.status}>
            <strong>📊 Status:</strong>
            <span>{currentItem?.status === 'En cours' ? '🔄' : '✅'} {currentItem?.status}</span>
          </p>
          <p data-type="note">
            <strong>📝 Note:</strong>
            <span>{currentItem?.note}</span>
          </p>
        </div>
        <div className="modal-buttons">
          <button className="edit-btn" onClick={() => {
            setShowViewModal(false);
            handleEditStage(currentItem);
          }}>
            ✏️ Modifier
          </button>
          <button className="cancel-btn" onClick={() => setShowViewModal(false)}>
            ❌ Fermer
          </button>
        </div>
      </div>
    </div>
  );

  // Update the sidebar navigation to prevent default behavior
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="admin-dashboard" onClick={(e) => e.stopPropagation()}>
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Dashboard Admin</h2>
        </div>
        <div className="profile-section">
          <div className="profile-image-container">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="profile-image" />
            ) : (
              <div className="profile-image-placeholder">
                👤
              </div>
            )}
            <label htmlFor="profile-image-input" className="profile-image-upload">
              <span>📸 Changer la photo</span>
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
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('accueil');
            }}
          >
            🏠 Accueil
          </button>
          <button 
            className={`nav-item ${activeTab === 'affectations' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('affectations');
            }}
          >
            📋 Gestion des affectations
          </button>
          <button 
            className={`nav-item ${activeTab === 'stages' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('stages');
            }}
          >
            📊 Suivi des stages
          </button>
          <button 
            className={`nav-item ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('messages');
            }}
          >
            💬 Messages
          </button>
        </nav>
      </div>
      <div className="main-content">
        {renderContent()}
        {showEditModal && (
          <EditModal
            showEditModal={showEditModal}
            setShowEditModal={setShowEditModal}
            currentItem={currentItem}
            editFormData={editFormData}
            setEditFormData={setEditFormData}
            activeTab={activeTab}
            onSave={handleSaveEdit}
          />
        )}
        {showViewModal && (
          <div className="modal-overlay" onClick={(e) => {
            e.stopPropagation();
            setShowViewModal(false);
          }}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <ViewModal />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard; 