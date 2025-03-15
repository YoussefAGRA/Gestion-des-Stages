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
  }, [navigate]);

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
      return <div className="loading">Chargement...</div>;
    }

    switch (activeTab) {
      case 'accueil':
          return (
            <div className="dashboard-content">
              <div className="dashboard-header">
              <h2>Tableau de bord</h2>
                <button className="logout-btn" onClick={handleLogout}>
                🚪 Déconnexion
                </button>
              </div>
            <div className="welcome-section">
              <h1>Bonjour {formData.firstName} 👋</h1>
              <p>Bienvenue dans votre espace étudiant</p>
              </div>
            {error && <div className="error-message">{error}</div>}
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
    <div className="dashboard-container">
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
    </div>
  );
}

export default Dashboard; 