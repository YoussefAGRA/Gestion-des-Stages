import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const API_URL = 'http://localhost:5001';

function AdminDashboard() {
    const [stages, setStages] = useState([]);
    const [professeurs, setProfesseurs] = useState([]);
    const [etudiants, setEtudiants] = useState([]);
    const [statistiques, setStatistiques] = useState({
        totalStages: 0,
        stagesEnCours: 0,
        stagesValides: 0,
        stagesRefuses: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('demandes');
    const [sendingInProgress, setSendingInProgress] = useState({});

    // Configuration d'axios avec le token
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Vérifier le token
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Non authentifié');
            }

            // Configuration d'axios
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            // Récupérer les données en parallèle
            // Modifier cette partie pour récupérer depuis la table stages au lieu de demandes_stage
            const [stagesResponse, professeursResponse, etudiantsResponse] = await Promise.all([
                axios.get(`${API_URL}/api/admin/stages`), // Changement de /api/stages à /api/admin/stages
                axios.get(`${API_URL}/api/admin/professeurs`),
                axios.get(`${API_URL}/api/admin/etudiants`)
            ]);

            setStages(stagesResponse.data);
            setProfesseurs(professeursResponse.data);
            setEtudiants(etudiantsResponse.data);

            // Calculer les statistiques
            const totalStages = stagesResponse.data.length;
            const stagesEnCours = stagesResponse.data.filter(stage => stage.statut === 'en_attente_admin').length;
            const stagesValides = stagesResponse.data.filter(stage => stage.statut === 'valide').length;
            const stagesRefuses = stagesResponse.data.filter(stage => stage.statut === 'refuse').length;

            setStatistiques({
                totalStages,
                stagesEnCours,
                stagesValides,
                stagesRefuses
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des données:', error);
            setError(
                error.response?.data?.message ||
                'Erreur de connexion au serveur. Veuillez vérifier que le serveur est en cours d\'exécution.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSendStage = async (stageId, superviseurId) => {
        if (!superviseurId) {
            alert('Aucun superviseur n\'est assigné à cette demande');
            return;
        }
    
        try {
            setSendingInProgress({
                ...sendingInProgress,
                [stageId]: true
            });
            
            // Trouver toutes les données du stage actuel
            const stage = stages.find(s => s.id === stageId);
            if (!stage) {
                throw new Error('Stage non trouvé');
            }
            
            // Récupérer les informations de l'étudiant
            const etudiant = etudiants.find(e => e.id === stage.etudiant_id);
            if (!etudiant) {
                throw new Error('Étudiant non trouvé');
            }
            
            // Préparer toutes les données nécessaires pour la table demandes_stage
            const payload = {
                // Données d'identification
                stage_id: stageId,
                etudiant_id: stage.etudiant_id,
                enseignant_id: superviseurId,
                
                // Données du stage
                titre: stage.titre || "Stage d'observation",
                entreprise: stage.entreprise,
                superviseur_externe: stage.superviseur_externe,
                date_debut: stage.date_debut,
                date_fin: stage.date_fin,
                description: stage.description || "Description non fournie",
                
                // Données de contact (à adapter selon votre structure)
                contact_nom: stage.contact_nom || etudiant.nom,
                contact_email: stage.contact_email || etudiant.email,
                contact_telephone: stage.contact_telephone || "Non fourni",
                
                // Statut initial dans demandes_stage
                statut: 'assignée'
            };
            
            console.log('Envoi des données complètes:', payload);
            
            const response = await axios.post(
                `${API_URL}/api/admin/transferer-stage`, 
                payload
            );
            
            console.log('Réponse du serveur:', response.data);
    
            // Mettre à jour la liste des stages localement
            setStages(stages.map(s =>
                s.id === stageId
                    ? { ...s, statut: 'en_attente_enseignant', superviseur_id: superviseurId }
                    : s
            ));
    
            alert('Demande envoyée au professeur avec succès');
        } catch (error) {
            console.error('Erreur lors de l\'envoi:', error);
            
            let errorMessage = 'Erreur lors de l\'envoi de la demande.';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (typeof error.response?.data === 'string') {
                errorMessage = error.response.data;
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            alert(errorMessage);
        } finally {
            setSendingInProgress({
                ...sendingInProgress,
                [stageId]: false
            });
        }
    };

    // Définir les éléments du menu
    const menuItems = [
        { id: 'demandes', icon: '📋', label: 'Demandes de stage' },
        { id: 'etudiants', icon: '👨‍🎓', label: 'Étudiants' },
        { id: 'professeurs', icon: '👨‍🏫', label: 'Professeurs' },
        { id: 'statistiques', icon: '📊', label: 'Statistiques' }
    ];

    // Rendu des statistiques
    const renderStatistiques = () => {
        return (
            <div className="dashboard-section">
                <h2>Statistiques</h2>
                <div className="stats-grid">
                    <div className="stat-card">
                        <h3>Total des stages</h3>
                        <p className="stat-number">{statistiques.totalStages}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Stages en cours</h3>
                        <p className="stat-number">{statistiques.stagesEnCours}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Stages validés</h3>
                        <p className="stat-number">{statistiques.stagesValides}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Stages refusés</h3>
                        <p className="stat-number">{statistiques.stagesRefuses}</p>
                    </div>
                </div>
            </div>
        );
    };

    // Rendu des étudiants
    const renderEtudiants = () => {
        return (
            <div className="dashboard-section">
                <h2>Liste des étudiants</h2>
                {etudiants.length === 0 ? (
                    <div className="empty-state">
                        <p>Aucun étudiant n'est inscrit pour le moment.</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Nom</th>
                                    <th>Prénom</th>
                                    <th>Email</th>
                                    <th>Filière</th>
                                    <th>Niveau</th>
                                </tr>
                            </thead>
                            <tbody>
                                {etudiants.map(etudiant => (
                                    <tr key={etudiant.id}>
                                        <td>{etudiant.nom}</td>
                                        <td>{etudiant.prenom}</td>
                                        <td>{etudiant.email}</td>
                                        <td>{etudiant.filiere || 'Non assigné'}</td>
                                        <td>{etudiant.niveau || 'Non assigné'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        );
    };

    // Rendu des professeurs
    const renderProfesseurs = () => {
        return (
            <div className="dashboard-section">
                <h2>Liste des professeurs</h2>
                {professeurs.length === 0 ? (
                    <div className="empty-state">
                        <p>Aucun professeur n'est inscrit pour le moment.</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Nom</th>
                                    <th>Prénom</th>
                                    <th>Email</th>
                                    <th>Département</th>
                                    <th>Stages supervisés</th>
                                </tr>
                            </thead>
                            <tbody>
                                {professeurs.map(prof => (
                                    <tr key={prof.id}>
                                        <td>{prof.nom}</td>
                                        <td>{prof.prenom}</td>
                                        <td>{prof.email}</td>
                                        <td>{prof.departement || 'Non assigné'}</td>
                                        <td>{prof.nombre_stages || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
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
                            <h2>Bienvenue Admin</h2>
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
                        {activeTab === 'demandes' && (
                            <div className="dashboard-section">
                                <h2>Demandes de stage</h2>
                                {stages.length === 0 ? (
                                    <div className="empty-state">
                                        <p>Aucune demande de stage n'a été soumise pour le moment.</p>
                                    </div>
                                ) : (
                                    <div className="demandes-list">
                                        {stages.map(stage => (
                                            <div key={stage.id} className="demande-card">
                                                <div className="demande-header">
                                                    <h3>{stage.titre || 'Stage d\'observation'}</h3>
                                                    <span className={`status-badge ${stage.statut}`}>
                                                        {stage.statut === 'valide' ? 'Validé' :
                                                            stage.statut === 'refuse' ? 'Refusé' :
                                                                stage.statut === 'en_attente_enseignant' ? 'Envoyé au professeur' :
                                                                    'En attente'}
                                                    </span>
                                                </div>
                                                <div className="demande-info">
                                                    <div className="info-group">
                                                        <label>Étudiant :</label>
                                                        <span>
                                                            {etudiants.find(e => e.id === stage.etudiant_id)?.prenom || ''} {etudiants.find(e => e.id === stage.etudiant_id)?.nom || ''}
                                                        </span>
                                                    </div>
                                                    <div className="info-group">
                                                        <label>Email :</label>
                                                        <span>{etudiants.find(e => e.id === stage.etudiant_id)?.email || ''}</span>
                                                    </div>
                                                    <div className="info-group">
                                                        <label>Entreprise :</label>
                                                        <span>{stage.entreprise}</span>
                                                    </div>
                                                    <div className="info-group">
                                                        <label>Période :</label>
                                                        <span>
                                                            {new Date(stage.date_debut).toLocaleDateString()} - {new Date(stage.date_fin).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <div className="info-group">
                                                        <label>Superviseur externe :</label>
                                                        <span>{stage.superviseur_externe}</span>
                                                    </div>
                                                    <div className="info-group">
                                                        <label>Superviseur académique :</label>
                                                        <div className="supervisor-select">
                                                            <select
                                                                value={stage.superviseur_id || ''}
                                                                onChange={(e) => {
                                                                    const superviseurId = e.target.value ? parseInt(e.target.value) : null;
                                                                    setStages(stages.map(s =>
                                                                        s.id === stage.id
                                                                            ? { ...s, superviseur_id: superviseurId }
                                                                            : s
                                                                    ));
                                                                }}
                                                                disabled={stage.statut !== 'en_attente_admin'}
                                                            >
                                                                <option value="">Sélectionner un superviseur</option>
                                                                {professeurs.map(prof => (
                                                                    <option key={prof.id} value={prof.id}>
                                                                        {prof.nom} {prof.prenom} ({prof.departement || 'N/A'})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div className="assign-professor">
                                                        <button
                                                            className="assign-button"
                                                            onClick={() => handleSendStage(stage.id, stage.superviseur_id)}
                                                            disabled={!stage.superviseur_id || sendingInProgress[stage.id]}
                                                        >
                                                            {sendingInProgress[stage.id] ? 'Envoi...' : 'Envoyer'}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        {activeTab === 'etudiants' && renderEtudiants()}
                        {activeTab === 'professeurs' && renderProfesseurs()}
                        {activeTab === 'statistiques' && renderStatistiques()}
                    </main>
                </>
            )}
        </div>
    );
}

export default AdminDashboard;