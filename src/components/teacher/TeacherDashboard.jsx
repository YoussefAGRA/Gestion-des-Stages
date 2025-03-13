import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './TeacherDashboard.css';

function TeacherDashboard() {
  const location = useLocation();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    // Récupérer le nom soit depuis l'état de navigation, soit depuis le localStorage
    if (location.state?.userName) {
      setUserName(location.state.userName);
    } else {
      const user = JSON.parse(localStorage.getItem('user'));
      setUserName(user?.firstName || '');
    }
  }, [location]);

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h1>Bonjour Professeur {userName} 👋</h1>
        <p>Bienvenue dans votre espace enseignant</p>
      </div>
      {/* Reste du contenu du dashboard */}
    </div>
  );
}

export default TeacherDashboard; 