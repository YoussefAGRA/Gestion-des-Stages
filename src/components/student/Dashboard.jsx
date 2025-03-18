import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Dashboard.css';
import axios from 'axios';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import DemandeEncadrement from './DemandeEncadrement';
import HistoriqueDemandes from './HistoriqueDemandes';
import { Card, Typography } from 'antd';
import AddStageForm from '../AddStageForm';

const API_URL = 'http://localhost:5001';
const { Title } = Typography;

function StudentDashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [internshipInfo, setInternshipInfo] = useState({
        titre: '',
        entreprise: '',
        contact_nom: '',
        contact_email: '',
        contact_telephone: '',
        superviseur_externe: '',
        date_debut: '',
        date_fin: '',
        description: ''
    });
    const [hasInternship, setHasInternship] = useState(false);

    const [userInfo, setUserInfo] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        profileImage: null
    });

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // Charger les données de l'utilisateur et du stage
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Récupérer les données de l'utilisateur du localStorage
                const userData = JSON.parse(localStorage.getItem('user'));
                if (!userData) {
                    throw new Error('Aucune donnée utilisateur trouvée');
                }

                // Mettre à jour les informations de base
                setUserInfo(prev => ({
                    ...prev,
                    nom: userData.last_name || '',
                    prenom: userData.first_name || '',
                    email: userData.email || ''
                }));

                // Récupérer les informations supplémentaires depuis le backend
                try {
                    const response = await axios.get(`${API_URL}/api/student/profile/${userData.id}`);
                    if (response.data.success) {
                        setUserInfo(prev => ({
                            ...prev,
                            telephone: response.data.user.telephone || ''
                        }));
                    }
                } catch (err) {
                    console.warn('Erreur lors de la récupération des informations supplémentaires:', err);
                    // Ne pas bloquer le chargement si les informations supplémentaires échouent
                }

                // Récupérer les informations du stage
                try {
                    const stageResponse = await axios.get(`${API_URL}/api/student/internship`);
                    if (stageResponse.data) {
                        setInternshipInfo(stageResponse.data);
                        setHasInternship(true);
                    }
                } catch (err) {
                    console.warn('Erreur lors de la récupération du stage:', err);
                    setHasInternship(false);
                }

                setLoading(false);
            } catch (error) {
                console.error('Erreur lors du chargement des données:', error);
                setError(error.message || 'Erreur lors du chargement des données');
                setLoading(false);
            }
        };

        fetchUserData();
    }, []);

    // Configuration d'axios avec le token
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    }, []);

    const handleInternshipSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            
            // Récupérer l'ID de l'étudiant depuis le localStorage
            const userData = JSON.parse(localStorage.getItem('user'));
            const etudiantId = userData.id;
            console.log('ID étudiant:', etudiantId);
            console.log('ID utilisateur:', userData.userId || userData.id);

            // Formater les dates
            const formattedDateDebut = new Date(internshipInfo.date_debut).toISOString().split('T')[0];
            const formattedDateFin = new Date(internshipInfo.date_fin).toISOString().split('T')[0];

            // Préparer les données du stage
            const stageData = {
                etudiant_id: userData.etudiant_id || etudiantId,
                titre: internshipInfo.titre,
                entreprise: internshipInfo.entreprise,
                contact_nom: internshipInfo.contact_nom,
                contact_email: internshipInfo.contact_email,
                contact_telephone: internshipInfo.contact_telephone,
                superviseur_externe: internshipInfo.superviseur_externe,
                date_debut: formattedDateDebut,
                date_fin: formattedDateFin,
                description: internshipInfo.description,
                statut: 'en_attente'
            };

            console.log('Données du stage à envoyer:', stageData);

            // Vérifier le token
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Token d\'authentification non trouvé');
            }

            console.log('Envoi de la requête à:', `${API_URL}/api/student/stage`);
            
            // Envoyer les données à l'API
            const response = await axios.post(
                `${API_URL}/api/student/stage`,
                stageData
            );

            console.log('Réponse reçue:', response.data);

            if (response.data) {
                setHasInternship(true);
                setInternshipInfo(response.data.data || response.data);
                alert('Stage enregistré avec succès ! Il sera examiné par votre responsable.');
                setActiveTab('overview');
            }
        } catch (err) {
            console.error('Erreur détaillée:', err);
            
            // Afficher les détails de l'erreur
            if (err.response) {
                console.error('Réponse d\'erreur:', err.response.data);
                console.error('Status:', err.response.status);
            }
            
            let errorMessage = 'Une erreur est survenue lors de l\'enregistrement du stage';
            
            if (err.response) {
                errorMessage += `: ${err.response.data.message || err.response.data || 'Erreur serveur'}`;
            } else if (err.request) {
                errorMessage += ': Le serveur ne répond pas. Vérifiez votre connexion.';
            } else {
                errorMessage += `: ${err.message}`;
            }
            
            alert(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e, fileType) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post(`${API_URL}/api/student/upload/${fileType}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            alert('Document téléchargé avec succès');
        } catch (err) {
            console.error('Erreur lors du téléchargement du fichier:', err);
            alert('Une erreur est survenue lors du téléchargement du fichier');
        }
    };

    const handleProfileImageChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('image', file);

            try {
                const response = await axios.post(`${API_URL}/api/student/profile-image`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                const reader = new FileReader();
                reader.onloadend = () => {
                    setUserInfo(prev => ({
                        ...prev,
                        profileImage: reader.result
                    }));
                };
                reader.readAsDataURL(file);
            } catch (err) {
                console.error('Erreur lors du changement de la photo de profil:', err);
                alert('Une erreur est survenue lors du changement de la photo de profil');
            }
        }
    };

    const handleUserInfoSubmit = async (e) => {
        e.preventDefault();
        try {
            // Validation des champs
            if (!userInfo.nom || !userInfo.prenom || !userInfo.email || !userInfo.telephone) {
                alert('Veuillez remplir tous les champs');
                return;
            }

            // Validation du format de l'email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(userInfo.email)) {
                alert('Veuillez entrer une adresse email valide');
                return;
            }

            // Validation du numéro de téléphone (format marocain)
            const phoneRegex = /^(?:(?:\+|00)212|0)[5-7]\d{8}$/;
            if (!phoneRegex.test(userInfo.telephone)) {
                alert('Veuillez entrer un numéro de téléphone valide (format marocain)');
                return;
            }

            const response = await axios.put(`${API_URL}/api/student/profile`, {
                nom: userInfo.nom,
                prenom: userInfo.prenom,
                email: userInfo.email,
                telephone: userInfo.telephone
            });

            if (response.data.success) {
                // Mettre à jour le localStorage avec les nouvelles informations
                const currentUser = JSON.parse(localStorage.getItem('user'));
                const updatedUser = {
                    ...currentUser,
                    first_name: userInfo.prenom,
                    last_name: userInfo.nom,
                    email: userInfo.email
                };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                // Mettre à jour l'état avec les données du serveur
                setUserInfo(prev => ({
                    ...prev,
                    nom: response.data.user.last_name,
                    prenom: response.data.user.first_name,
                    email: response.data.user.email,
                    telephone: response.data.user.telephone
                }));
                
                alert('Profil mis à jour avec succès');
            } else {
                alert(response.data.message || 'Erreur lors de la mise à jour du profil');
            }
        } catch (err) {
            console.error('Erreur détaillée:', err);
            const errorMessage = err.response?.data?.message || 'Une erreur est survenue lors de la mise à jour du profil';
            alert(errorMessage);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        
        // Vérifier que les mots de passe correspondent
        if (passwords.newPassword !== passwords.confirmPassword) {
            alert('Les nouveaux mots de passe ne correspondent pas');
            return;
        }

        // Vérifier la longueur minimale du mot de passe
        if (passwords.newPassword.length < 6) {
            alert('Le nouveau mot de passe doit contenir au moins 6 caractères');
            return;
        }

        try {
            const response = await axios.put(`${API_URL}/api/student/change-password`, {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            });

            if (response.data.success) {
                alert('Mot de passe modifié avec succès');
                // Réinitialiser le formulaire
                setPasswords({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
            } else {
                alert('Erreur lors du changement de mot de passe');
            }
        } catch (err) {
            console.error('Erreur lors du changement de mot de passe:', err);
            alert(err.response?.data?.message || 'Une erreur est survenue lors du changement de mot de passe');
        }
    };

    const menuItems = [
        { id: 'overview', icon: '🏠', label: 'Vue d\'ensemble' },
        { id: 'demande', icon: '➕', label: 'Nouvelle demande' },
        { id: 'documents', icon: '📄', label: 'Documents' },
        { id: 'notifications', icon: '🔔', label: 'Notifications' },
        { id: 'notes', icon: '📝', label: 'Notes' },
        { id: 'messagerie', icon: '💬', label: 'Messagerie' },
        { id: 'parametres', icon: '⚙️', label: 'Paramètres' }
    ];

    // Update the profile circle in the sidebar to show the profile image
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

    // Fonction pour calculer les jours restants
    const calculateRemainingDays = useCallback(() => {
        if (!internshipInfo.date_fin) return 0;
        const today = new Date();
        const endDate = new Date(internshipInfo.date_fin);
        const remainingDays = differenceInDays(endDate, today);
        return Math.max(0, remainingDays);
    }, [internshipInfo.date_fin]);

    // État pour les statistiques en temps réel
    const [stats, setStats] = useState({
        remainingDays: 0,
        documentsSubmitted: 0,
        totalDocuments: 4,
        tasksInProgress: 0,
        unreadMessages: 0
    });

    // Fonction pour mettre à jour les statistiques
    const updateStats = useCallback(async () => {
        try {
            // Mettre à jour les jours restants
            const remainingDays = calculateRemainingDays();

            // Récupérer les statistiques des documents
            const docsResponse = await axios.get(`${API_URL}/api/student/documents/stats`);
            
            // Récupérer les statistiques des tâches
            const tasksResponse = await axios.get(`${API_URL}/api/student/tasks/stats`);
            
            // Récupérer les statistiques des messages
            const messagesResponse = await axios.get(`${API_URL}/api/student/messages/unread`);

            setStats({
                remainingDays,
                documentsSubmitted: docsResponse.data?.submitted || 0,
                totalDocuments: docsResponse.data?.total || 4,
                tasksInProgress: tasksResponse.data?.inProgress || 0,
                unreadMessages: messagesResponse.data?.unread || 0
            });
        } catch (err) {
            console.error('Erreur lors de la mise à jour des statistiques:', err);
        }
    }, [calculateRemainingDays]);

    // Mettre à jour les statistiques périodiquement
    useEffect(() => {
        updateStats();
        const interval = setInterval(updateStats, 60000); // Mise à jour toutes les minutes
        return () => clearInterval(interval);
    }, [updateStats]);

    // Fonction pour formater les dates
    const formatDate = (date) => {
        if (!date) return '';
        return format(new Date(date), 'dd MMMM yyyy', { locale: fr });
    };

    // Fonction pour mettre à jour le stage en temps réel
    const updateInternshipInfo = useCallback(async () => {
        try {
            const response = await axios.get(`${API_URL}/api/student/stage/${userInfo.id}`);
            if (response.data) {
                setInternshipInfo(response.data);
                setHasInternship(true);
            }
        } catch (err) {
            console.error('Erreur lors de la mise à jour des informations du stage:', err);
        }
    }, [userInfo.id]);

    // Mettre à jour les informations du stage périodiquement
    useEffect(() => {
        if (hasInternship) {
            const interval = setInterval(updateInternshipInfo, 30000); // Mise à jour toutes les 30 secondes
            return () => clearInterval(interval);
        }
    }, [hasInternship, updateInternshipInfo]);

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
                    {/* Sidebar */}
                    <aside className="sidebar">
                        <div className="sidebar-header">
                            <div className="user-profile">
                                <div className="profile-image">
                                    <ProfileImage />
                                </div>
                                <h2>Bonjour {userInfo.prenom} {userInfo.nom}</h2>
                            </div>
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

                    {/* Main Content */}
                    <main className="main-content">
                        <div className="content-body">
                            {activeTab === 'overview' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Vue d'ensemble</h2>
                                    {!hasInternship ? (
                                        <div className="no-internship-container">
                                            <div className="no-internship-message">
                                                <h3>🎓 Aucun stage enregistré</h3>
                                                <p>
                                                    Vous n'avez pas encore ajouté de stage. 
                                                    Pour commencer votre parcours professionnel, 
                                                    ajoutez les informations de votre stage en cliquant sur le bouton ci-dessous.
                                                </p>
                                                <button
                                                    className="add-internship-button"
                                                    onClick={() => setActiveTab('demande')}
                                                >
                                                    Ajouter un stage
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="stage-info">
                                                <h3>Informations du Stage</h3>
                                                <div className="info-grid">
                                                    <div className="info-card">
                                                        <h3>Statut</h3>
                                                        <span
                                                            className="status-badge"
                                                            style={{ backgroundColor: getStatusColor(internshipInfo.statut) }}
                                                        >
                                                            {getStatusText(internshipInfo.statut)}
                                                        </span>
                                                    </div>
                                                    <div className="info-card">
                                                        <h3>Jours restants</h3>
                                                        <span className="days-remaining">
                                                            {calculateRemainingDays()} jours
                                                        </span>
                                                    </div>
                                                    <div className="info-card">
                                                        <h3>Documents</h3>
                                                        <span className="documents-count">
                                                            {stats.documentsSubmitted}/{stats.totalDocuments}
                                                        </span>
                                                    </div>
                                                    <div className="info-card">
                                                        <h3>Tâches en cours</h3>
                                                        <span className="tasks-count">
                                                            {stats.tasksInProgress}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="stage-details">
                                                <h3>Détails du Stage</h3>
                                                <div className="details-grid">
                                                    <div className="detail-item">
                                                        <label>Entreprise</label>
                                                        <span>{internshipInfo.entreprise}</span>
                                                    </div>
                                                    <div className="detail-item">
                                                        <label>Date de début</label>
                                                        <span>{formatDate(internshipInfo.date_debut)}</span>
                                                    </div>
                                                    <div className="detail-item">
                                                        <label>Date de fin</label>
                                                        <span>{formatDate(internshipInfo.date_fin)}</span>
                                                    </div>
                                                    <div className="detail-item">
                                                        <label>Encadrant</label>
                                                        <span>{internshipInfo.superviseur_externe}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {activeTab === 'demande' && (
                                <div className="dashboard-section fade-in">
                                    <Title level={2} style={{ color: '#1890ff', textAlign: 'center', marginBottom: '30px' }}>
                                        Nouvelle demande
                                    </Title>
                                    
                                    <Card
                                        title={
                                            <Title level={3} style={{ color: '#1890ff', margin: 0, textAlign: 'center' }}>
                                                Demande de Stage
                                            </Title>
                                        }
                                        style={{
                                            maxWidth: 800,
                                            margin: '0 auto',
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '8px',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                        }}
                                        headStyle={{
                                            backgroundColor: '#f0f2f5',
                                            borderBottom: '1px solid #e8e8e8',
                                            borderRadius: '8px 8px 0 0'
                                        }}
                                        bodyStyle={{
                                            padding: '24px'
                                        }}
                                    >
                                        <AddStageForm />
                                    </Card>
                                </div>
                            )}

                            {activeTab === 'documents' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Documents</h2>
                                    <div className="documents-grid">
                                        <div className="document-upload-card">
                                            <h3>Attestation de Stage</h3>
                                            <div className="upload-zone">
                                                <input
                                                    type="file"
                                                    name="attestation"
                                                    id="attestation"
                                                    onChange={(e) => handleFileUpload(e, 'attestation')}
                                                    accept=".pdf,.doc,.docx"
                                                />
                                                <label htmlFor="attestation">
                                                    <span className="upload-icon">📄</span>
                                                    Choisir un fichier
                                                </label>
                                            </div>
                                        </div>

                                        <div className="document-upload-card">
                                            <h3>Fiche de Notation</h3>
                                            <div className="upload-zone">
                                                <input
                                                    type="file"
                                                    name="notation"
                                                    id="notation"
                                                    onChange={(e) => handleFileUpload(e, 'notation')}
                                                    accept=".pdf,.doc,.docx"
                                                />
                                                <label htmlFor="notation">
                                                    <span className="upload-icon">📊</span>
                                                    Choisir un fichier
                                                </label>
                                            </div>
                                        </div>

                                        <div className="document-upload-card">
                                            <h3>Rapport de Stage</h3>
                                            <div className="upload-zone">
                                                <input
                                                    type="file"
                                                    name="rapport"
                                                    id="rapport"
                                                    onChange={(e) => handleFileUpload(e, 'rapport')}
                                                    accept=".pdf,.doc,.docx"
                                                />
                                                <label htmlFor="rapport">
                                                    <span className="upload-icon">📑</span>
                                                    Choisir un fichier
                                                </label>
                                            </div>
                                        </div>

                                        <div className="document-upload-card">
                                            <h3>Présentation</h3>
                                            <div className="upload-zone">
                                                <input
                                                    type="file"
                                                    name="presentation"
                                                    id="presentation"
                                                    onChange={(e) => handleFileUpload(e, 'presentation')}
                                                    accept=".pdf,.ppt,.pptx"
                                                />
                                                <label htmlFor="presentation">
                                                    <span className="upload-icon">🎯</span>
                                                    Choisir un fichier
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'notifications' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Notifications</h2>
                                    <div className="notifications-list">
                                        {/* Notifications content */}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Notes</h2>
                                    <div className="notes-container">
                                        {/* Notes content */}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'messagerie' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Messagerie</h2>
                                    <div className="messages-container">
                                        {/* Messages content */}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'parametres' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Paramètres</h2>
                                    <div className="settings-container">
                                        {/* Profile Image Section */}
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

                                        {/* Personal Information Section */}
                                        <div className="settings-section">
                                            <h3>Informations personnelles</h3>
                                            <form onSubmit={handleUserInfoSubmit} className="settings-form">
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="nom">Nom</label>
                                                        <input
                                                            type="text"
                                                            id="nom"
                                                            value={userInfo.nom}
                                                            onChange={(e) => setUserInfo(prev => ({ ...prev, nom: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="prenom">Prénom</label>
                                                        <input
                                                            type="text"
                                                            id="prenom"
                                                            value={userInfo.prenom}
                                                            onChange={(e) => setUserInfo(prev => ({ ...prev, prenom: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="email">Email</label>
                                                        <input
                                                            type="email"
                                                            id="email"
                                                            value={userInfo.email}
                                                            onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="telephone">Téléphone</label>
                                                        <input
                                                            type="tel"
                                                            id="telephone"
                                                            value={userInfo.telephone}
                                                            onChange={(e) => setUserInfo(prev => ({ ...prev, telephone: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <button type="submit" className="submit-button">
                                                    Enregistrer les modifications
                                                </button>
                                            </form>
                                        </div>

                                        {/* Password Change Section */}
                                        <div className="settings-section">
                                            <h3>Changer le mot de passe</h3>
                                            <form onSubmit={handlePasswordChange} className="settings-form">
                                                <div className="form-group">
                                                    <label htmlFor="current-password">Mot de passe actuel</label>
                                                    <input
                                                        type="password"
                                                        id="current-password"
                                                        value={passwords.currentPassword}
                                                        onChange={(e) => setPasswords(prev => ({ ...prev, currentPassword: e.target.value }))}
                                                        required
                                                    />
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="new-password">Nouveau mot de passe</label>
                                                        <input
                                                            type="password"
                                                            id="new-password"
                                                            value={passwords.newPassword}
                                                            onChange={(e) => setPasswords(prev => ({ ...prev, newPassword: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="confirm-password">Confirmer le mot de passe</label>
                                                        <input
                                                            type="password"
                                                            id="confirm-password"
                                                            value={passwords.confirmPassword}
                                                            onChange={(e) => setPasswords(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <button type="submit" className="submit-button">
                                                    Mettre à jour le mot de passe
                                                </button>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </main>
                </>
            )}
        </div>
    );
}

export default StudentDashboard; 