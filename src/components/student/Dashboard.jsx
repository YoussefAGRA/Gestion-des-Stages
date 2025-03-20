import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Dashboard.css';
import axios from 'axios';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import HistoriqueDemandes from './HistoriqueDemandes';
import { Card, Typography, notification, Divider } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import AddStageForm from './AddStageForm';

const API_URL = 'http://localhost:5001';
const { Title, Text } = Typography;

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
    });

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [notifications, setNotifications] = useState([]);

    // Fonction pour charger les données du stage
    const fetchStageData = async (userId) => {
        try {
            const stageResponse = await axios.get(`${API_URL}/api/student/stage/${userId}`);
            console.log('Réponse du stage:', stageResponse.data);
            
            // Vérifier si les données sont dans .data ou directement dans la réponse
            const stageData = stageResponse.data.data || stageResponse.data;
            
            if (stageData) {
                // S'assurer que toutes les propriétés nécessaires sont présentes
                setInternshipInfo({
                    titre: stageData.titre || '',
                    entreprise: stageData.entreprise || '',
                    contact_nom: stageData.contact_nom || '',
                    contact_email: stageData.contact_email || '',
                    contact_telephone: stageData.contact_telephone || '',
                    superviseur_externe: stageData.superviseur_externe || '',
                    date_debut: stageData.date_debut || '',
                    date_fin: stageData.date_fin || '',
                    description: stageData.description || '',
                    statut: stageData.statut || 'en_attente'
                });
                setHasInternship(true);
                console.log('Stage chargé:', stageData);
            } else {
                console.log('Aucun stage trouvé');
                setHasInternship(false);
            }
        } catch (stageErr) {
            console.error('Erreur lors de la récupération du stage:', stageErr);
            if (stageErr.response) {
                console.log('Réponse d\'erreur:', stageErr.response.data);
            }
            setHasInternship(false);
        }
    };

    // Charger les données de l'utilisateur et du stage
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setError(null);
                setLoading(true);

                // Récupérer les informations de l'utilisateur depuis le localStorage
                const userData = JSON.parse(localStorage.getItem('user'));
                if (userData) {
                    console.log('Données utilisateur:', userData);
                    setUserInfo({
                        nom: userData.last_name || '',
                        prenom: userData.first_name || '',
                        email: userData.email || '',
                    });

                    // Charger les données du stage avec l'ID correct
                    const userId = userData.etudiant_id || userData.id;
                    console.log('Chargement du stage pour l\'utilisateur:', userId);
                    await fetchStageData(userId);
                }

                setLoading(false);
            } catch (err) {
                console.error('Erreur lors de la récupération des données utilisateur:', err);
                setError('Erreur lors du chargement des données');
                setLoading(false);
            }
        };

        fetchUserData();
    }, []);

    // Effet pour recharger les données du stage quand on change d'onglet
    useEffect(() => {
        if (activeTab === 'overview') {
            const userData = JSON.parse(localStorage.getItem('user'));
            if (userData && userData.id) {
                fetchStageData(userData.id);
            }
        }
    }, [activeTab]);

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

            const response = await axios.post(
                `${API_URL}/api/student/stage`,
                stageData
            );

            if (response.data) {
                // Recharger immédiatement les données du stage
                await fetchStageData(etudiantId);
                setActiveTab('overview');
                notification.success({
                    message: 'Stage enregistré avec succès',
                    description: 'Votre demande de stage a été soumise et sera examinée par votre responsable.',
                    duration: 8,
                    placement: 'topRight'
                });
            }
            setLoading(false);
        } catch (err) {
            console.error('Erreur lors de la soumission:', err);
            setLoading(false);
            notification.error({
                message: 'Erreur',
                description: 'Une erreur est survenue lors de la soumission du stage.',
                duration: 8,
                placement: 'topRight'
            });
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
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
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
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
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
            // Validation du format de l'email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(userInfo.email)) {
                alert('Veuillez entrer une adresse email valide');
                return;
            }

            // Récupérer le token et le définir dans l'en-tête
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Vous n\'êtes pas connecté. Veuillez vous reconnecter.');
                return;
            }

            // Définir le token dans les en-têtes de la requête
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            console.log('Données à envoyer:', {
                nom: userInfo.nom,
                prenom: userInfo.prenom,
                email: userInfo.email
            });
            
            const response = await axios.put(`${API_URL}/api/student/profile`, {
                nom: userInfo.nom,
                prenom: userInfo.prenom,
                email: userInfo.email
            }, config);

            console.log('Réponse reçue:', response.data);

            if (response.data.success) {
                // Mettre à jour le localStorage avec les nouvelles informations
                const currentUser = JSON.parse(localStorage.getItem('user'));
                const updatedUser = {
                    ...currentUser,
                    first_name: response.data.user.first_name,
                    last_name: response.data.user.last_name,
                    email: response.data.user.email
                };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                // Mettre à jour l'état avec les données du serveur
                setUserInfo(prev => ({
                    ...prev,
                    nom: response.data.user.last_name,
                    prenom: response.data.user.first_name,
                    email: response.data.user.email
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

    const handleStageSubmission = (action) => {
        // Ajouter la notification à la liste des notifications
        const newNotification = {
            id: Date.now(),
            type: 'success',
            message: action === 'update' ? 'Stage modifié avec succès !' : 'Demande de stage envoyée',
            description: action === 'update' 
                ? 'Votre stage a été modifié avec succès.'
                : 'Votre demande de stage a été soumise. Veuillez attendre la réponse de votre encadrant.',
            date: new Date(),
            read: false
        };
        
        setNotifications(prev => [newNotification, ...prev]);
        
        // Afficher la notification visuelle
        notification.success({
            message: newNotification.message,
            description: newNotification.description,
            duration: 8,
            placement: 'topRight',
            style: {
                backgroundColor: '#002B5B',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                color: 'white'
            },
            icon: <CheckCircleOutlined style={{ color: 'white' }} />,
            className: 'custom-notification'
        });

        // Changer l'onglet actif
        setActiveTab('notifications');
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
                documentsSubmitted: docsResponse.data?.data?.submitted || 0,
                totalDocuments: docsResponse.data?.data?.total || 4,
                tasksInProgress: tasksResponse.data?.data?.inProgress || 0,
                unreadMessages: messagesResponse.data?.data?.unread || 0
            });
        } catch (err) {
            console.error('Erreur lors de la mise à jour des statistiques:', err);
            // Ne pas afficher d'alerte pour ne pas perturber l'expérience utilisateur
            setStats(prev => ({
                ...prev,
                documentsSubmitted: 0,
                totalDocuments: 4,
                tasksInProgress: 0,
                unreadMessages: 0
            }));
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
                                    {hasInternship ? (
                                        <div style={{
                                            background: '#002B5B',
                                            borderRadius: '12px',
                                            padding: '24px',
                                            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                                            color: 'white'
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'flex-start',
                                                marginBottom: '24px'
                                            }}>
                                                <Title level={3} style={{ color: 'white', margin: 0 }}>
                                                    Mon Stage
                                                </Title>
                                                <div style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '20px',
                                                    backgroundColor: internshipInfo.statut === 'accepte' ? 'rgba(82, 196, 26, 0.2)' : 
                                                                   internshipInfo.statut === 'refuse' ? 'rgba(255, 77, 79, 0.2)' : 
                                                                   'rgba(250, 173, 20, 0.2)',
                                                    color: internshipInfo.statut === 'accepte' ? '#52c41a' : 
                                                          internshipInfo.statut === 'refuse' ? '#ff4d4f' : 
                                                          '#faad14',
                                                    fontWeight: '500',
                                                    textTransform: 'capitalize'
                                                }}>
                                                    {internshipInfo.statut.replace('_', ' ')}
                                                </div>
                                            </div>

                                            <div style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(2, 1fr)',
                                                gap: '24px',
                                                marginBottom: '24px'
                                            }}>
                                                <div>
                                                    <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '8px' }}>
                                                        Titre du stage
                                                    </Text>
                                                    <Text style={{ color: 'white', fontSize: '1.1em', fontWeight: '500' }}>
                                                        {internshipInfo.titre}
                                                    </Text>
                                                </div>

                                                <div>
                                                    <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '8px' }}>
                                                        Entreprise
                                                    </Text>
                                                    <Text style={{ color: 'white', fontSize: '1.1em', fontWeight: '500' }}>
                                                        {internshipInfo.entreprise}
                                                    </Text>
                                                </div>

                                                <div>
                                                    <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '8px' }}>
                                                        Période
                                                    </Text>
                                                    <Text style={{ color: 'white', fontSize: '1.1em', fontWeight: '500' }}>
                                                        Du {format(new Date(internshipInfo.date_debut), 'dd/MM/yyyy', { locale: fr })} {' '}
                                                        au {format(new Date(internshipInfo.date_fin), 'dd/MM/yyyy', { locale: fr })}
                                                    </Text>
                                                </div>

                                                <div>
                                                    <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '8px' }}>
                                                        Durée
                                                    </Text>
                                                    <Text style={{ color: 'white', fontSize: '1.1em', fontWeight: '500' }}>
                                                        {differenceInDays(new Date(internshipInfo.date_fin), new Date(internshipInfo.date_debut))} jours
                                                    </Text>
                                                </div>
                                            </div>

                                            <Divider style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '24px 0' }} />

                                            <div style={{ marginBottom: '24px' }}>
                                                <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '8px' }}>
                                                    Description
                                                </Text>
                                                <Text style={{ color: 'white', fontSize: '1.1em', lineHeight: '1.6' }}>
                                                    {internshipInfo.description}
                                                </Text>
                                            </div>

                                            <div style={{
                                                background: 'rgba(255,255,255,0.05)',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                marginTop: '24px'
                                            }}>
                                                <Title level={4} style={{ color: 'white', marginBottom: '16px' }}>
                                                    Contacts
                                                </Title>
                                                <div style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: 'repeat(2, 1fr)',
                                                    gap: '16px'
                                                }}>
                                                    <div>
                                                        <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '4px' }}>
                                                            Superviseur externe
                                                        </Text>
                                                        <Text style={{ color: 'white' }}>
                                                            {internshipInfo.superviseur_externe}
                                                        </Text>
                                                    </div>
                                                    <div>
                                                        <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '4px' }}>
                                                            Contact
                                                        </Text>
                                                        <Text style={{ color: 'white' }}>
                                                            {internshipInfo.contact_nom}
                                                        </Text>
                                                    </div>
                                                    <div>
                                                        <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '4px' }}>
                                                            Email
                                                        </Text>
                                                        <Text style={{ color: 'white' }}>
                                                            {internshipInfo.contact_email}
                                                        </Text>
                                                    </div>
                                                    <div>
                                                        <Text style={{ color: 'rgba(255,255,255,0.65)', display: 'block', marginBottom: '4px' }}>
                                                            Téléphone
                                                        </Text>
                                                        <Text style={{ color: 'white' }}>
                                                            {internshipInfo.contact_telephone}
                                                        </Text>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="no-internship-container">
                                            <div className="no-internship-message">
                                                <h3>Aucun stage enregistré</h3>
                                                <p>
                                                    Vous n'avez pas encore ajouté de stage. 
                                                    Pour commencer votre parcours professionnel, 
                                                    cliquez sur "Nouvelle demande" dans le menu.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'demande' && (
                                <AddStageForm onSuccess={handleStageSubmission} />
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
                                    <div style={{
                                        background: '#002B5B',
                                        borderRadius: '12px',
                                        padding: '24px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                    }}>
                                        <Title level={3} style={{ marginBottom: '24px', color: 'white' }}>Notifications</Title>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            {notifications.map(notif => (
                                                <Card 
                                                    key={notif.id}
                                                    style={{ 
                                                        borderRadius: '8px',
                                                        backgroundColor: notif.read ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)',
                                                        borderColor: notif.read ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)',
                                                    }}
                                                    bodyStyle={{
                                                        padding: '16px',
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                        <CheckCircleOutlined style={{ 
                                                            color: 'white',
                                                            fontSize: '20px',
                                                            marginTop: '4px'
                                                        }} />
                                                        <div>
                                                            <Title level={5} style={{ 
                                                                margin: '0 0 8px 0',
                                                                color: 'white'
                                                            }}>
                                                                {notif.message}
                                                            </Title>
                                                            <Text style={{ 
                                                                color: 'rgba(255,255,255,0.85)',
                                                                display: 'block',
                                                                marginBottom: '8px'
                                                            }}>
                                                                {notif.description}
                                                            </Text>
                                                            <Text style={{ 
                                                                color: 'rgba(255,255,255,0.5)',
                                                                fontSize: '0.9em'
                                                            }}>
                                                                {format(notif.date, 'dd/MM/yyyy HH:mm', { locale: fr })}
                                                            </Text>
                                                        </div>
                                                    </div>
                                                </Card>
                                            ))}
                                            {notifications.length === 0 && (
                                                <Text style={{ 
                                                    textAlign: 'center', 
                                                    padding: '24px',
                                                    color: 'rgba(255,255,255,0.65)'
                                                }}>
                                                    Aucune notification pour le moment
                                                </Text>
                                            )}
                                        </div>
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
                                    <div style={{
                                        background: 'linear-gradient(135deg, #002B5B 0%, #001F3F 100%)',
                                        borderRadius: '20px',
                                        padding: '60px 40px',
                                        textAlign: 'center',
                                        maxWidth: '800px',
                                        margin: '0 auto',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
                                            animation: 'pulse 2s infinite'
                                        }} />
                                        
                                        <Title level={2} style={{ 
                                            color: 'white',
                                            marginBottom: '30px',
                                            fontSize: '2.5em',
                                            textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                        }}>
                                            🚧 Messagerie en cours de développement 🚧
                                        </Title>
                                        
                                        <Text style={{ 
                                            color: 'rgba(255,255,255,0.8)',
                                            fontSize: '1.2em',
                                            maxWidth: '600px',
                                            margin: '0 auto',
                                            lineHeight: '1.6'
                                        }}>
                                            Notre équipe travaille activement sur cette fonctionnalité pour vous offrir 
                                            une expérience de communication optimale. Revenez bientôt pour découvrir 
                                            toutes les nouvelles fonctionnalités ! 🌟
                                        </Text>

                                        <div style={{
                                            display: 'flex',
                                            gap: '20px',
                                            justifyContent: 'center',
                                            marginTop: '40px'
                                        }}>
                                            {['⚡', '🔧', '💡'].map((emoji, index) => (
                                                <span key={index} style={{
                                                    fontSize: '2.5em',
                                                    animation: `bounce ${1 + index * 0.2}s ease-in-out infinite`,
                                                    display: 'inline-block'
                                                }}>
                                                    {emoji}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <style>
                                        {`
                                            @keyframes bounce {
                                                0%, 100% { transform: translateY(0); }
                                                50% { transform: translateY(-15px); }
                                            }

                                            @keyframes pulse {
                                                0% { opacity: 0.5; }
                                                50% { opacity: 0.8; }
                                                100% { opacity: 0.5; }
                                            }
                                        `}
                                    </style>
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
            <style>
                {`
                    .custom-notification .ant-notification-notice-message {
                        color: white !important;
                    }
                    .custom-notification .ant-notification-notice-description {
                        color: rgba(255,255,255,0.85) !important;
                    }
                    .custom-notification .ant-notification-notice-close {
                        color: rgba(255,255,255,0.65) !important;
                    }
                    .custom-notification .ant-notification-notice-close:hover {
                        color: white !important;
                    }
                    @keyframes bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-15px); }
                    }

                    @keyframes pulse {
                        0% { opacity: 0.5; }
                        50% { opacity: 0.8; }
                        100% { opacity: 0.5; }
                    }
                `}
            </style>
        </div>
    );
}

export default StudentDashboard;