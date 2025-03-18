import React, { useState, useEffect } from 'react';
import { Card, List, Typography, Badge } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;

const Notifications = ({ userId }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, [userId]);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get(`http://localhost:5001/api/student/notifications/${userId}`);
            setNotifications(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'en_attente_admin':
                return 'warning';
            case 'en_attente_enseignant':
                return 'processing';
            case 'valide':
                return 'success';
            case 'refuse':
                return 'error';
            default:
                return 'default';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'en_attente_admin':
                return 'En attente de validation par l\'administrateur';
            case 'en_attente_enseignant':
                return 'En attente de validation par l\'enseignant';
            case 'valide':
                return 'Stage validé';
            case 'refuse':
                return 'Stage refusé';
            default:
                return status;
        }
    };

    return (
        <Card 
            title={
                <Title level={4}>
                    <BellOutlined /> Notifications
                </Title>
            }
            style={{ marginBottom: '20px' }}
        >
            <List
                loading={loading}
                dataSource={notifications}
                renderItem={(notification) => (
                    <List.Item>
                        <List.Item.Meta
                            title={
                                <Badge 
                                    status={getStatusColor(notification.statut)} 
                                    text={getStatusText(notification.statut)}
                                />
                            }
                            description={
                                <div>
                                    <Text type="secondary">
                                        {new Date(notification.date_creation).toLocaleDateString('fr-FR')}
                                    </Text>
                                    {notification.commentaire_admin && (
                                        <div style={{ marginTop: '8px' }}>
                                            <Text strong>Commentaire de l'administrateur :</Text>
                                            <Text>{notification.commentaire_admin}</Text>
                                        </div>
                                    )}
                                    {notification.commentaire_enseignant && (
                                        <div style={{ marginTop: '8px' }}>
                                            <Text strong>Commentaire de l'enseignant :</Text>
                                            <Text>{notification.commentaire_enseignant}</Text>
                                        </div>
                                    )}
                                </div>
                            }
                        />
                    </List.Item>
                )}
            />
        </Card>
    );
};

export default Notifications; 