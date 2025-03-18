import React, { useState, useEffect } from 'react';
import { Form, Input, DatePicker, Button, Select, message } from 'antd';
import axios from 'axios';
import moment from 'moment';

const { Option } = Select;

const AddStageForm = ({ userId, onSuccess }) => {
    const [form] = Form.useForm();
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchEnseignants();
    }, []);

    const fetchEnseignants = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/enseignants');
            setEnseignants(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des enseignants:', error);
            message.error('Erreur lors de la récupération des enseignants');
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5001/api/student/stage', {
                ...values,
                date_debut: values.date_debut.format('YYYY-MM-DD'),
                date_fin: values.date_fin.format('YYYY-MM-DD'),
                userId
            });

            if (response.data.success) {
                message.success('Demande de stage soumise avec succès');
                form.resetFields();
                onSuccess && onSuccess();
            } else {
                message.error(response.data.message || 'Erreur lors de la soumission du stage');
            }
        } catch (error) {
            console.error('Erreur lors de la soumission du stage:', error);
            message.error('Erreur lors de la soumission du stage');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            style={{ maxWidth: 600, margin: '0 auto' }}
        >
            <Form.Item
                name="titre"
                label="Titre du stage"
                rules={[{ required: true, message: 'Veuillez entrer le titre du stage' }]}
            >
                <Input />
            </Form.Item>

            <Form.Item
                name="entreprise"
                label="Entreprise"
                rules={[{ required: true, message: 'Veuillez entrer le nom de l\'entreprise' }]}
            >
                <Input />
            </Form.Item>

            <Form.Item
                name="superviseur_externe"
                label="Superviseur externe"
                rules={[{ required: true, message: 'Veuillez entrer le nom du superviseur externe' }]}
            >
                <Input />
            </Form.Item>

            <Form.Item
                name="superviseur_id"
                label="Enseignant encadrant"
                rules={[{ required: true, message: 'Veuillez sélectionner un enseignant encadrant' }]}
            >
                <Select placeholder="Sélectionnez un enseignant">
                    {enseignants.map(enseignant => (
                        <Option key={enseignant.id} value={enseignant.id}>
                            {enseignant.first_name} {enseignant.last_name} - {enseignant.departement}
                        </Option>
                    ))}
                </Select>
            </Form.Item>

            <Form.Item
                name="date_debut"
                label="Date de début"
                rules={[{ required: true, message: 'Veuillez sélectionner la date de début' }]}
            >
                <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
                name="date_fin"
                label="Date de fin"
                rules={[{ required: true, message: 'Veuillez sélectionner la date de fin' }]}
            >
                <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
                name="description"
                label="Description du stage"
                rules={[{ required: true, message: 'Veuillez entrer une description du stage' }]}
            >
                <Input.TextArea rows={4} />
            </Form.Item>

            <Form.Item
                name="contact_nom"
                label="Nom du contact"
            >
                <Input />
            </Form.Item>

            <Form.Item
                name="contact_email"
                label="Email du contact"
            >
                <Input type="email" />
            </Form.Item>

            <Form.Item
                name="contact_telephone"
                label="Téléphone du contact"
            >
                <Input />
            </Form.Item>

            <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} block>
                    Soumettre la demande de stage
                </Button>
            </Form.Item>
        </Form>
    );
};

export default AddStageForm; 