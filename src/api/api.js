import axios from 'axios';

// Création d'une instance axios avec l'URL de base de l'API
const API = axios.create({
  baseURL: 'http://localhost:5001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur pour ajouter le token d'authentification aux requêtes
API.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Service API avec toutes les fonctions pour interagir avec le backend
const ApiService = {
  // Vérifier la connexion à la base de données
  checkDatabase: async () => {
    try {
      const response = await API.get('/check-db');
      return response.data;
    } catch (error) {
      console.error('Erreur de connexion à la base de données:', error);
      throw error;
    }
  },
  
  // Services pour les utilisateurs
  users: {
    getAll: async () => {
      try {
        const response = await API.get('/users');
        return response.data;
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        throw error;
      }
    },
    
    getById: async (id) => {
      try {
        const response = await API.get(`/users/${id}`);
        return response.data;
      } catch (error) {
        console.error(`Erreur lors de la récupération de l'utilisateur ${id}:`, error);
        throw error;
      }
    },
    
    create: async (userData) => {
      try {
        const response = await API.post('/users', userData);
        return response.data;
      } catch (error) {
        console.error('Erreur lors de la création de l\'utilisateur:', error);
        throw error;
      }
    },
    
    update: async (id, userData) => {
      try {
        const response = await API.put(`/users/${id}`, userData);
        return response.data;
      } catch (error) {
        console.error(`Erreur lors de la mise à jour de l'utilisateur ${id}:`, error);
        throw error;
      }
    },
    
    delete: async (id) => {
      try {
        const response = await API.delete(`/users/${id}`);
        return response.data;
      } catch (error) {
        console.error(`Erreur lors de la suppression de l'utilisateur ${id}:`, error);
        throw error;
      }
    }
  }
  
  // Ajoutez d'autres services ici selon vos besoins (stages, entreprises, etc.)
};

export default ApiService;