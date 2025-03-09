// src/components/ApiStatus.jsx
import { useState, useEffect } from 'react';
import api from '../api/config';

function ApiStatus() {
  const [status, setStatus] = useState('Vérification...');

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const response = await api.get('/api/check-db');
        setStatus(`Connecté à la base de données: ${response.data.database}`);
      } catch (error) {
        setStatus('Impossible de se connecter à l\'API');
      }
    };

    checkApiStatus();
  }, []);

  return (
    <div className="api-status">
      Statut de l'API: {status}
    </div>
  );
}

export default ApiStatus;