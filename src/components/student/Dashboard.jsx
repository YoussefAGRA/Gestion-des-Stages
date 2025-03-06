import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('accueil');
  const [profileImage, setProfileImage] = useState(null);
  const [stageData, setStageData] = useState({
    entreprise: '',
    dateDebut: '',
    dateFin: '',
    sujet: '',
    encadrant: '',
    contactNom: '',
    contactTel: '',
    contactEmail: ''
  });
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [grades, setGrades] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Simuler le chargement des données depuis la base de données
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Ici, vous ajouterez les appels à votre API
        // Exemple de simulation :
        const mockData = {
          stage: {
            entreprise: 'Entreprise XYZ',
            dateDebut: '2024-03-01',
            dateFin: '2024-04-30',
            sujet: 'Développement d\'une application web',
            encadrant: 'Dr. Smith',
            contactNom: 'John Doe',
            contactTel: '0612345678',
            contactEmail: 'john@xyz.com'
          },
          documents: [
            { id: 1, name: 'Attestation de stage.pdf', type: 'attestation', date: '2024-03-15' },
            { id: 2, name: 'Rapport de stage.pdf', type: 'rapport', date: '2024-04-01' }
          ],
          notifications: [
            { id: 1, message: 'Votre stage a été validé', date: '2024-03-20', read: false },
            { id: 2, message: 'Nouveau message de votre encadrant', date: '2024-03-19', read: true }
          ],
          grades: [
            { id: 1, subject: 'Rapport de stage', grade: 16, date: '2024-04-15' },
            { id: 2, subject: 'Présentation', grade: 17, date: '2024-04-20' }
          ]
        };

        setStageData(mockData.stage);
        setDocuments(mockData.documents);
        setNotifications(mockData.notifications);
        setGrades(mockData.grades);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error('Erreur:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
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
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxSize = 400;
          let width = img.width;
          let height = img.height;

          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const resizedImage = canvas.toDataURL('image/jpeg', 0.8);
          setProfileImage(resizedImage);
          // Ici, vous ajouterez l'appel à votre API pour sauvegarder l'image
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStageSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Ici, vous ajouterez l'appel à votre API pour sauvegarder les données du stage
      console.log('Données du stage:', stageData);
      alert('Stage ajouté avec succès!');
    } catch (err) {
      setError('Erreur lors de l\'ajout du stage');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (type, file) => {
    setLoading(true);
    try {
      // Ici, vous ajouterez l'appel à votre API pour téléverser le document
      console.log('Document à téléverser:', { type, file });
      alert('Document téléversé avec succès!');
    } catch (err) {
      setError('Erreur lors du téléversement du document');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    setLoading(true);
    try {
      // Ici, vous ajouterez l'appel à votre API pour envoyer le message
      const message = {
        id: Date.now(),
        text: newMessage,
        sender: 'user',
        date: new Date().toISOString()
      };
      setMessages([...messages, message]);
      setNewMessage('');
    } catch (err) {
      setError('Erreur lors de l\'envoi du message');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return <div className="loading">Chargement...</div>;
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
            <div className="status-section">
              <h2>Statut de l'encadrement</h2>
              <div className="status-card">
                <div className="status-indicator pending"></div>
                <p>En attente de validation</p>
              </div>
            </div>

            <div className="stage-summary">
              <h2>Résumé du stage</h2>
              <div className="summary-card">
                <p><strong>Entreprise :</strong> {stageData.entreprise || 'En attente de saisie'}</p>
                <p><strong>Période :</strong> {stageData.dateDebut ? `${stageData.dateDebut} - ${stageData.dateFin}` : 'Non définie'}</p>
                <p><strong>Sujet :</strong> {stageData.sujet || 'Non défini'}</p>
              </div>
            </div>

            <div className="recent-documents">
              <h2>Documents récents</h2>
              <div className="documents-list">
                {documents.length > 0 ? (
                  documents.map(doc => (
                    <div key={doc.id} className="document-item">
                      <span>📄</span>
                      <span>{doc.name}</span>
                      <span>{doc.date}</span>
                    </div>
                  ))
                ) : (
                  <p>Aucun document téléversé</p>
                )}
              </div>
            </div>
          </div>
        );

      case 'ajouter-stage':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Ajouter un stage</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            <form className="stage-form" onSubmit={handleStageSubmit}>
              <div className="form-group">
                <label>Nom de l'entreprise</label>
                <input 
                  type="text" 
                  required 
                  value={stageData.entreprise}
                  onChange={(e) => setStageData({...stageData, entreprise: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Date de début</label>
                <input 
                  type="date" 
                  required 
                  value={stageData.dateDebut}
                  onChange={(e) => setStageData({...stageData, dateDebut: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Date de fin</label>
                <input 
                  type="date" 
                  required 
                  value={stageData.dateFin}
                  onChange={(e) => setStageData({...stageData, dateFin: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Sujet du stage</label>
                <textarea 
                  required
                  value={stageData.sujet}
                  onChange={(e) => setStageData({...stageData, sujet: e.target.value})}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Encadrant</label>
                <select 
                  required
                  value={stageData.encadrant}
                  onChange={(e) => setStageData({...stageData, encadrant: e.target.value})}
                >
                  <option value="">Sélectionnez un encadrant</option>
                  <option value="Dr. Smith">Dr. Smith</option>
                  <option value="Dr. Johnson">Dr. Johnson</option>
                  <option value="Dr. Williams">Dr. Williams</option>
                </select>
              </div>
              <div className="form-group">
                <label>Contact entreprise</label>
                <input 
                  type="text" 
                  placeholder="Nom du contact" 
                  required
                  value={stageData.contactNom}
                  onChange={(e) => setStageData({...stageData, contactNom: e.target.value})}
                />
                <input 
                  type="tel" 
                  placeholder="Téléphone" 
                  required
                  value={stageData.contactTel}
                  onChange={(e) => setStageData({...stageData, contactTel: e.target.value})}
                />
                <input 
                  type="email" 
                  placeholder="Email" 
                  required
                  value={stageData.contactEmail}
                  onChange={(e) => setStageData({...stageData, contactEmail: e.target.value})}
                />
              </div>
              <button type="submit" className="submit-btn">Soumettre</button>
            </form>
          </div>
        );

      case 'documents':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Téléversement de documents</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            <div className="upload-section">
              <div className="upload-card">
                <h3>Attestation de stage</h3>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleDocumentUpload('attestation', e.target.files[0])}
                />
                <button className="upload-btn">Téléverser</button>
              </div>
              <div className="upload-card">
                <h3>Rapport de stage</h3>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleDocumentUpload('rapport', e.target.files[0])}
                />
                <button className="upload-btn">Téléverser</button>
              </div>
              <div className="upload-card">
                <h3>Présentation finale</h3>
                <input 
                  type="file" 
                  accept=".pdf,.ppt,.pptx"
                  onChange={(e) => handleDocumentUpload('presentation', e.target.files[0])}
                />
                <button className="upload-btn">Téléverser</button>
              </div>
              <div className="upload-card">
                <h3>Fiche de notation</h3>
                <input 
                  type="file" 
                  accept=".pdf"
                  onChange={(e) => handleDocumentUpload('notation', e.target.files[0])}
                />
                <button className="upload-btn">Téléverser</button>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Notifications</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            <div className="notifications-list">
              {notifications.length > 0 ? (
                notifications.map(notification => (
                  <div key={notification.id} className={`notification-item ${notification.read ? 'read' : 'unread'}`}>
                    <div className="notification-icon">📢</div>
                    <div className="notification-content">
                      <p>{notification.message}</p>
                      <span className="notification-date">{notification.date}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="notification-item">
                  <div className="notification-icon">📢</div>
                  <div className="notification-content">
                    <p>Aucune notification</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'notes':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Notes</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            <div className="grades-section">
              {grades.length > 0 ? (
                grades.map(grade => (
                  <div key={grade.id} className="grade-item">
                    <h3>{grade.subject}</h3>
                    <div className="grade-value">{grade.grade}/20</div>
                    <div className="grade-date">{grade.date}</div>
                  </div>
                ))
              ) : (
                <p>Aucune note disponible</p>
              )}
            </div>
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
                <h3>Contacts</h3>
                <div 
                  className={`contact-item ${selectedContact === 'encadrant' ? 'active' : ''}`}
                  onClick={() => setSelectedContact('encadrant')}
                >
                  <span>👨‍🏫</span>
                  <span>Encadrant</span>
                </div>
                <div 
                  className={`contact-item ${selectedContact === 'admin' ? 'active' : ''}`}
                  onClick={() => setSelectedContact('admin')}
                >
                  <span>👨‍💼</span>
                  <span>Administration</span>
                </div>
              </div>
              <div className="messages-area">
                {selectedContact ? (
                  <>
                    <div className="messages-list">
                      {messages.map(message => (
                        <div 
                          key={message.id} 
                          className={`message ${message.sender === 'user' ? 'sent' : 'received'}`}
                        >
                          <p>{message.text}</p>
                          <span className="message-date">{message.date}</span>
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
                  <p>Sélectionnez un contact pour commencer une conversation</p>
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
          <h2>Dashboard Étudiant</h2>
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
            className={`nav-item ${activeTab === 'ajouter-stage' ? 'active' : ''}`}
            onClick={() => setActiveTab('ajouter-stage')}
          >
            ➕ Ajouter un stage
          </button>
          <button 
            className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            📄 Documents
          </button>
          <button 
            className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            🔔 Notifications
          </button>
          <button 
            className={`nav-item ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            📊 Notes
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