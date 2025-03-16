import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import './ProfileImage.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaHome, FaPlus, FaFile, FaBell, FaBook, FaEnvelope, FaCog, FaClock, FaCheckCircle, FaTimesCircle, FaTrophy, FaExclamationTriangle } from 'react-icons/fa';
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
          icon={<FaPlus size={32} />}
          title="Commencez votre parcours professionnel"
          message="Vous n'avez pas encore de stage en cours. Soumettez une demande pour débuter votre expérience professionnelle."
          actionLabel="Soumettre une demande de stage"
          onAction={() => onSubmit()}
        />
      </div>
    );
  }

  const getStatusInfo = (status) => {
    const statusMap = {
      'pending': {
        label: 'En attente de validation',
        icon: <FaClock size={24} />,
        class: 'pending',
        description: 'Votre demande est en cours d\'examen par l\'administration.'
      },
      'approved': {
        label: 'Stage approuvé',
        icon: <FaCheckCircle size={24} />,
        class: 'approved',
        description: 'Félicitations ! Votre stage a été approuvé.'
      },
      'rejected': {
        label: 'Stage refusé',
        icon: <FaTimesCircle size={24} />,
        class: 'rejected',
        description: 'Votre demande de stage a été refusée. Contactez l\'administration pour plus d\'informations.'
      },
      'completed': {
        label: 'Stage terminé',
        icon: <FaTrophy size={24} />,
        class: 'completed',
        description: 'Vous avez complété votre stage avec succès !'
      }
    };
    return statusMap[status] || statusMap.pending;
  };

  const statusInfo = getStatusInfo(internship.status);

  return (
    <div className={`status-card stage-${statusInfo.class}`}>
      <div className="status-header">
        {statusInfo.icon}
        <h3>{statusInfo.label}</h3>
      </div>
      <p className="status-description">{statusInfo.description}</p>
      <div className="stage-info">
        <p><strong>Entreprise:</strong> {internship.company_name}</p>
        <p><strong>Période:</strong> {new Date(internship.start_date).toLocaleDateString()} - {new Date(internship.end_date).toLocaleDateString()}</p>
        <p><strong>Encadrant:</strong> {internship.supervisor_name}</p>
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

// Types de documents acceptés
const DOCUMENT_TYPES = {
  ATTESTATION: 'attestation',
  FICHE_NOTATION: 'fiche_notation',
  RAPPORT: 'rapport',
  PRESENTATION: 'presentation'
};

const DOCUMENT_LABELS = {
  [DOCUMENT_TYPES.ATTESTATION]: 'Attestation de stage',
  [DOCUMENT_TYPES.FICHE_NOTATION]: 'Fiche de notation',
  [DOCUMENT_TYPES.RAPPORT]: 'Rapport de stage',
  [DOCUMENT_TYPES.PRESENTATION]: 'Présentation'
};

const ProfilePictureSection = ({ currentImage, onImageUpdate, onError }) => {
  const [previewImage, setPreviewImage] = useState(currentImage);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = React.useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (file.size > 5000000) {
      toast.error('L\'image est trop grande. Taille maximum: 5MB');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      toast.error('Format d\'image invalide. Utilisez JPG ou PNG');
      return;
    }

    try {
      setUploading(true);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload file
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('image', file);

      const response = await api.post('/students/profile-image', formData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        const imageUrl = response.data.imageUrl;
        setPreviewImage(imageUrl);
        onImageUpdate(imageUrl);
        toast.success('Photo de profil mise à jour avec succès');
        
        // Update the profile image in the sidebar
        const sidebarProfileImage = document.querySelector('.sidebar .profile-image');
        if (sidebarProfileImage) {
          sidebarProfileImage.src = imageUrl;
        }
      } else {
        throw new Error(response.data.message || 'Erreur lors du téléversement de l\'image');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Erreur lors du téléversement de l\'image');
      setPreviewImage(currentImage);
      if (onError) onError(error);
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="settings-card">
      <h3>
        <i className="fas fa-camera"></i>
        Photo de profil
      </h3>
      <div className="profile-image-container">
        <img 
          src={previewImage || '/default-avatar.png'} 
          alt="Profile" 
          className="profile-image"
          onClick={() => setShowModal(true)}
        />
        <button 
          className="profile-image-edit"
          onClick={triggerFileInput}
          disabled={uploading}
        >
          <i className="fas fa-camera"></i>
        </button>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/png, image/jpeg, image/jpg"
        style={{ display: 'none' }}
      />
      <button 
        className="save-button" 
        onClick={triggerFileInput}
        disabled={uploading}
      >
        {uploading ? 'Téléversement...' : 'Changer la photo'}
      </button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="upload-modal" onClick={e => e.stopPropagation()}>
            <h3>Photo de profil</h3>
            <img 
              src={previewImage || '/default-avatar.png'} 
              alt="Profile Preview" 
              style={{
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                objectFit: 'cover',
                margin: '1rem 0'
              }}
            />
            <div className="upload-area" onClick={triggerFileInput}>
              <div className="upload-icon">
                <i className="fas fa-cloud-upload-alt"></i>
              </div>
              <p className="upload-text">Cliquez ou glissez une image ici</p>
              <p className="upload-subtext">JPG ou PNG, max 5MB</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SettingsSection = () => {
  const [userData, setUserData] = useState(JSON.parse(localStorage.getItem('user')) || {});
  const [loading, setLoading] = useState(false);

  const handleImageUpdate = (newImageUrl) => {
    const updatedUserData = {
      ...userData,
      profileImage: newImageUrl
    };
    setUserData(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
    
    // Update the main dashboard's profile image
    const dashboardElement = document.querySelector('.sidebar .profile-image');
    if (dashboardElement) {
      dashboardElement.src = newImageUrl;
    }
  };

  return (
    <div className="settings-section">
      <div className="settings-header">
        <h2>Paramètres du compte</h2>
      </div>
      
      <div className="settings-grid">
        {/* Profile Information */}
        <div className="settings-card">
          <h3>
            <i className="fas fa-user"></i>
            Informations personnelles
          </h3>
          <form className="settings-form">
            <div className="form-group">
              <label>Nom</label>
              <input type="text" name="lastName" placeholder="Votre nom" />
            </div>
            <div className="form-group">
              <label>Prénom</label>
              <input type="text" name="firstName" placeholder="Votre prénom" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" placeholder="votre@email.com" />
            </div>
            <button type="submit" className="save-button">
              Enregistrer les modifications
            </button>
          </form>
        </div>

        {/* Password Change */}
        <div className="settings-card">
          <h3>
            <i className="fas fa-lock"></i>
            Changer le mot de passe
          </h3>
          <form className="settings-form">
            <div className="form-group">
              <label>Mot de passe actuel</label>
              <div className="password-input-group">
                <input type="password" name="currentPassword" placeholder="Mot de passe actuel" />
                <button type="button" className="password-toggle">
                  <i className="fas fa-eye"></i>
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Nouveau mot de passe</label>
              <div className="password-input-group">
                <input type="password" name="newPassword" placeholder="Nouveau mot de passe" />
                <button type="button" className="password-toggle">
                  <i className="fas fa-eye"></i>
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Confirmer le nouveau mot de passe</label>
              <div className="password-input-group">
                <input type="password" name="confirmPassword" placeholder="Confirmer le mot de passe" />
                <button type="button" className="password-toggle">
                  <i className="fas fa-eye"></i>
                </button>
              </div>
            </div>
            <button type="submit" className="save-button">
              Mettre à jour le mot de passe
            </button>
          </form>
        </div>

        {/* Profile Picture */}
        <ProfilePictureSection 
          currentImage={userData.profileImage}
          onImageUpdate={handleImageUpdate}
          onError={(error) => toast.error(error.message)}
        />

        {/* Account Management */}
        <div className="settings-card">
          <h3>
            <i className="fas fa-shield-alt"></i>
            Gestion du compte
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Attention: La suppression de votre compte est irréversible.
          </p>
          <button className="delete-account">
            Supprimer mon compte
          </button>
        </div>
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
    contactEmail: '',
    description: '',
    technologies: '',
    taches: ''
  });
  const [documents, setDocuments] = useState({
    [DOCUMENT_TYPES.ATTESTATION]: null,
    [DOCUMENT_TYPES.FICHE_NOTATION]: null,
    [DOCUMENT_TYPES.RAPPORT]: null,
    [DOCUMENT_TYPES.PRESENTATION]: null
  });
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

    if (!token || userData.role !== 'etudiant') {
      console.log('Non authentifié ou pas un étudiant, redirection vers login');
      localStorage.clear(); // Ne pas effacer le localStorage ici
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
      setDocuments(prev => ({ ...prev, [type]: {
        id: data.data.id,
        name: file.name,
        type: type,
        date: new Date().toISOString().split('T')[0]
      } }));
      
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
          contactEmail: '',
          description: '',
          technologies: '',
          taches: ''
        });
        
        // Réinitialiser tous les états liés au stage
        setStageSubmitted(false);
        setStageStatus('non_soumis');
        setDocuments({
          [DOCUMENT_TYPES.ATTESTATION]: null,
          [DOCUMENT_TYPES.FICHE_NOTATION]: null,
          [DOCUMENT_TYPES.RAPPORT]: null,
          [DOCUMENT_TYPES.PRESENTATION]: null
        });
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
            <label htmlFor="entreprise">Entreprise *</label>
            <input 
              type="text" 
              id="entreprise"
              name="entreprise"
              value={stageData.entreprise}
              onChange={(e) => setStageData({...stageData, entreprise: e.target.value})}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dateDebut">Date de début *</label>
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
              <label htmlFor="dateFin">Date de fin *</label>
              <input 
                type="date" 
                id="dateFin"
                name="dateFin"
                value={stageData.dateFin}
                onChange={(e) => setStageData({...stageData, dateFin: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="encadrant">Encadrant *</label>
            <input 
              type="text" 
              id="encadrant"
              name="encadrant"
              value={stageData.encadrant}
              onChange={(e) => setStageData({...stageData, encadrant: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="technologies">Technologies utilisées *</label>
            <input 
              type="text" 
              id="technologies"
              name="technologies"
              value={stageData.technologies}
              onChange={(e) => setStageData({...stageData, technologies: e.target.value})}
              required
              placeholder="Ex: React, Node.js, MySQL..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="taches">Tâches principales *</label>
            <textarea 
              id="taches"
              name="taches"
              value={stageData.taches}
              onChange={(e) => setStageData({...stageData, taches: e.target.value})}
              required
              placeholder="Décrivez les principales tâches que vous effectuerez pendant le stage"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description détaillée du stage *</label>
            <textarea 
              id="description"
              name="description"
              value={stageData.description}
              onChange={(e) => setStageData({...stageData, description: e.target.value})}
              required
              placeholder="Décrivez en détail le contexte et les objectifs du stage"
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Soumission...' : 'Soumettre la demande'}
          </button>
        </form>
      </div>
    );
  };

  const renderDocumentsUpload = () => {
    return (
      <div className="documents-section">
        <h3>Documents du stage</h3>
        <div className="documents-grid">
          {Object.entries(DOCUMENT_TYPES).map(([key, type]) => (
            <div key={type} className="document-upload-card">
              <h4>{DOCUMENT_LABELS[type]}</h4>
              <div className="document-status">
                {documents[type] ? (
                  <>
                    <span className="document-name">{documents[type].name}</span>
                    <span className="document-date">
                      Téléversé le {new Date(documents[type].date).toLocaleDateString()}
                    </span>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteDocument(type)}
                    >
                      Supprimer
                    </button>
                  </>
                ) : (
                  <div className="upload-zone">
                    <input
                      type="file"
                      id={`file-${type}`}
                      accept=".pdf,.doc,.docx,.ppt,.pptx"
                      onChange={(e) => handleDocumentUpload(type, e.target.files[0])}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor={`file-${type}`} className="upload-btn">
                      Téléverser le document
                    </label>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const handleDeleteDocument = async (type) => {
    if (!documents[type]) return;
    
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ce document : ${DOCUMENT_LABELS[type]} ?`)) {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5001/api/internships/documents/${documents[type].id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Erreur lors de la suppression du document');
        }

        setDocuments(prev => ({
          ...prev,
          [type]: null
        }));
        
        toast.success('Document supprimé avec succès');
      } catch (err) {
        setError(err.message || 'Erreur lors de la suppression du document');
        console.error('Erreur:', err);
        toast.error('Erreur lors de la suppression du document');
      } finally {
        setLoading(false);
      }
    }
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
        <div className="error-state">
          <EmptyState
            icon={<FaExclamationTriangle size={32} />}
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
            </div>
            
            <StageStatus 
              internship={dashboardData.internship}
              onSubmit={() => setActiveTab('stage')}
            />
          </div>
        );

      case 'stage':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="welcome-section">
                <h2>Gestion du Stage</h2>
                <p>Soumettez votre demande de stage</p>
              </div>
            </div>
            {renderStageForm()}
            {stageSubmitted && renderDocumentsUpload()}
          </div>
        );

      case 'documents':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="welcome-section">
                <h2>Documents</h2>
                <p>Gérez vos documents de stage</p>
              </div>
            </div>
            {renderDocumentsUpload()}
          </div>
        );

      case 'parametres':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="welcome-section">
                <h2>Paramètres</h2>
                <p>Gérez vos informations personnelles</p>
              </div>
            </div>
            <SettingsSection />
          </div>
        );

      case 'settings':
        return <SettingsSection />;

      default:
        return <div>Sélectionnez un onglet</div>;
    }
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="profile-section">
          <img
            src={profileImage || '/default-avatar.png'}
            alt="Profile"
            className="profile-image"
          />
          <h2 className="welcome-text">{userData.firstName}</h2>
        </div>

        <nav className="nav-menu">
          <button
            className={`nav-item ${activeTab === 'accueil' ? 'active' : ''}`}
            onClick={() => setActiveTab('accueil')}
          >
            <FaHome /> Accueil
          </button>
          <button
            className={`nav-item ${activeTab === 'stage' ? 'active' : ''}`}
            onClick={() => setActiveTab('stage')}
          >
            <FaPlus /> Ajouter un stage
          </button>
          <button
            className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <FaFile /> Documents
          </button>
          <button
            className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <FaBell /> Notifications
            {dashboardData.unreadNotifications?.length > 0 && (
              <span className="notification-badge">
                {dashboardData.unreadNotifications.length}
              </span>
            )}
          </button>
          <button
            className={`nav-item ${activeTab === 'parametres' ? 'active' : ''}`}
            onClick={() => setActiveTab('parametres')}
          >
            <FaCog /> Paramètres
          </button>
        </nav>
      </div>
      
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
};

export default Dashboard; 