import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function StudentDashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [stageInfo, setStageInfo] = useState(null);
    const [uploadedFiles, setUploadedFiles] = useState({});
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!user || !token) {
            navigate('/login');
            return;
        }

        fetchStageInfo();
        fetchNotifications();
    }, []);

    const fetchStageInfo = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/student/stage/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStageInfo(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des informations du stage:', error);
        }
    };

    const fetchNotifications = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/student/notifications/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des notifications:', error);
        }
    };

    const handleStageSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');

        try {
            const formData = new FormData(e.target);
            const stageData = {
                titre: formData.get('titre'),
                entreprise: formData.get('entreprise'),
                superviseur_externe: formData.get('superviseur_externe'),
                date_debut: formData.get('date_debut'),
                date_fin: formData.get('date_fin'),
                description: formData.get('description')
            };

            await axios.post('http://localhost:5000/api/student/stage', stageData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSuccessMessage('Informations du stage enregistrées avec succès');
            fetchStageInfo();
        } catch (error) {
            setError(error.response?.data?.message || 'Erreur lors de la soumission du stage');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (type, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('type_document', type);

        try {
            const response = await axios.post('http://localhost:5000/api/student/documents', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setUploadedFiles(prev => ({
                ...prev,
                [type]: response.data.filePath
            }));
            setSuccessMessage('Document téléchargé avec succès');
        } catch (error) {
            setError(error.response?.data?.message || 'Erreur lors du téléchargement du document');
        }
    };

    return (
        <div className="student-dashboard">
            <div className="dashboard-nav">
                <button 
                    className={activeTab === 'overview' ? 'active' : ''} 
                    onClick={() => setActiveTab('overview')}
                >
                    Aperçu
                </button>
                <button 
                    className={activeTab === 'stage-info' ? 'active' : ''} 
                    onClick={() => setActiveTab('stage-info')}
                >
                    Informations du stage
                </button>
                <button 
                    className={activeTab === 'documents' ? 'active' : ''} 
                    onClick={() => setActiveTab('documents')}
                >
                    Documents
                </button>
                <button 
                    className={activeTab === 'notifications' ? 'active' : ''} 
                    onClick={() => setActiveTab('notifications')}
                >
                    Notifications
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}
            {successMessage && <div className="success-message">{successMessage}</div>}

            {activeTab === 'overview' && (
                <div className="status-cards">
                    <div className="status-card">
                        <h3>État du stage</h3>
                        <p>{stageInfo?.statut || 'Non soumis'}</p>
                    </div>
                    <div className="status-card">
                        <h3>Documents requis</h3>
                        <ul>
                            <li className={uploadedFiles.cv ? 'uploaded' : ''}>CV</li>
                            <li className={uploadedFiles.lettre_motivation ? 'uploaded' : ''}>Lettre de motivation</li>
                            <li className={uploadedFiles.convention ? 'uploaded' : ''}>Convention de stage</li>
                        </ul>
                    </div>
                </div>
            )}

            {activeTab === 'stage-info' && (
                <form onSubmit={handleStageSubmit} className="stage-info-form">
                    <div className="form-group">
                        <label>Titre du stage</label>
                        <input 
                            type="text" 
                            name="titre" 
                            required 
                            defaultValue={stageInfo?.titre}
                        />
                    </div>
                    <div className="form-group">
                        <label>Entreprise</label>
                        <input 
                            type="text" 
                            name="entreprise" 
                            required 
                            defaultValue={stageInfo?.entreprise}
                        />
                    </div>
                    <div className="form-group">
                        <label>Superviseur externe</label>
                        <input 
                            type="text" 
                            name="superviseur_externe" 
                            required 
                            defaultValue={stageInfo?.superviseur_externe}
                        />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Date de début</label>
                            <input 
                                type="date" 
                                name="date_debut" 
                                required 
                                defaultValue={stageInfo?.date_debut}
                            />
                        </div>
                        <div className="form-group">
                            <label>Date de fin</label>
                            <input 
                                type="date" 
                                name="date_fin" 
                                required 
                                defaultValue={stageInfo?.date_fin}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea 
                            name="description" 
                            required 
                            defaultValue={stageInfo?.description}
                        />
                    </div>
                    <button type="submit" disabled={loading}>
                        {loading ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                </form>
            )}

            {activeTab === 'documents' && (
                <div className="document-upload-grid">
                    <div className="document-card">
                        <h3>CV</h3>
                        <input 
                            type="file" 
                            onChange={(e) => handleFileUpload('cv', e.target.files[0])} 
                        />
                    </div>
                    <div className="document-card">
                        <h3>Lettre de motivation</h3>
                        <input 
                            type="file" 
                            onChange={(e) => handleFileUpload('lettre_motivation', e.target.files[0])} 
                        />
                    </div>
                    <div className="document-card">
                        <h3>Convention de stage</h3>
                        <input 
                            type="file" 
                            onChange={(e) => handleFileUpload('convention', e.target.files[0])} 
                        />
                    </div>
                </div>
            )}

            {activeTab === 'notifications' && (
                <div className="notifications-list">
                    {notifications.map(notification => (
                        <div key={notification.id} className={`notification ${!notification.lu ? 'unread' : ''}`}>
                            <div className="notification-header">
                                <span className="notification-type">{notification.type_notification}</span>
                                <span className="notification-date">
                                    {new Date(notification.date_creation).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="notification-message">{notification.message}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default StudentDashboard; 