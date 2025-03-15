import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import './ProfileImage.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaPlus, FaEnvelope, FaBell, FaSpinner } from 'react-icons/fa';
import { motion } from 'framer-motion';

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

const EmptyState = ({ icon, title, message, actionLabel, onAction }) => (
  <div className="empty-state">
    <span className="empty-icon">{icon}</span>
    <h3>{title}</h3>
    <p>{message}</p>
    {actionLabel && (
      <button className="action-btn" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

const StageStatus = ({ internship, onSubmit }) => {
  if (!internship) {
    return (
      <div className="status-card no-stage">
        <EmptyState
          icon="🎓"
          title="Aucun stage en cours"
          message="Vous n'avez pas encore soumis de demande de stage. Commencez dès maintenant pour lancer votre carrière professionnelle !"
          actionLabel="Soumettre une demande"
          onAction={() => onSubmit()}
        />
      </div>
    );
  }

  const getStatusInfo = (status) => {
    const statusMap = {
      'pending': {
        label: 'En attente',
        icon: '⏳',
        class: 'pending'
      },
      'approved': {
        label: 'Approuvé',
        icon: '✅',
        class: 'approved'
      },
      'rejected': {
        label: 'Refusé',
        icon: '❌',
        class: 'rejected'
      },
      'completed': {
        label: 'Terminé',
        icon: '🎉',
        class: 'completed'
      }
    };
    return statusMap[status] || statusMap.pending;
  };

  const statusInfo = getStatusInfo(internship.status);

  return (
    <div className={`status-card stage-${statusInfo.class}`}>
      <h3>
        {statusInfo.icon} Statut du Stage
      </h3>
      <div className="stage-info">
        <p><strong>Entreprise:</strong> {internship.company_name}</p>
        <p><strong>Statut:</strong> {statusInfo.label}</p>
        <p><strong>Date de début:</strong> {new Date(internship.start_date).toLocaleDateString()}</p>
        <p><strong>Date de fin:</strong> {new Date(internship.end_date).toLocaleDateString()}</p>
        <p><strong>Description:</strong> {internship.description}</p>
      </div>
    </div>
  );
};

const Documents = ({ documents }) => {
  if (!documents || documents.length === 0) {
    return (
      <div className="documents-card">
        <h3>📄 Documents</h3>
        <EmptyState
          icon="📄"
          title="Aucun document"
          message="Vous n'avez pas encore téléversé de documents. Les documents liés à votre stage apparaîtront ici."
        />
      </div>
    );
  }

  return (
    <div className="documents-card">
      <h3>📄 Documents</h3>
      <div className="documents-list">
        {documents.map(doc => (
          <div key={doc.id} className="document-item">
            <span className="document-icon">📄</span>
            <div className="document-info">
              <p className="document-name">{doc.name}</p>
              <span className="document-date">
                {new Date(doc.uploaded_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Notifications = ({ notifications }) => {
  if (!notifications || notifications.length === 0) {
    return (
      <div className="notifications-card">
        <h3>🔔 Notifications</h3>
        <EmptyState
          icon="🔔"
          title="Aucune notification"
          message="Vous n'avez pas de nouvelles notifications. Les mises à jour concernant votre stage apparaîtront ici."
        />
      </div>
    );
  }

  return (
    <div className="notifications-card">
      <h3>🔔 Notifications</h3>
      <div className="notifications-list">
        {notifications.map(notif => (
          <div key={notif.id} className="notification-item">
            <div className="notification-content">
              <p>{notif.message}</p>
              <span className="notification-date">
                {new Date(notif.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Dashboard = () => {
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
  const [loading, setLoading] = useState(true);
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
  const [dashboardData, setDashboardData] = useState({
    internship: null,
    recentDocuments: [],
    unreadNotifications: []
  });
  const [userData, setUserData] = useState(JSON.parse(localStorage.getItem('user')) || {});
  const [showAddInternshipModal, setShowAddInternshipModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [newInternship, setNewInternship] = useState({
    companyName: '',
    title: '',
    description: '',
    startDate: '',
    endDate: ''
  });
  const [contactMessage, setContactMessage] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Vérification de l'authentification au chargement du composant
  useEffect(() => {
    // Vérifier l'authentification
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      
    console.log('Données utilisateur:', userData);

    if (!token || userData.role !== 'student') {
      console.log('Non authentifié ou pas un étudiant, redirection vers login');
      localStorage.clear();
      navigate('/login');
      return;
    }

    // Initialiser les données du formulaire avec les données utilisateur
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
      phone: userData.phone || ''
    });

    // Charger l'image de profil si elle existe
    if (userData.profileImage) {
      setProfileImage(userData.profileImage);
    }

    loadDashboardData();

    // Mettre en place la connexion WebSocket pour les notifications en temps réel
    const ws = new WebSocket('ws://localhost:5001');
    ws.onmessage = (event) => {
      const notification = JSON.parse(event.data);
      if (notification.type === 'NEW_NOTIFICATION') {
        loadDashboardData();
        toast.info(notification.message);
      }
    };
    return () => ws.close();
  }, [navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/student/dashboard/summary');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement des données');
      setError('Erreur lors du chargement des données du tableau de bord');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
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

  const handleAddInternship = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await api.post('/student/internships', newInternship, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Stage ajouté avec succès');
      setShowAddInternshipModal(false);
      loadDashboardData();
    } catch (error) {
      toast.error('Erreur lors de l\'ajout du stage');
    }
  };

  const handleContactSupervisor = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await api.post('/student/contact-supervisor', {
        message: contactMessage
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Message envoyé avec succès');
      setShowContactModal(false);
      setContactMessage('');
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message');
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await api.put(
        `/student/notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      loadDashboardData();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour de la notification');
    }
  };

  const renderStageForm = () => {
        return (
      <div className="form-container">
        <form onSubmit={handleStageSubmit}>
              <div className="form-group">
            <label htmlFor="entreprise">Entreprise</label>
                <input 
                  type="text" 
              id="entreprise"
              name="entreprise"
                  value={stageData.entreprise}
                  onChange={(e) => setStageData({...stageData, entreprise: e.target.value})}
              required
                />
              </div>

              <div className="form-group">
            <label htmlFor="dateDebut">Date de début</label>
                <input 
                  type="date" 
              id="dateDebut"
              name="dateDebut"
                  value={stageData.dateDebut}
                  onChange={(e) => setStageData({...stageData, dateDebut: e.target.value})}
              required
                />
              </div>

              <div className="form-group">
            <label htmlFor="dateFin">Date de fin</label>
                <input 
                  type="date" 
              id="dateFin"
              name="dateFin"
                  value={stageData.dateFin}
                  onChange={(e) => setStageData({...stageData, dateFin: e.target.value})}
              required
                />
              </div>

              <div className="form-group">
            <label htmlFor="sujet">Sujet du stage</label>
                <textarea 
              id="sujet"
              name="sujet"
                  value={stageData.sujet}
                  onChange={(e) => setStageData({...stageData, sujet: e.target.value})}
                  required
                />
              </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Soumission...' : 'Soumettre la demande'}
              </button>
            </form>
          </div>
        );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Chargement de vos données...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-state">
          <EmptyState
            icon="⚠️"
            title="Une erreur est survenue"
            message={error}
            actionLabel="Réessayer"
            onAction={loadDashboardData}
          />
        </div>
      );
    }

    switch (activeTab) {
      case 'accueil':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="welcome-section">
                <h2>Bonjour {userData.firstName} 👋</h2>
                <p>Bienvenue dans votre espace étudiant</p>
              </div>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Déconnexion
              </button>
            </div>
            
            <div className="dashboard-grid">
              <StageStatus 
                internship={dashboardData.internship}
                onSubmit={() => setActiveTab('stage')}
              />
              <Documents documents={dashboardData.recentDocuments} />
              <Notifications notifications={dashboardData.unreadNotifications} />
            </div>
          </div>
        );

      case 'stage':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Gestion du Stage</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Déconnexion
              </button>
            </div>
            {renderStageForm()}
          </div>
        );

      case 'parametres':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Paramètres</h2>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Déconnexion
              </button>
            </div>
            <div className="settings-section">
              <h3>Informations personnelles</h3>
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  value={formData.firstName}
                  name="firstName"
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  value={formData.lastName}
                  name="lastName"
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  readOnly
                />
              </div>
              </div>
          </div>
        );

      default:
        return <div>Sélectionnez un onglet</div>;
    }
  };

  return (
    <motion.div 
      className="dashboard-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="profile-section">
            <div className="profile-image-wrapper">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="profile-image" />
              ) : (
                <div className="profile-image-placeholder">👤</div>
              )}
            </div>
            <div className="profile-info">
              <h3>{formData.firstName} {formData.lastName}</h3>
              <p>{formData.email}</p>
          </div>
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
            className={`nav-item ${activeTab === 'stage' ? 'active' : ''}`}
            onClick={() => setActiveTab('stage')}
          >
            📝 Stage
          </button>
          <button 
            className={`nav-item ${activeTab === 'parametres' ? 'active' : ''}`}
            onClick={() => setActiveTab('parametres')}
          >
            ⚙️ Paramètres
          </button>
        </nav>
      </div>
      
      <main className="main-content">
        {renderContent()}
      </main>
    </motion.div>
  );
};

export default Dashboard; 