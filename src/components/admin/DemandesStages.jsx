import React, { useState, useEffect } from 'react';
import { Table, Button, Select, message, Modal } from 'antd';
import axios from 'axios';

const { Option } = Select;

const DemandesStages = () => {
    const [demandes, setDemandes] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDemande, setSelectedDemande] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);

    useEffect(() => {
        fetchDemandes();
        fetchEnseignants();
    }, []);

    const fetchDemandes = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5001/api/admin/demandes-stages');
            setDemandes(response.data);
        } catch (error) {
            message.error('Erreur lors de la récupération des demandes');
        } finally {
            setLoading(false);
        }
    };

    const fetchEnseignants = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/enseignants');
            setEnseignants(response.data);
        } catch (error) {
            message.error('Erreur lors de la récupération des enseignants');
        }
    };

    const handleAssignEnseignant = async (enseignantId) => {
        try {
            await axios.post(`http://localhost:5001/api/admin/assign-enseignant`, {
                demandeId: selectedDemande.id,
                enseignantId: enseignantId
            });
            message.success('Enseignant assigné avec succès');
            setIsModalVisible(false);
            fetchDemandes();
        } catch (error) {
            message.error('Erreur lors de l\'assignation de l\'enseignant');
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
                    Assigner un enseignant
                </Button>
            ),
        },
    ];

    return (
        <div>
            <h2>Demandes de Stage</h2>
            <Table 
                columns={columns} 
                dataSource={demandes}
                loading={loading}
                rowKey="id"
            />

            <Modal
                title="Assigner un enseignant"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
            >
                <Select
                    style={{ width: '100%' }}
                    placeholder="Sélectionnez un enseignant"
                    onChange={handleAssignEnseignant}
                >
                    {enseignants.map(enseignant => (
                        <Option key={enseignant.id} value={enseignant.id}>
                            {enseignant.nom} {enseignant.prenom}
                        </Option>
                    ))}
                </Select>
            </Modal>
        </div>
    );
};

export default DemandesStages; 