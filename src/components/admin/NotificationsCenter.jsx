import React, { useState, useEffect } from 'react';
import axios from 'axios';

function NotificationsCenter() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/admin/notifications', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationAction = async (notificationId, action, studentId) => {
    try {
      await axios.post(`http://localhost:5001/api/admin/notifications/${notificationId}/action`, {
        action,
        studentId
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Erreur lors de l\'action sur la notification:', error);
    }
  };

  const getNotificationActions = (notification) => {
    switch (notification.type) {
      case 'SUPERVISION_ACCEPTED':
        return (
          <button 
            onClick={() => handleNotificationAction(notification.id, 'send_documents', notification.studentId)}
            className="action-button"
          >
            Envoyer les documents
          </button>
        );
      case 'STAGE_SUBMITTED':
        return (
          <div className="action-buttons">
            <button 
              onClick={() => handleNotificationAction(notification.id, 'approve', notification.studentId)}
              className="approve-button"
            >
              Approuver
            </button>
            <button 
              onClick={() => handleNotificationAction(notification.id, 'reject', notification.studentId)}
              className="reject-button"
            >
              Rejeter
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="notifications-center">
      {loading ? (
        <div className="loading">Chargement...</div>
      ) : (
        <div className="notifications-list">
          {notifications.length === 0 ? (
            <div className="no-notifications">
              Aucune notification
            </div>
          ) : (
            notifications.map(notification => (
              <div 
                key={notification.id} 
                className={`notification-card ${notification.read ? 'read' : 'unread'}`}
              >
                <div className="notification-content">
                  <div className="notification-header">
                    <h4>{notification.title}</h4>
                    <span className="notification-date">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p>{notification.message}</p>
                  {notification.student && (
                    <p className="notification-student">
                      Étudiant: {notification.student.firstName} {notification.student.lastName}
                    </p>
                  )}
                </div>
                <div className="notification-actions">
                  {getNotificationActions(notification)}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationsCenter; 