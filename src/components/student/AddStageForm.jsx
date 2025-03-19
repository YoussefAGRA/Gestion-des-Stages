import React, { useState, useEffect } from 'react';
import { Form, Input, DatePicker, Select, Button, Card, message, Typography, Space, Divider } from 'antd';
import { PlusOutlined, SaveOutlined, LoadingOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;

const AddStageForm = ({ onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [enseignants, setEnseignants] = useState([]);
    const [stageExistant, setStageExistant] = useState(null);

    useEffect(() => {
        fetchEnseignants();
        fetchStageExistant();
    }, []);

    const fetchEnseignants = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/enseignants', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            setEnseignants(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des enseignants:', error);
            message.error('Erreur lors de la récupération des enseignants');
        }
    };

    const fetchStageExistant = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/student/internship', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.data.success && response.data.data) {
                setStageExistant(response.data.data);
                form.setFieldsValue({
                    ...response.data.data,
                    date_debut: response.data.data.date_debut ? dayjs(response.data.data.date_debut) : null,
                    date_fin: response.data.data.date_fin ? dayjs(response.data.data.date_fin) : null,
                    enseignant_id: response.data.data.superviseur_id
                });
            }
        } catch (error) {
            console.error('Erreur lors de la récupération du stage existant:', error);
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5001/api/student/stage', {
                ...values,
                date_debut: values.date_debut.format('YYYY-MM-DD'),
                date_fin: values.date_fin.format('YYYY-MM-DD')
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.data.success) {
                message.success('Stage soumis avec succès');
                if (onSuccess) onSuccess();
            }
        } catch (error) {
            console.error('Erreur lors de la soumission du stage:', error);
            message.error(error.response?.data?.message || 'Erreur lors de la soumission du stage');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card 
            className="stage-form-card"
            title={
                <Space>
                    <PlusOutlined />
                    <Title level={4} style={{ margin: 0 }}>
                        {stageExistant ? 'Modifier le stage' : 'Nouveau stage'}
                    </Title>
                </Space>
            }
            style={{ 
                maxWidth: 800, 
                margin: '0 auto',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderRadius: '8px'
            }}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{
                    date_debut: null,
                    date_fin: null
                }}
            >
                <Form.Item
                    name="titre"
                    label="Titre du stage"
                    rules={[{ required: true, message: 'Veuillez entrer le titre du stage' }]}
                >
                    <Input placeholder="Ex: Développement d'une application web" />
                </Form.Item>

                <Form.Item
                    name="entreprise"
                    label="Entreprise d'accueil"
                    rules={[{ required: true, message: 'Veuillez entrer le nom de l\'entreprise' }]}
                >
                    <Input placeholder="Nom de l'entreprise" />
                </Form.Item>

                <Form.Item
                    name="superviseur_externe"
                    label="Superviseur externe"
                    rules={[{ required: true, message: 'Veuillez entrer le nom du superviseur externe' }]}
                >
                    <Input placeholder="Nom du superviseur dans l'entreprise" />
                </Form.Item>

                <Form.Item
                    name="enseignant_id"
                    label="Enseignant superviseur"
                    rules={[{ required: true, message: 'Veuillez sélectionner un enseignant superviseur' }]}
                >
                    <Select
                        placeholder="Sélectionnez un enseignant"
                        options={enseignants.map(ens => ({
                            value: ens.id,
                            label: `${ens.first_name} ${ens.last_name} - ${ens.departement}`
                        }))}
                    />
                </Form.Item>

                <Divider orientation="left">Période du stage</Divider>

                <div style={{ display: 'flex', gap: '16px' }}>
                    <Form.Item
                        name="date_debut"
                        label="Date de début"
                        rules={[{ required: true, message: 'Veuillez sélectionner la date de début' }]}
                        style={{ flex: 1 }}
                    >
                        <DatePicker 
                            style={{ width: '100%' }}
                            format="DD/MM/YYYY"
                        />
                    </Form.Item>

                    <Form.Item
                        name="date_fin"
                        label="Date de fin"
                        rules={[{ required: true, message: 'Veuillez sélectionner la date de fin' }]}
                        style={{ flex: 1 }}
                    >
                        <DatePicker 
                            style={{ width: '100%' }}
                            format="DD/MM/YYYY"
                        />
                    </Form.Item>
                </div>

                <Divider orientation="left">Description et contacts</Divider>

                <Form.Item
                    name="description"
                    label="Description du stage"
                >
                    <TextArea 
                        rows={4} 
                        placeholder="Décrivez les objectifs et les tâches principales du stage"
                    />
                </Form.Item>

                <Form.Item
                    name="contact_nom"
                    label="Nom du contact"
                >
                    <Input placeholder="Nom du contact dans l'entreprise" />
                </Form.Item>

                <div style={{ display: 'flex', gap: '16px' }}>
                    <Form.Item
                        name="contact_email"
                        label="Email du contact"
                        style={{ flex: 1 }}
                    >
                        <Input placeholder="Email du contact" />
                    </Form.Item>

                    <Form.Item
                        name="contact_telephone"
                        label="Téléphone du contact"
                        style={{ flex: 1 }}
                    >
                        <Input placeholder="Téléphone du contact" />
                    </Form.Item>
                </div>

                <Form.Item>
                    <Button 
                        type="primary" 
                        htmlType="submit" 
                        icon={loading ? <LoadingOutlined /> : <SaveOutlined />}
                        loading={loading}
                        style={{ 
                            width: '100%',
                            height: '40px',
                            marginTop: '20px'
                        }}
                    >
                        {loading ? 'Soumission en cours...' : (stageExistant ? 'Mettre à jour le stage' : 'Soumettre le stage')}
                    </Button>
                </Form.Item>
            </Form>
        </Card>
    );
};

export default AddStageForm; 