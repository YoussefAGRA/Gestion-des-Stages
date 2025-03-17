import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './HistoriqueDemandes.css';

const HistoriqueDemandes = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDemandes();
    }, []);

    const fetchDemandes = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                'http://localhost:5001/api/demandes-encadrement/etudiant',
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            setDemandes(response.data);
        } catch (error) {
            setError('Erreur lors de la récupération des demandes');
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'en_attente':
                return '#f59e0b';
            case 'assignee':
                return '#3b82f6';
            case 'acceptee':
                return '#10b981';
            case 'refusee':
                return '#ef4444';
            default:
                return '#6b7280';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'en_attente':
                return 'En attente';
            case 'assignee':
                return 'Assignée';
            case 'acceptee':
                return 'Acceptée';
            case 'refusee':
                return 'Refusée';
            default:
                return status;
        }
    };

    if (loading) {
        return <div className="loading">Chargement des demandes...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    return (
        <div className="historique-demandes">
            <h2>Historique des Demandes d'Encadrement</h2>
            
            {demandes.length === 0 ? (
                <div className="no-demandes">
                    <p>Aucune demande d'encadrement soumise pour le moment.</p>
                </div>
            ) : (
                <div className="demandes-list">
                    {demandes.map((demande) => (
                        <div key={demande.id} className="demande-card">
                            <div className="demande-header">
                                <span 
                                    className="status-badge"
                                    style={{ backgroundColor: getStatusColor(demande.status) }}
                                >
                                    {getStatusText(demande.status)}
                                </span>
                                <span className="date">
                                    {format(new Date(demande.created_at), 'dd MMMM yyyy', { locale: fr })}
                                </span>
                            </div>
                            
                            <div className="demande-content">
                                <p className="description">{demande.description}</p>
                                
                                {demande.professeur_nom && (
                                    <div className="professeur-info">
                                        <strong>Professeur assigné :</strong> {demande.professeur_nom}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HistoriqueDemandes; 