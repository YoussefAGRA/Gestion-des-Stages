import React, { useState } from 'react';
import './Dashboard.css';

function StudentDashboard() {
    const [activeTab, setActiveTab] = useState('accueil');
    const [internshipInfo, setInternshipInfo] = useState({
        entreprise: '',
        dateDebut: '',
        dateFin: '',
        superviseur: '',
        description: ''
    });
    const [hasInternship, setHasInternship] = useState(false);

    const [userInfo, setUserInfo] = useState({
        nom: 'SABIR',
        prenom: 'Mohammed',
        email: 'sabir.mohammed@example.com',
        telephone: '+212 6XX-XXXXXX',
        profileImage: null
    });

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleInternshipSubmit = (e) => {
        e.preventDefault();
        console.log('Internship info submitted:', internshipInfo);
        setHasInternship(true);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        const fileType = e.target.name;
        console.log(`Uploading ${fileType}:`, file);
    };

    const handleProfileImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUserInfo(prev => ({
                    ...prev,
                    profileImage: reader.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUserInfoSubmit = (e) => {
        e.preventDefault();
        console.log('User info updated:', userInfo);
        // Here you would typically make an API call to update the user information
    };

    const handlePasswordChange = (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            alert('Les mots de passe ne correspondent pas');
            return;
        }
        console.log('Password change requested');
        // Here you would typically make an API call to update the password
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
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="user-profile">
                        <div className="profile-image">
                            <ProfileImage />
                        </div>
                        <h2>Bonjour {userInfo.prenom}</h2>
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
                                        <h3>Aucun stage enregistré</h3>
                                        <p>Vous n'avez pas encore ajouté de stage. Commencez par ajouter les informations de votre stage.</p>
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
                                                <span className="info-value">{internshipInfo.dateDebut}</span>
                                            </div>
                                            <div className="info-card">
                                                <span className="info-label">Date de fin</span>
                                                <span className="info-value">{internshipInfo.dateFin}</span>
                                            </div>
                                            <div className="info-card">
                                                <span className="info-label">Superviseur</span>
                                                <span className="info-value">{internshipInfo.superviseur}</span>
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
                                    <label htmlFor="entreprise">Entreprise</label>
                                    <input
                                        type="text"
                                        id="entreprise"
                                        value={internshipInfo.entreprise}
                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, entreprise: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="dateDebut">Date de début</label>
                                    <input
                                        type="date"
                                        id="dateDebut"
                                        value={internshipInfo.dateDebut}
                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, dateDebut: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="dateFin">Date de fin</label>
                                    <input
                                        type="date"
                                        id="dateFin"
                                        value={internshipInfo.dateFin}
                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, dateFin: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="superviseur">Superviseur</label>
                                    <input
                                        type="text"
                                        id="superviseur"
                                        value={internshipInfo.superviseur}
                                        onChange={(e) => setInternshipInfo({ ...internshipInfo, superviseur: e.target.value })}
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
                                            onChange={handleFileUpload}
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
                                            onChange={handleFileUpload}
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
                                            onChange={handleFileUpload}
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
                                            onChange={handleFileUpload}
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
        </div>
    );
}

export default StudentDashboard; 