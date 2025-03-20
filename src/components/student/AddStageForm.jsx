import React, { useState, useEffect } from 'react';
import { Form, Input, DatePicker, Select, Button, Card, message, Typography, Space, Divider, notification } from 'antd';
import { PlusOutlined, SaveOutlined, LoadingOutlined, BankOutlined, UserOutlined, CalendarOutlined, MailOutlined, PhoneOutlined, FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import styled from 'styled-components';

const { Title, Text } = Typography;
const { TextArea } = Input;

const StyledCard = styled(Card)`
  max-width: 1000px;
  width: 100%;
  margin: 0 auto;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  border-radius: 12px;
  background: #002B5B;
  padding: 0;
  
  .ant-card-head {
    background: #002B5B;
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;
    color: white;
    padding: 16px 24px;
    height: 70px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .ant-card-head-title {
    color: white;
    font-size: 1.5em;
  }

  .ant-card-body {
    padding: 24px 40px;
    background: #002B5B;
  }

  .ant-form-item-label > label {
    font-weight: 500;
    color: white !important;
    font-size: 1.1em;
  }

  .ant-input, .ant-select-selector, .ant-picker, .ant-input-number {
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    height: 45px !important;
    padding: 8px 16px;
    font-size: 1.1em;
    background-color: #002B5B !important;
    color: white;

    input {
      background-color: #002B5B !important;
      color: white !important;
    }

    &:hover, &:focus {
      border-color: rgba(255, 255, 255, 0.5);
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
    }

    &::placeholder {
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .ant-select {
    .ant-select-selector {
      background-color: #002B5B !important;
      input {
        background-color: #002B5B !important;
        color: white !important;
      }
    }
  }

  .ant-picker {
    background-color: #002B5B !important;
    
    input {
      background-color: #002B5B !important;
      color: white !important;
    }
    
    .ant-picker-input {
      background-color: #002B5B !important;
    }
  }

  .ant-input-number {
    background-color: #002B5B !important;
    
    .ant-input-number-input {
      background-color: #002B5B !important;
      color: white !important;
    }
  }

  .ant-input-affix-wrapper {
    background-color: #002B5B !important;
    border: 1px solid rgba(255, 255, 255, 0.2);
    
    input {
      background-color: #002B5B !important;
      color: white !important;
    }

    &:hover, &:focus {
      border-color: rgba(255, 255, 255, 0.5);
    }

    .ant-input {
      background-color: #002B5B !important;
    }
  }

  textarea.ant-input {
    height: auto !important;
    min-height: 100px;
    font-size: 1.1em;
    background-color: #002B5B !important;
    color: white;
    resize: vertical;
  }

  .ant-select-dropdown {
    background: #002B5B;
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

    .ant-select-item {
      color: rgba(255, 255, 255, 0.85);
      
      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      
      &.ant-select-item-option-selected {
        background: rgba(255, 255, 255, 0.15);
        color: white;
      }
    }
  }

  .ant-select-arrow {
    color: rgba(255, 255, 255, 0.8);
  }

  .ant-picker {
    width: 100%;
    color: white;
    
    .ant-picker-input > input {
      font-size: 1.1em;
      color: white;
      &::placeholder {
        color: rgba(255, 255, 255, 0.5);
      }
    }
    
    .ant-picker-suffix, .ant-picker-clear {
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .ant-picker-dropdown {
    .ant-picker-panel-container {
      background: #002B5B;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .ant-picker-panel {
      border-bottom: none;
      background: transparent;
    }

    .ant-picker-header {
      color: white;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);

      button {
        color: rgba(255, 255, 255, 0.8);
        &:hover {
          color: white;
        }
      }
    }

    .ant-picker-content th {
      color: rgba(255, 255, 255, 0.85);
    }

    .ant-picker-cell {
      color: rgba(255, 255, 255, 0.65);

      &:hover .ant-picker-cell-inner {
        background: rgba(255, 255, 255, 0.1);
      }

      &-in-view {
        color: rgba(255, 255, 255, 0.85);
      }

      &-selected .ant-picker-cell-inner {
        background: rgba(255, 255, 255, 0.2);
      }

      &-today .ant-picker-cell-inner {
        border-color: rgba(255, 255, 255, 0.5);
      }
    }
  }

  .ant-divider {
    margin: 32px 0;
    border-top-color: rgba(255, 255, 255, 0.1);
    &::before, &::after {
      border-top-color: rgba(255, 255, 255, 0.1);
    }
  }

  .ant-form-item-required::before {
    color: #ff4d4f !important;
  }

  .ant-form-item {
    margin-bottom: 24px;
  }
`;

const FormSection = styled.div`
  display: flex;
  gap: 24px;
  margin-bottom: 8px;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SubmitButton = styled(Button)`
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  width: 100%;
  margin-top: 24px;
  height: 50px !important;
  font-size: 1.2em !important;
  color: white;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2) !important;
    border-color: rgba(255, 255, 255, 0.3) !important;
    color: white !important;
    transform: translateY(-1px);
  }
`;

const StyledTitle = styled(Title)`
  && {
    color: white !important;
    margin: 0 !important;
    font-size: 1.8em !important;
  }
`;

const SectionTitle = styled(Text)`
  color: white;
  font-size: 1.2em;
  font-weight: 600;
`;

const API_URL = 'http://localhost:5001';

const AddStageForm = ({ onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [enseignants, setEnseignants] = useState([]);
    const [stageExistant, setStageExistant] = useState(null);
    const [stageId, setStageId] = useState(null);

    useEffect(() => {
        fetchEnseignants();
        fetchStageExistant();
    }, []);

    const fetchEnseignants = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/enseignants`, {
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
            const response = await axios.get(`${API_URL}/api/student/internship`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.data.success && response.data.data) {
                setStageExistant(response.data.data);
                setStageId(response.data.data.id);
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
            const formattedValues = {
                ...values,
                date_debut: values.date_debut ? values.date_debut.format('YYYY-MM-DD') : null,
                date_fin: values.date_fin ? values.date_fin.format('YYYY-MM-DD') : null,
            };

            if (stageExistant) {
                await axios.put(`${API_URL}/api/student/stage/${stageId}`, formattedValues, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                message.success('Stage modifié avec succès !');
            } else {
                await axios.post(`${API_URL}/api/student/stage`, formattedValues, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
            }

            if (onSuccess) {
                onSuccess(stageExistant ? 'update' : 'create');
            }
            form.resetFields();
        } catch (error) {
            console.error('Erreur lors de la soumission du stage:', error);
            message.error(error.response?.data?.message || 'Erreur lors de la soumission du stage');
        } finally {
            setLoading(false);
        }
    };

    return (
        <StyledCard
            title={
                <Space>
                    <PlusOutlined style={{ fontSize: '24px', color: 'white' }} />
                    <StyledTitle level={4}>
                        {stageExistant ? 'Modifier le stage' : 'Demande de Stage'}
                    </StyledTitle>
                </Space>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{
                    date_debut: null,
                    date_fin: null
                }}
                size="large"
            >
                <Form.Item
                    name="titre"
                    label="Titre du stage"
                    rules={[{ required: true, message: 'Veuillez entrer le titre du stage' }]}
                >
                    <Input 
                        prefix={<FileTextOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />}
                        placeholder="Ex: Développement d'une application web" 
                    />
                </Form.Item>

                <Form.Item
                    name="entreprise"
                    label="Entreprise d'accueil"
                    rules={[{ required: true, message: 'Veuillez entrer le nom de l\'entreprise' }]}
                >
                    <Input 
                        prefix={<BankOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />}
                        placeholder="Nom de l'entreprise" 
                    />
                </Form.Item>

                <Form.Item
                    name="superviseur_externe"
                    label="Superviseur externe"
                    rules={[{ required: true, message: 'Veuillez entrer le nom du superviseur externe' }]}
                >
                    <Input 
                        prefix={<UserOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />}
                        placeholder="Nom du superviseur dans l'entreprise" 
                    />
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

                <Divider orientation="left">
                    <Space>
                        <CalendarOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />
                        <SectionTitle>Période du stage</SectionTitle>
                    </Space>
                </Divider>

                <FormSection>
                    <Form.Item
                        name="date_debut"
                        label="Date de début"
                        rules={[{ required: true, message: 'Veuillez sélectionner la date de début' }]}
                        style={{ flex: 1 }}
                    >
                        <DatePicker 
                            format="DD/MM/YYYY"
                            placeholder="Sélectionner une date"
                        />
                    </Form.Item>

                    <Form.Item
                        name="date_fin"
                        label="Date de fin"
                        rules={[{ required: true, message: 'Veuillez sélectionner la date de fin' }]}
                        style={{ flex: 1 }}
                    >
                        <DatePicker 
                            format="DD/MM/YYYY"
                            placeholder="Sélectionner une date"
                        />
                    </Form.Item>
                </FormSection>

                <Divider orientation="left">
                    <Space>
                        <FileTextOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />
                        <SectionTitle>Description et contacts</SectionTitle>
                    </Space>
                </Divider>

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
                    <Input 
                        prefix={<UserOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />}
                        placeholder="Nom du contact dans l'entreprise" 
                    />
                </Form.Item>

                <FormSection>
                    <Form.Item
                        name="contact_email"
                        label="Email du contact"
                        style={{ flex: 1 }}
                    >
                        <Input 
                            prefix={<MailOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />}
                            placeholder="Email du contact" 
                        />
                    </Form.Item>

                    <Form.Item
                        name="contact_telephone"
                        label="Téléphone du contact"
                        style={{ flex: 1 }}
                    >
                        <Input 
                            prefix={<PhoneOutlined style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.2em' }} />}
                            placeholder="Numéro de téléphone" 
                        />
                    </Form.Item>
                </FormSection>

                <SubmitButton
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    icon={loading ? <LoadingOutlined /> : <SaveOutlined />}
                >
                    {stageExistant ? 'Mettre à jour le stage' : 'Soumettre le stage'}
                </SubmitButton>
            </Form>
        </StyledCard>
    );
};

export default AddStageForm;