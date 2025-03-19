import React, { useState, useEffect } from 'react';
import { Table, Button, message, Modal, Card, Typography } from 'antd';
import axios from 'axios';

const { Title, Text } = Typography;

const DemandesStages = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDemande, setSelectedDemande] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);

    useEffect(() => {
        fetchDemandes();
    }, []);

    const fetchDemandes = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5001/api/enseignant/demandes-stages');
            setDemandes(response.data);
        } catch (error) {
            message.error('Erreur lors de la récupération des demandes');
        } finally {
            setLoading(false);
        }
    };

    const handleDecision = async (decision) => {
        try {
            await axios.post(`http://localhost:5001/api/enseignant/decision-stage`, {
                demandeId: selectedDemande.id,
                decision: decision
            });
            message.success(`Demande ${decision === 'accepter' ? 'acceptée' : 'refusée'} avec succès`);
            setIsModalVisible(false);
            fetchDemandes();
        } catch (error) {
            message.error('Erreur lors de la prise de décision');
        }
    };

    const columns = [
        {
            title: 'Étudiant',
            dataIndex: ['etudiant', 'nom'],
            key: 'etudiant',
        },
        {
            title: 'Entreprise',
            dataIndex: 'entreprise',
            key: 'entreprise',
        },
        {
            title: 'Date de début',
            dataIndex: 'date_debut',
            key: 'date_debut',
        },
        {
            title: 'Date de fin',
            dataIndex: 'date_fin',
            key: 'date_fin',
        },
        {
            title: 'Statut',
            dataIndex: 'statut',
            key: 'statut',
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Button 
                    type="primary"
                    onClick={() => {
                        setSelectedDemande(record);
                        setIsModalVisible(true);
                    }}
                >
                    Voir les détails
                </Button>
            ),
        },
    ];

    return (
        <div>
            <Title level={2}>Demandes de Stage</Title>
            <Table 
                columns={columns} 
                dataSource={demandes}
                loading={loading}
                rowKey="id"
            />

            <Modal
                title="Détails de la demande"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={[
                    <Button key="refuser" danger onClick={() => handleDecision('refuser')}>
                        Refuser
                    </Button>,
                    <Button key="accepter" type="primary" onClick={() => handleDecision('accepter')}>
                        Accepter
                    </Button>
                ]}
            >
                {selectedDemande && (
                    <Card>
                        <Title level={4}>Informations du stage</Title>
                        <p><Text strong>Étudiant :</Text> {selectedDemande.etudiant?.nom} {selectedDemande.etudiant?.prenom}</p>
                        <p><Text strong>Entreprise :</Text> {selectedDemande.entreprise}</p>
                        <p><Text strong>Date de début :</Text> {selectedDemande.date_debut}</p>
                        <p><Text strong>Date de fin :</Text> {selectedDemande.date_fin}</p>
                        <p><Text strong>Superviseur externe :</Text> {selectedDemande.superviseur_externe}</p>
                        <p><Text strong>Description :</Text> {selectedDemande.description}</p>
                        <p><Text strong>Contact :</Text> {selectedDemande.contact_nom}</p>
                        <p><Text strong>Email :</Text> {selectedDemande.contact_email}</p>
                        <p><Text strong>Téléphone :</Text> {selectedDemande.contact_telephone}</p>
                    </Card>
                )}
            </Modal>
        </div>
    );
};

export default DemandesStages; 