import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StagesManagement() {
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

  const handleStatusChange = async (stageId, newStatus) => {
    try {
      await axios.put(`http://localhost:5001/api/admin/stages/${stageId}/status`, {
        status: newStatus
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchStages();
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    }
  };

  const filteredStages = stages.filter(stage => {
    if (filter === 'all') return true;
    return stage.status === filter;
  });

  return (
    <div className="stages-management">
      <div className="filters">
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">Tous les stages</option>
          <option value="pending">En attente</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Terminés</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Chargement...</div>
      ) : (
        <div className="stages-grid">
          {filteredStages.map(stage => (
            <div key={stage.id} className="stage-card">
              <div className="stage-header">
                <h3>{stage.student.firstName} {stage.student.lastName}</h3>
                <span className={`status-badge ${stage.status}`}>
                  {stage.status}
                </span>
              </div>
              
              <div className="stage-info">
                <p><strong>Filière:</strong> {stage.student.filiere}</p>
                <p><strong>Entreprise:</strong> {stage.company}</p>
                <p><strong>Encadrant:</strong> {stage.supervisor?.name || 'Non assigné'}</p>
                <p><strong>Date début:</strong> {new Date(stage.startDate).toLocaleDateString()}</p>
                <p><strong>Date fin:</strong> {new Date(stage.endDate).toLocaleDateString()}</p>
              </div>

              <div className="stage-actions">
                <select
                  value={stage.status}
                  onChange={(e) => handleStatusChange(stage.id, e.target.value)}
                  className="status-select"
                >
                  <option value="pending">En attente</option>
                  <option value="in_progress">En cours</option>
                  <option value="completed">Terminé</option>
                </select>
                <button onClick={() => window.open(stage.reportUrl, '_blank')}>
                  Voir le rapport
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StagesManagement; 