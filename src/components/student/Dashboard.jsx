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
  const [stageSubmitted, setStageSubmitted] = useState(false);
  const [stageStatus, setStageStatus] = useState('non_soumis'); // 'non_soumis', 'en_attente', 'valide', 'rejete'
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Simuler le chargement des données depuis la base de données
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Simuler un délai de chargement
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Vérifier si l'état du stage doit être réinitialisé (pas de stage soumis)
        // En situation réelle, cette vérification serait faite côté serveur
        const hasStage = localStorage.getItem('stageSubmitted') === 'true';
        setStageSubmitted(hasStage);
        
        if (hasStage) {
          // Récupérer les données du stage depuis le stockage local
          const savedStageData = JSON.parse(localStorage.getItem('stageData') || '{}');
          const savedStatus = localStorage.getItem('stageStatus') || 'en_attente';
          
          setStageData(savedStageData);
          setStageStatus(savedStatus);
          
          // Charger d'autres données en fonction du statut du stage
          if (savedStatus === 'valide') {
            // Si le stage est validé, on charge des documents et des notes
            setDocuments([
              { id: 1, name: 'Attestation de stage.pdf', type: 'attestation', date: '2024-03-15' },
              { id: 2, name: 'Rapport de stage.pdf', type: 'rapport', date: '2024-04-01' }
            ]);
            
            setGrades([
              { id: 1, subject: 'Rapport de stage', grade: 16, date: '2024-04-15' },
              { id: 2, subject: 'Présentation', grade: 17, date: '2024-04-20' }
            ]);
            
            setNotifications([
              { id: 1, message: 'Votre stage a été validé', date: '2024-03-20', read: false },
              { id: 2, message: 'Nouveau message de votre encadrant', date: '2024-03-19', read: true }
            ]);
          } else if (savedStatus === 'en_attente') {
            // Si le stage est en attente, on affiche seulement des notifications
            setNotifications([
              { id: 1, message: 'Votre demande de stage est en cours d\'examen', date: '2024-03-18', read: false }
            ]);
          } else if (savedStatus === 'rejete') {
            // Si le stage est rejeté, on affiche une notification de rejet
            setNotifications([
              { id: 1, message: 'Votre demande de stage a été rejetée. Veuillez la modifier et la soumettre à nouveau.', date: '2024-03-20', read: false }
            ]);
          }
        } else {
          // Réinitialiser les données si aucun stage n'est soumis
          setStageData({
            entreprise: '',
            dateDebut: '',
            dateFin: '',
            sujet: '',
            encadrant: '',
            contactNom: '',
            contactTel: '',
            contactEmail: ''
          });
          setDocuments([]);
          setGrades([]);
          setNotifications([]);
          setStageStatus('non_soumis');
        }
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
          // Enregistrer l'image dans le localStorage (simulation)
          localStorage.setItem('profileImage', resizedImage);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStageSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simuler un délai d'envoi
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Sauvegarder les données du stage dans le localStorage (simulation)
      localStorage.setItem('stageData', JSON.stringify(stageData));
      localStorage.setItem('stageSubmitted', 'true');
      localStorage.setItem('stageStatus', 'en_attente');
      
      setStageSubmitted(true);
      setStageStatus('en_attente');
      
      // Ajouter une notification
      const newNotification = {
        id: Date.now(),
        message: 'Votre demande de stage a été soumise avec succès et est en cours d\'examen.',
        date: new Date().toISOString().split('T')[0],
        read: false
      };
      
      setNotifications([newNotification]);
      
      // Rediriger vers l'accueil
      setActiveTab('accueil');
      
      alert('Stage soumis avec succès! Votre demande est en cours d\'examen.');
    } catch (err) {
      setError('Erreur lors de l\'ajout du stage');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (type, file) => {
    if (!file) return;
    
    setLoading(true);
    try {
      // Simuler un délai d'envoi
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Créer un nouveau document
      const newDocument = {
        id: Date.now(),
        name: file.name,
        type,
        date: new Date().toISOString().split('T')[0]
      };
      
      // Ajouter le document à la liste
      setDocuments(prev => [...prev, newDocument]);
      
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
      // Simuler un délai d'envoi
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const message = {
        id: Date.now(),
        text: newMessage,
        sender: 'user',
        date: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // Simuler une réponse après un court délai
      setTimeout(() => {
        const response = {
          id: Date.now() + 1,
          text: `Merci pour votre message. Je vous répondrai dans les plus brefs délais.`,
          sender: 'other',
          date: new Date().toISOString()
        };
        
        setMessages(prev => [...prev, response]);
      }, 2000);
    } catch (err) {
      setError('Erreur lors de l\'envoi du message');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour annuler/supprimer un stage
  const handleCancelStage = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir annuler votre demande de stage ?')) {
      setLoading(true);
      try {
        // Simuler un délai
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Réinitialiser les données
        localStorage.removeItem('stageData');
        localStorage.removeItem('stageSubmitted');
        localStorage.removeItem('stageStatus');
        
        setStageData({
          entreprise: '',
          dateDebut: '',
          dateFin: '',
          sujet: '',
          encadrant: '',
          contactNom: '',
          contactTel: '',
          contactEmail: ''
        });
        
        setStageSubmitted(false);
        setStageStatus('non_soumis');
        setDocuments([]);
        setGrades([]);
        setNotifications([]);
        
        alert('Votre demande de stage a été annulée.');
      } catch (err) {
        setError('Erreur lors de l\'annulation du stage');
        console.error('Erreur:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const renderContent = () => {
    if (loading) {
      return <div className="loading">Chargement...<div className="spinner"></div></div>;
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
            
            {!stageSubmitted ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h3>Aucun stage soumis</h3>
                <p>Vous n'avez pas encore soumis de demande de stage. Utilisez l'onglet "Ajouter un stage" pour soumettre votre demande.</p>
                <button 
                  className="action-btn" 
                  onClick={() => setActiveTab('ajouter-stage')}
                >
                  Ajouter un stage maintenant
                </button>
              </div>
            ) : (
              <>
                <div className="status-section">
                  <h2>Statut de l'encadrement</h2>
                  <div className="status-card">
                    {stageStatus === 'en_attente' && (
                      <>
                        <div className="status-indicator pending"></div>
                        <p>En attente de validation</p>
                      </>
                    )}
                    {stageStatus === 'valide' && (
                      <>
                        <div className="status-indicator approved"></div>
                        <p>Stage validé</p>
                      </>
                    )}
                    {stageStatus === 'rejete' && (
                      <>
                        <div className="status-indicator rejected"></div>
                        <p>Stage rejeté - Veuillez modifier votre demande</p>
                      </>
                    )}
                  </div>
                  
                  <div className="actions-row">
                    {stageStatus === 'en_attente' && (
                      <button className="cancel-btn" onClick={handleCancelStage}>
                        Annuler la demande
                      </button>
                    )}
                    {stageStatus === 'rejete' && (
                      <button 
                        className="edit-btn" 
                        onClick={() => setActiveTab('ajouter-stage')}
                      >
                        Modifier la demande
                      </button>
                    )}
                  </div>
                </div>

                <div className="stage-summary">
                  <h2>Résumé du stage</h2>
                  <div className="summary-card">
                    <p><strong>Entreprise :</strong> {stageData.entreprise}</p>
                    <p><strong>Période :</strong> {stageData.dateDebut} - {stageData.dateFin}</p>
                    <p><strong>Sujet :</strong> {stageData.sujet}</p>
                    <p><strong>Encadrant :</strong> {stageData.encadrant}</p>
                  </div>
                </div>

                {documents.length > 0 && (
                  <div className="recent-documents">
                    <h2>Documents récents</h2>
                    <div className="documents-list">
                      {documents.map(doc => (
                        <div key={doc.id} className="document-item">
                          <span>📄</span>
                          <span>{doc.name}</span>
                          <span>{doc.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        );

      case 'ajouter-stage':
        // Si un stage est déjà soumis et en attente ou validé, on affiche un message
        if (stageSubmitted && (stageStatus === 'en_attente' || stageStatus === 'valide')) {
          return (
            <div className="dashboard-content">
              <div className="dashboard-header">
                <h2>Ajouter un stage</h2>
                <button className="logout-btn" onClick={handleLogout}>
                  🚪 Retour
                </button>
              </div>
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <h3>Vous avez déjà soumis un stage</h3>
                <p>
                  {stageStatus === 'en_attente' 
                    ? "Votre demande de stage est en cours d'examen. Vous ne pouvez pas soumettre de nouvelle demande tant que celle-ci n'a pas été traitée."
                    : "Votre stage a été validé. Vous ne pouvez pas soumettre de nouvelle demande."
                  }
                </p>
                <button 
                  className="action-btn" 
                  onClick={() => setActiveTab('accueil')}
                >
                  Retour au tableau de bord
                </button>
              </div>
            </div>
          );
        }
        
        // Si le stage est rejeté ou non soumis, on affiche le formulaire
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>{stageStatus === 'rejete' ? 'Modifier votre demande de stage' : 'Ajouter un stage'}</h2>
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
              <button type="submit" className="submit-btn">
                {stageStatus === 'rejete' ? 'Soumettre à nouveau' : 'Soumettre'}
              </button>
            </form>
          </div>
        );

      case 'documents':
        // Si aucun stage n'est soumis, on affiche un message
        if (!stageSubmitted) {
          return (
            <div className="dashboard-content">
              <div className="dashboard-header">
                <h2>Téléversement de documents</h2>
                <button className="logout-btn" onClick={handleLogout}>
                  🚪 Retour
                </button>
              </div>
              <div className="empty-state">
                <div className="empty-icon">📑</div>
                <h3>Aucun stage soumis</h3>
                <p>Vous devez d'abord soumettre une demande de stage avant de pouvoir téléverser des documents.</p>
                <button 
                  className="action-btn" 
                  onClick={() => setActiveTab('ajouter-stage')}
                >
                  Ajouter un stage maintenant
                </button>
              </div>
            </div>
          );
        }
        
        // Si le stage n'est pas validé, on affiche un message
        if (stageStatus !== 'valide') {
          return (
            <div className="dashboard-content">
              <div className="dashboard-header">
                <h2>Téléversement de documents</h2>
                <button className="logout-btn" onClick={handleLogout}>
                  🚪 Retour
                </button>
              </div>
              <div className="empty-state">
                <div className="empty-icon">⏳</div>
                <h3>Stage en attente</h3>
                <p>Vous ne pouvez pas téléverser de documents tant que votre stage n'est pas validé.</p>
                <button 
                  className="action-btn" 
                  onClick={() => setActiveTab('accueil')}
                >
                  Retour au tableau de bord
                </button>
              </div>
            </div>
          );
        }
        
        // Si le stage est validé, on affiche la section de téléversement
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
                <button 
                  className="upload-btn"
                  onClick={() => document.querySelector('.upload-card:nth-child(1) input[type="file"]').click()}
                >
                  Sélectionner un fichier
                </button>
              </div>
              <div className="upload-card">
                <h3>Rapport de stage</h3>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleDocumentUpload('rapport', e.target.files[0])}
                  style={{ display: 'none' }}
                />
                <button 
                  className="upload-btn"
                  onClick={() => document.querySelector('.upload-card:nth-child(2) input[type="file"]').click()}
                >
                  Sélectionner un fichier
                </button>
              </div>
              <div className="upload-card">
                <h3>Présentation finale</h3>
                <input 
                  type="file" 
                  accept=".pdf,.ppt,.pptx"
                  onChange={(e) => handleDocumentUpload('presentation', e.target.files[0])}
                  style={{ display: 'none' }}
                />
                <button 
                  className="upload-btn"
                  onClick={() => document.querySelector('.upload-card:nth-child(3) input[type="file"]').click()}
                >
                  Sélectionner un fichier
                </button>
              </div>
              <div className="upload-card">
                <h3>Fiche de notation</h3>
                <input 
                  type="file" 
                  accept=".pdf"
                  onChange={(e) => handleDocumentUpload('notation', e.target.files[0])}
                  style={{ display: 'none' }}
                />
                <button 
                  className="upload-btn"
                  onClick={() => document.querySelector('.upload-card:nth-child(4) input[type="file"]').click()}
                >
                  Sélectionner un fichier
                </button>
              </div>
            </div>
            
            {documents.length > 0 && (
              <div className="uploaded-documents">
                <h3>Documents téléversés</h3>
                <div className="documents-list">
                  {documents.map(doc => (
                    <div key={doc.id} className="document-item">
                      <span>📄</span>
                      <span>{doc.name}</span>
                      <span>{doc.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
                <div className="empty-state">
                  <div className="empty-icon">🔔</div>
                  <h3>Aucune notification</h3>
                  <p>Vous n'avez pas de notifications pour le moment.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'notes':
        if (!stageSubmitted || stageStatus !== 'valide') {
          return (
            <div className="dashboard-content">
              <div className="dashboard-header">
                <h2>Notes</h2>
                <button className="logout-btn" onClick={handleLogout}>
                  🚪 Retour
                </button>
              </div>
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <h3>Aucune note disponible</h3>
                <p>{!stageSubmitted 
                  ? "Vous devez d'abord soumettre une demande de stage avant de pouvoir consulter vos notes."
                  : "Votre stage doit être validé avant que les notes ne soient disponibles."
                }</p>
                {!stageSubmitted && (
                  <button 
                    className="action-btn" 
                    onClick={() => setActiveTab('ajouter-stage')}
                  >
                    Ajouter un stage maintenant
                  </button>
                )}
              </div>
            </div>
          );
        }
        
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
                <div className="empty-state">
                  <div className="empty-icon">📊</div>
                  <h3>Aucune note disponible</h3>
                  <p>Les notes seront disponibles ici lorsque votre encadrant les aura saisies.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'messagerie':
        if (!stageSubmitted) {
          return (
            <div className="dashboard-content">
              <div className="dashboard-header">
                <h2>Messagerie</h2>
                <button className="logout-btn" onClick={handleLogout}>
                  🚪 Retour
                </button>
              </div>
              <div className="empty-state">
                <div className="empty-icon">💬</div>
                <h3>Messagerie non disponible</h3>
                <p>Vous devez d'abord soumettre une demande de stage avant de pouvoir utiliser la messagerie.</p>
                <button 
                  className="action-btn" 
                  onClick={() => setActiveTab('ajouter-stage')}
                >
                  Ajouter un stage maintenant
                </button>
              </div>
            </div>
          );
        }
        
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
                  <span>{stageData.encadrant || 'Encadrant'}</span>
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
                      {messages.length > 0 ? (
                        messages.map(message => (
                          <div 
                            key={message.id} 
                            className={`message ${message.sender === 'user' ? 'sent' : 'received'}`}
                          >
                            <p>{message.text}</p>
                            <span className="message-date">{new Date(message.date).toLocaleString()}</span>
                          </div>
                        ))
                      ) : (
                        <p className="no-messages">Aucun message. Commencez la conversation!</p>
                      )}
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

      case 'parametres':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Paramètres</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Retour
              </button>
            </div>
            
            <div className="settings-section">
              <h3>Photo de profil</h3>
              <div className="profile-image-section">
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

            <form className="settings-form">
              <h3>Informations personnelles</h3>
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData?.firstName || ''}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData?.lastName || ''}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData?.email || ''}
                  disabled={true}
                />
              </div>

              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData?.phone || ''}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Mise à jour...' : 'Mettre à jour le profil'}
              </button>
            </form>

            <form className="settings-form">
              <h3>Modifier le mot de passe</h3>
              <div className="form-group">
                <label>Mot de passe actuel</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={formData?.currentPassword || ''}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Nouveau mot de passe</label>
                <input
                  type="password"
                  name="newPassword"
                  value={formData?.newPassword || ''}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Confirmer le nouveau mot de passe</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData?.confirmPassword || ''}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Mise à jour...' : 'Modifier le mot de passe'}
              </button>
            </form>
          </div>
        );

      default:
        return null;
    }
  };

  // Fonction pour simuler la validation du stage (pour la démonstration)
  useEffect(() => {
    // Récupérer le profile image s'il existe dans localStorage
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) {
      setProfileImage(savedImage);
    }
    
    // Ajouter des boutons de simulation dans la console pour tester les différents états
    if (process.env.NODE_ENV === 'development') {
      console.log('%c👨‍💻 Mode développement: Vous pouvez simuler différentes actions:', 'color: #4CAF50; font-weight: bold;');
      console.log('%c- Pour valider un stage:', 'color: #2196F3', '() => { localStorage.setItem("stageStatus", "valide"); window.location.reload(); }');
      console.log('%c- Pour rejeter un stage:', 'color: #F44336', '() => { localStorage.setItem("stageStatus", "rejete"); window.location.reload(); }');
      console.log('%c- Pour réinitialiser:', 'color: #FF9800', '() => { localStorage.removeItem("stageSubmitted"); localStorage.removeItem("stageData"); localStorage.removeItem("stageStatus"); window.location.reload(); }');
    }
  }, []);

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="profile-section" onClick={() => setActiveTab('parametres')}>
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
          </div>
          <h2>Dashboard Étudiant</h2>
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
          <button 
            className={`nav-item ${activeTab === 'parametres' ? 'active' : ''}`}
            onClick={() => setActiveTab('parametres')}
          >
            ⚙️ Paramètres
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