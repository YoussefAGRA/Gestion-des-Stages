import React, { useState } from 'react';
import api from '../api/config';

function ApiTest() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);

  // Test de connexion basique
  const testConnection = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Test de connexion à:', import.meta.env.VITE_API_URL);
      const response = await api.get('/api/health');
      console.log('Réponse reçue:', response);
      setResults(prev => ({ ...prev, connection: response.data }));
    } catch (err) {
      console.error('Erreur détaillée:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError(`Erreur de connexion: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test d'authentification
  const testAuth = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Test d\'authentification...');
      const response = await api.post('/api/auth/login', {
        email: 'test@test.com',
        password: 'test123'
      });
      console.log('Réponse d\'authentification:', response);
      setToken(response.data.token); // Stocker le token
      setResults(prev => ({ ...prev, auth: response.data }));
    } catch (err) {
      console.error('Erreur d\'authentification détaillée:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError(`Erreur d'authentification: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test de récupération des données protégées
  const testProtectedRoute = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!token) {
        throw new Error('Veuillez vous authentifier d\'abord');
      }
      console.log('Test de route protégée avec token:', token);
      const response = await api.get('/api/protected-route', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('Réponse route protégée:', response);
      setResults(prev => ({ ...prev, protected: response.data }));
    } catch (err) {
      console.error('Erreur route protégée détaillée:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError(`Erreur route protégée: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Tests API</h2>
      
      <div className="space-y-4">
        <div>
          <p className="text-gray-600 mb-2">URL de l'API: {import.meta.env.VITE_API_URL}</p>
          <button
            onClick={testConnection}
            className="bg-blue-500 text-white px-4 py-2 rounded"
            disabled={loading}
          >
            Tester la Connexion
          </button>
          {results.connection && (
            <pre className="mt-2 p-2 bg-gray-100 rounded">
              {JSON.stringify(results.connection, null, 2)}
            </pre>
          )}
        </div>

        <div>
          <button
            onClick={testAuth}
            className="bg-green-500 text-white px-4 py-2 rounded"
            disabled={loading}
          >
            Tester l'Authentification
          </button>
          {results.auth && (
            <pre className="mt-2 p-2 bg-gray-100 rounded">
              {JSON.stringify(results.auth, null, 2)}
            </pre>
          )}
        </div>

        <div>
          <button
            onClick={testProtectedRoute}
            className={`${token ? 'bg-purple-500' : 'bg-gray-400'} text-white px-4 py-2 rounded`}
            disabled={loading || !token}
          >
            Tester Route Protégée {!token && '(Authentifiez-vous d\'abord)'}
          </button>
          {results.protected && (
            <pre className="mt-2 p-2 bg-gray-100 rounded">
              {JSON.stringify(results.protected, null, 2)}
            </pre>
          )}
        </div>

        {loading && (
          <div className="text-blue-500">Chargement en cours...</div>
        )}

        {error && (
          <div className="text-red-500 p-2 bg-red-100 rounded">
            {error}
          </div>
        )}

        {token && (
          <div className="text-green-500 p-2 bg-green-100 rounded">
            Token actif : {token.substring(0, 10)}...
          </div>
        )}
      </div>
    </div>
  );
}

export default ApiTest; 