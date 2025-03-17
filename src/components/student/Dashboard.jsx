import React, { useState, useEffect, useRef } from 'react';
import './Dashboard.css';
import axios from 'axios';

const API_URL = 'http://localhost:5001';

function StudentDashboard() {
    const [activeTab, setActiveTab] = useState('accueil');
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

    // Configuration d'axios avec le token
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    }, []);

    // Charger les données de l'utilisateur et du stage
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Récupérer les informations de l'étudiant depuis le localStorage
                const userData = JSON.parse(localStorage.getItem('user'));
                if (userData) {
                    setUserInfo({
                        nom: userData.lastName || '',
                        prenom: userData.firstName || '',
                        email: userData.email || '',
                        telephone: '',
                        profileImage: null
                    });
                }

                try {
                    // Récupérer les informations du stage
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
            } catch (err) {
                console.error('Erreur générale:', err);
                setError('Une erreur est survenue lors du chargement des données');
                setLoading(false);
            }
        };

        fetchData();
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
                setActiveTab('accueil');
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
            await axios.put(`${API_URL}/api/student/profile`, userInfo);
            alert('Profil mis à jour avec succès');
            
            // Rafraîchir les données utilisateur
            const userData = JSON.parse(localStorage.getItem('user'));
            if (userData) {
                setUserInfo(prev => ({
                    ...prev,
                    nom: userData.lastName,
                    prenom: userData.firstName,
                    email: userData.email
                }));
            }
        } catch (err) {
            console.error('Erreur lors de la mise à jour du profil:', err);
            alert('Une erreur est survenue lors de la mise à jour du profil');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            alert('Les mots de passe ne correspondent pas');
            return;
        }
        try {
            await axios.put(`${API_URL}/api/student/change-password`, passwords);
            alert('Mot de passe modifié avec succès');
            setPasswords({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (err) {
            console.error('Erreur lors du changement de mot de passe:', err);
            alert('Une erreur est survenue lors du changement de mot de passe');
        }
    };

    const menuItems = [
        { id: 'accueil', icon: '🏠', label: 'Accueil' },
        { id: 'ajouter', icon: '➕', label: 'Ajouter un stage' },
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
                                <h2>Bonjour {userInfo.prenom || 'Étudiant'}</h2>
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
                            {activeTab === 'accueil' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Tableau de bord</h2>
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
                                                    onClick={() => setActiveTab('ajouter')}
                                                >
                                                    Ajouter un stage
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="internship-details">
                                                <h3>Informations du stage</h3>
                                                <div className="internship-info-grid">
                                                    <div className="info-card">
                                                        <span className="info-label">Entreprise</span>
                                                        <span className="info-value">{internshipInfo.entreprise}</span>
                                                    </div>
                                                    <div className="info-card">
                                                        <span className="info-label">Date de début</span>
                                                        <span className="info-value">{internshipInfo.date_debut}</span>
                                                    </div>
                                                    <div className="info-card">
                                                        <span className="info-label">Date de fin</span>
                                                        <span className="info-value">{internshipInfo.date_fin}</span>
                                                    </div>
                                                    <div className="info-card">
                                                        <span className="info-label">Encadrant</span>
                                                        <span className="info-value">{internshipInfo.superviseur_externe}</span>
                                                    </div>
                                                </div>
                                                <div className="description-card">
                                                    <h4>Description du stage</h4>
                                                    <p>{internshipInfo.description}</p>
                                                </div>
                                            </div>

                                            <div className="dashboard-stats-grid">
                                                <div className="stat-card">
                                                    <h3>Jours Restants</h3>
                                                    <p className="stat-value">45</p>
                                                    <p className="stat-label">Durée du stage</p>
                                                </div>
                                                <div className="stat-card">
                                                    <h3>Documents</h3>
                                                    <p className="stat-value">2/4</p>
                                                    <p className="stat-label">Soumis</p>
                                                </div>
                                                <div className="stat-card">
                                                    <h3>Tâches</h3>
                                                    <p className="stat-value">8</p>
                                                    <p className="stat-label">En cours</p>
                                                </div>
                                                <div className="stat-card">
                                                    <h3>Messages</h3>
                                                    <p className="stat-value">3</p>
                                                    <p className="stat-label">Non lus</p>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {activeTab === 'ajouter' && (
                                <div className="dashboard-section fade-in">
                                    <h2>Ajouter un stage</h2>
                                    <form onSubmit={handleInternshipSubmit} className="internship-form">
                                        <div className="form-group">
                                            <label htmlFor="titre">Titre du stage</label>
                                            <input
                                                type="text"
                                                id="titre"
                                                value={internshipInfo.titre}
                                                onChange={(e) => setInternshipInfo({ ...internshipInfo, titre: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="entreprise">Entreprise</label>
                                            <input
                                                type="text"
                                                id="entreprise"
                                                value={internshipInfo.entreprise}
                                                onChange={(e) => setInternshipInfo({ ...internshipInfo, entreprise: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-section">
                                            <h3>Contact de l'entreprise</h3>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label htmlFor="contact_nom">Nom du contact</label>
                                                    <input
                                                        type="text"
                                                        id="contact_nom"
                                                        value={internshipInfo.contact_nom}
                                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, contact_nom: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label htmlFor="contact_email">Email du contact</label>
                                                    <input
                                                        type="email"
                                                        id="contact_email"
                                                        value={internshipInfo.contact_email}
                                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, contact_email: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label htmlFor="contact_telephone">Téléphone du contact</label>
                                                    <input
                                                        type="tel"
                                                        id="contact_telephone"
                                                        value={internshipInfo.contact_telephone}
                                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, contact_telephone: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="superviseur_externe">Superviseur en entreprise</label>
                                            <input
                                                type="text"
                                                id="superviseur_externe"
                                                value={internshipInfo.superviseur_externe}
                                                onChange={(e) => setInternshipInfo({ ...internshipInfo, superviseur_externe: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="date_debut">Date de début</label>
                                            <input
                                                type="date"
                                                id="date_debut"
                                                value={internshipInfo.date_debut}
                                                onChange={(e) => setInternshipInfo({ ...internshipInfo, date_debut: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="date_fin">Date de fin</label>
                                            <input
                                                type="date"
                                                id="date_fin"
                                                value={internshipInfo.date_fin}
                                                onChange={(e) => setInternshipInfo({ ...internshipInfo, date_fin: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="description">Description du stage</label>
                                            <textarea
                                                id="description"
                                                value={internshipInfo.description}
                                                onChange={(e) => setInternshipInfo({ ...internshipInfo, description: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <button type="submit" className="submit-button">
                                            Enregistrer
                                        </button>
                                    </form>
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