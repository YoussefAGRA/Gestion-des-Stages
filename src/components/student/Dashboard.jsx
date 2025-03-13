import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import './ProfileImage.css';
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

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 || error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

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

  // Extraire fetchData en dehors du useEffect
  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      // Fetch user profile
      const profileResponse = await api.get('/users/profile');
      
      if (profileResponse.data.status === 'success') {
        setFormData({
          firstName: profileResponse.data.data.firstName,
          lastName: profileResponse.data.data.lastName,
          email: profileResponse.data.data.email,
          phone: profileResponse.data.data.phone || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        if (profileResponse.data.data.profile_image) {
          setProfileImage(`${BACKEND_URL}${profileResponse.data.data.profile_image}`);
        }
      }

      try {
        // Fetch internship status
        const internshipResponse = await api.get('/internships/status');
        console.log('Internship response:', internshipResponse.data); // Log pour le débogage
        
        if (internshipResponse.data.status === 'success' && internshipResponse.data.data) {
          const internshipData = internshipResponse.data.data;
          
          // Stage valide trouvé
          setStageSubmitted(true);
          setStageData({
            id: internshipData.id,
            entreprise: internshipData.company_name || '',
            dateDebut: internshipData.start_date || '',
            dateFin: internshipData.end_date || '',
            sujet: internshipData.description || '',
            encadrant: internshipData.supervisor_name || '',
            contactNom: internshipData.contact_name || '',
            contactTel: internshipData.contact_phone || '',
            contactEmail: internshipData.contact_email || ''
          });
          
          setStageStatus(internshipData.status === 'pending' ? 'en_attente' : 
                        internshipData.status === 'approved' ? 'valide' : 
                        internshipData.status === 'rejected' ? 'rejete' : 'non_soumis');

          // Fetch documents if internship exists
          if (internshipData.id) {
            try {
              const documentsResponse = await api.get('/internships/documents');
              
              if (documentsResponse.data.status === 'success') {
                setDocuments(documentsResponse.data.data.map(doc => ({
                  id: doc.id,
                  name: doc.name,
                  type: doc.type,
                  date: new Date(doc.created_at).toISOString().split('T')[0]
                })));
              }
            } catch (docError) {
              console.error('Error fetching documents:', docError);
            }

            // Fetch grades if internship is approved
            if (internshipData.status === 'approved') {
              try {
                const gradesResponse = await api.get(`/internships/${internshipData.id}/grades`);
                
                if (gradesResponse.data.status === 'success') {
                  setGrades(gradesResponse.data.data);
                }
              } catch (gradeError) {
                console.error('Error fetching grades:', gradeError);
              }
            }
          }
        } else {
          // Aucun stage trouvé - réinitialiser tous les états
          console.log('No internship found - resetting states');
          setStageSubmitted(false);
          setStageData({
            id: null,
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
          setStageStatus('non_soumis');
          
          // Nettoyer le localStorage
          localStorage.removeItem('stageSubmitted');
          localStorage.removeItem('stageStatus');
          localStorage.removeItem('stageData');
          localStorage.removeItem('internshipId');
          localStorage.removeItem('stage');
        }
      } catch (internshipError) {
        console.error('Error fetching internship:', internshipError);
        // En cas d'erreur, on réinitialise tout
        setStageSubmitted(false);
        setStageData({
          id: null,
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
        setStageStatus('non_soumis');
        
        // Nettoyer le localStorage
        localStorage.removeItem('stageSubmitted');
        localStorage.removeItem('stageStatus');
        localStorage.removeItem('stageData');
        localStorage.removeItem('internshipId');
        localStorage.removeItem('stage');
      }

      // Fetch notifications
      try {
        const notificationsResponse = await api.get('/notifications');
        
        if (notificationsResponse.data.status === 'success') {
          setNotifications(notificationsResponse.data.data);
        }
      } catch (notifError) {
        console.error('Error fetching notifications:', notifError);
      }

    } catch (err) {
      if (err.response?.status === 403 || err.message === 'No authentication token found') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else {
        setError('Erreur lors du chargement des données: ' + (err.response?.data?.message || err.message));
        console.error('Erreur:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    navigate('/');
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5000000) {
      alert('L\'image est trop grande. Taille maximum: 5MB');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      alert('Format d\'image invalide. Utilisez JPG ou PNG');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('profile_image', file);

      const response = await fetch('http://localhost:5001/api/users/profile-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error uploading profile image');
      }

      setProfileImage(`${BACKEND_URL}${data.data.image_url}`);
    } catch (err) {
      setError(err.message || 'Erreur lors du téléversement de l\'image');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStageSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/internships/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_name: stageData.entreprise,
          supervisor_name: stageData.encadrant,
          start_date: stageData.dateDebut,
          end_date: stageData.dateFin,
          description: stageData.sujet
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error submitting internship');
      }
      
      setStageSubmitted(true);
      setStageStatus('en_attente');
      
      // Add notification
      const newNotification = {
        id: Date.now(),
        message: 'Votre demande de stage a été soumise avec succès et est en cours d\'examen.',
        date: new Date().toISOString().split('T')[0],
        read: false
      };
      
      setNotifications([newNotification]);
      
      // Redirect to home
      setActiveTab('accueil');
      
      alert('Stage soumis avec succès! Votre demande est en cours d\'examen.');
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'ajout du stage');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (type, file) => {
    if (!file) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('document', file);
      formData.append('type', type);
      formData.append('internship_id', stageData.id);

      const response = await fetch('http://localhost:5001/api/internships/documents/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error uploading document');
      }

      // Add the new document to the list
      setDocuments(prev => [...prev, {
        id: data.data.id,
        name: file.name,
        type: type,
        date: new Date().toISOString().split('T')[0]
      }]);
      
      alert('Document téléversé avec succès!');
    } catch (err) {
      setError(err.message || 'Erreur lors du téléversement du document');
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
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/messages/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          recipient_type: selectedContact,
          message: newMessage,
          internship_id: stageData.id
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error sending message');
      }
      
      const message = {
        id: data.data.id,
        text: newMessage,
        sender: 'user',
        date: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'envoi du message');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour annuler/supprimer un stage
  const handleCancelStage = async () => {
    if (!stageData.id) {
      setError('Impossible de trouver l\'ID du stage');
      console.error('Stage data:', stageData);
      return;
    }

    if (window.confirm('Êtes-vous sûr de vouloir annuler votre demande de stage ?')) {
      setLoading(true);
      try {
        console.log('Tentative de suppression du stage avec ID:', stageData.id);
        console.log('Données du stage:', stageData);
        
        const response = await api.delete(`/internships/${stageData.id}`);
        
        console.log('Réponse du serveur:', response.data);
        
        // Réinitialiser les données du stage
        setStageData({
          id: null,
          entreprise: '',
          dateDebut: '',
          dateFin: '',
          sujet: '',
          encadrant: '',
          contactNom: '',
          contactTel: '',
          contactEmail: ''
        });
        
        // Réinitialiser tous les états liés au stage
        setStageSubmitted(false);
        setStageStatus('non_soumis');
        setDocuments([]);
        setGrades([]);
        
        // Nettoyer le localStorage
        localStorage.removeItem('stageSubmitted');
        localStorage.removeItem('stageStatus');
        localStorage.removeItem('stageData');
        localStorage.removeItem('internshipId');
        localStorage.removeItem('stage');
        
        // Ajouter une notification
        setNotifications(prev => [{
          id: Date.now(),
          message: 'Votre demande de stage a été supprimée avec succès.',
          date: new Date().toISOString().split('T')[0],
          read: false
        }, ...prev]);
        
        // Rediriger vers l'accueil et recharger les données
        setActiveTab('accueil');
        window.location.reload();
      } catch (err) {
        console.error('Erreur complète:', err);
        console.error('Données de la réponse:', err.response?.data);
        setError(err.response?.data?.message || 'Erreur lors de la suppression du stage');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error updating profile');
      }

      alert('Profil mis à jour avec succès!');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/users/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error updating password');
      }

      // Reset password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));

      alert('Mot de passe mis à jour avec succès!');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du mot de passe');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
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
                  <option value="pr.Elfissaoui">pr.Elfissaoui</option>
                  <option value="pr.Ozayr">pr.Ozayr</option>
                  <option value="pr.Benhfid">pr.Benhfid</option>
                  <option value="pr.Lamlili">pr.Lamlili</option>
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
                      onError={(e) => {
                        console.error('Error loading profile image:', e);
                        setProfileImage(null);
                      }}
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

            <form className="settings-form" onSubmit={handleProfileUpdate}>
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

            <form className="settings-form" onSubmit={handlePasswordUpdate}>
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
          <h2>Bonjour {formData.firstName}</h2>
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