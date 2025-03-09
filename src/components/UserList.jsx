   // src/components/UserList.jsx
   import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
   import userService from '../api/userService';

   function UserList() {
     const queryClient = useQueryClient();
     
     // Récupération des utilisateurs
     const { data: users, isLoading, error } = useQuery({
       queryKey: ['users'],
       queryFn: userService.getAll
     });
     
     // Mutation pour supprimer un utilisateur
     const deleteUserMutation = useMutation({
       mutationFn: (id) => userService.delete(id),
       onSuccess: () => {
         // Invalider et rafraîchir les données après suppression
         queryClient.invalidateQueries({ queryKey: ['users'] });
       }
     });

     const handleDeleteUser = (id) => {
       deleteUserMutation.mutate(id);
     };

     if (isLoading) return <p>Chargement...</p>;
     if (error) return <p>Erreur: {error.message}</p>;

     return (
       <div>
         <h2>Liste des Utilisateurs</h2>
         <ul>
           {users?.map(user => (
             <li key={user.id}>
               {user.name} - {user.email}
               <button onClick={() => handleDeleteUser(user.id)}>Supprimer</button>
             </li>
           ))}
         </ul>
       </div>
     );
   }

   export default UserList;