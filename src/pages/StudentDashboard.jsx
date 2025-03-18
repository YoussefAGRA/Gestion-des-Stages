import React, { useState, useEffect } from 'react';
import { Layout, Card, Row, Col, Typography, Tabs } from 'antd';
import AddStageForm from '../components/AddStageForm';
import Notifications from '../components/Notifications';
import axios from 'axios';

const { Content } = Layout;
const { Title } = Typography;
const { TabPane } = Tabs;

const StudentDashboard = () => {
    const [userId, setUserId] = useState(null);
    const [stageInfo, setStageInfo] = useState(null);

    useEffect(() => {
        // Récupérer l'ID de l'utilisateur depuis le localStorage ou le contexte d'authentification
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            setUserId(user.id);
            fetchStageInfo(user.id);
        }
    }, []);

    const fetchStageInfo = async (userId) => {
        try {
            const response = await axios.get(`http://localhost:5001/api/student/stage/${userId}`);
            setStageInfo(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des informations du stage:', error);
        }
    };

    const handleStageSubmit = () => {
        fetchStageInfo(userId);
    };

    return (
        <Layout>
            <Content style={{ padding: '24px', minHeight: '100vh' }}>
                <Title level={2}>Tableau de bord étudiant</Title>
                
                <Row gutter={[16, 16]}>
                    <Col span={24}>
                        <Notifications userId={userId} />
                    </Col>
                </Row>

                <Tabs defaultActiveKey="1">
                    <TabPane tab="Ajouter un stage" key="1">
                        <Card>
                            <AddStageForm userId={userId} onSuccess={handleStageSubmit} />
                        </Card>
                    </TabPane>

                    <TabPane tab="Informations du stage" key="2">
                        <Card>
                            {stageInfo ? (
                                <div>
                                    <Title level={4}>Détails du stage</Title>
                                    <p><strong>Titre :</strong> {stageInfo.titre}</p>
                                    <p><strong>Entreprise :</strong> {stageInfo.entreprise}</p>
                                    <p><strong>Superviseur externe :</strong> {stageInfo.superviseur_externe}</p>
                                    <p><strong>Superviseur académique :</strong> {stageInfo.superviseur_prenom} {stageInfo.superviseur_nom}</p>
                                    <p><strong>Date de début :</strong> {new Date(stageInfo.date_debut).toLocaleDateString('fr-FR')}</p>
                                    <p><strong>Date de fin :</strong> {new Date(stageInfo.date_fin).toLocaleDateString('fr-FR')}</p>
                                    <p><strong>Description :</strong> {stageInfo.description}</p>
                                    <p><strong>Statut :</strong> {stageInfo.statut}</p>
                                </div>
                            ) : (
                                <p>Aucun stage enregistré</p>
                            )}
                        </Card>
                    </TabPane>
                </Tabs>
            </Content>
        </Layout>
    );
};

export default StudentDashboard; 