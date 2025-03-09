   // src/api/userService.js
   import api from './config';

   const userService = {
     // Récupérer tous les utilisateurs
     getAll: async () => {
       try {
         const response = await api.get('/api/users');
         return response.data;
       } catch (error) {
         console.error('Erreur lors de la récupération des utilisateurs:', error);
         throw error;
       }
     },

     // Récupérer un utilisateur par ID
     getById: async (id) => {
       try {
         const response = await api.get(`/api/users/${id}`);
         return response.data;
       } catch (error) {
         console.error(`Erreur lors de la récupération de l'utilisateur ${id}:`, error);
         throw error;
       }
     },

     // Créer un nouvel utilisateur
     create: async (userData) => {
       try {
         const response = await api.post('/api/users', userData);
         return response.data;
       } catch (error) {
         console.error('Erreur lors de la création d\'un utilisateur:', error);
         throw error;
       }
     },

     // Mettre à jour un utilisateur
     update: async (id, userData) => {
       try {
         const response = await api.put(`/api/users/${id}`, userData);
         return response.data;
       } catch (error) {
         console.error(`Erreur lors de la mise à jour de l'utilisateur ${id}:`, error);
         throw error;
       }
     },

     // Supprimer un utilisateur
     delete: async (id) => {
       try {
         const response = await api.delete(`/api/users/${id}`);
         return response.data;
       } catch (error) {
         console.error(`Erreur lors de la suppression de l'utilisateur ${id}:`, error);
         throw error;
       }
     }
   };

   export default userService;