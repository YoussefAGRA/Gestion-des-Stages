import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';
import StagesManagement from './StagesManagement';
import TeacherAssignment from './TeacherAssignment';
import DocumentsManagement from './DocumentsManagement';
import NotificationsCenter from './NotificationsCenter';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stages');
  const [userName, setUserName] = useState('');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.userType !== 'admin') {
      navigate('/login');
      return;
    }
    setUserName(user.firstName);
    fetchNotifications();
  }, [navigate]);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/admin/notifications', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="admin-dashboard">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="admin-profile">
            <div className="admin-avatar">👨‍💼</div>
            <div className="admin-info">
              <h3>Admin {userName}</h3>
              <button onClick={handleLogout} className="logout-button">
                Déconnexion
              </button>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'stages' ? 'active' : ''}`}
            onClick={() => setActiveTab('stages')}
          >
            <span className="nav-icon">📋</span>
            Gestion des Stages
          </button>

          <button
            className={`nav-item ${activeTab === 'teachers' ? 'active' : ''}`}
            onClick={() => setActiveTab('teachers')}
          >
            <span className="nav-icon">👨‍🏫</span>
            Attribution des Encadrants
          </button>

          <button
            className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <span className="nav-icon">📄</span>
            Gestion des Documents
          </button>

          <button
            className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <span className="nav-icon">🔔</span>
            Notifications
            {notifications.length > 0 && (
              <span className="notification-badge">{notifications.length}</span>
            )}
          </button>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="content-header">
          <h1>
            {activeTab === 'stages' && 'Gestion des Stages'}
            {activeTab === 'teachers' && 'Attribution des Encadrants'}
            {activeTab === 'documents' && 'Gestion des Documents'}
            {activeTab === 'notifications' && 'Centre de Notifications'}
          </h1>
        </div>

        <div className="content-body">
          {activeTab === 'stages' && <StagesManagement />}
          {activeTab === 'teachers' && <TeacherAssignment />}
          {activeTab === 'documents' && <DocumentsManagement />}
          {activeTab === 'notifications' && <NotificationsCenter />}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard; 