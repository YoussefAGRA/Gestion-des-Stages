import React, { useState, useEffect } from 'react';
import axios from 'axios';

function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/admin/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendDocuments = async (studentId) => {
    try {
      await axios.post('http://localhost:5001/api/admin/send-documents', {
        studentId,
        documents: [
          'attestation_stage.pdf',
          'fiche_notation.pdf',
          'template_rapport.pdf'
        ]
      });
      
      // Envoyer une notification à l'étudiant
      await axios.post('http://localhost:5001/api/notifications/send', {
        recipientId: studentId,
        type: 'DOCUMENTS_SENT',
        message: 'Les documents nécessaires pour votre stage ont été envoyés'
      });
      
      fetchNotifications();
    } catch (error) {
      console.error('Erreur lors de l\'envoi des documents:', error);
    }
  };

  return (
    <div className="notification-center">
      <h2>Centre de Notifications</h2>
      
      {loading ? (
        <div className="loading">Chargement...</div>
      ) : (
        <div className="notifications-list">
          {notifications.map(notif => (
            <div key={notif.id} className="notification-card">
              <div className="notification-content">
                <h4>{notif.title}</h4>
                <p>{notif.message}</p>
                <span className="notification-date">
                  {new Date(notif.createdAt).toLocaleDateString()}
                </span>
              </div>
              {notif.type === 'SUPERVISION_ACCEPTED' && (
                <button 
                  onClick={() => sendDocuments(notif.studentId)}
                  className="send-documents-btn"
                >
                  Envoyer les documents
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationCenter; 