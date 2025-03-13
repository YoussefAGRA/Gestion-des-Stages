import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StagesList() {
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchStages();
  }, []);

  const fetchStages = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/admin/stages', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setStages(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des stages:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stages-list">
      <div className="stages-header">
        <h2>Liste des Stages</h2>
        <div className="stages-filters">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">Tous les stages</option>
            <option value="pending">En attente de validation</option>
            <option value="validated">Validés</option>
            <option value="completed">Terminés</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Chargement...</div>
      ) : (
        <div className="stages-grid">
          {stages.map(stage => (
            <div key={stage.id} className="stage-card">
              <div className="stage-info">
                <h3>{stage.student.firstName} {stage.student.lastName}</h3>
                <p>Filière: {stage.student.filiere}</p>
                <p>Encadrant: {stage.supervisor?.name || 'Non assigné'}</p>
                <p>Statut: {stage.status}</p>
              </div>
              <div className="stage-actions">
                <button onClick={() => handleViewDetails(stage.id)}>
                  Voir détails
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StagesList; 