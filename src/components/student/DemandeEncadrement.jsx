import React, { useState } from 'react';
import axios from 'axios';
import './DemandeEncadrement.css';

const DemandeEncadrement = () => {
    const [formData, setFormData] = useState({
        titre: '',
        entreprise: '',
        superviseur_externe: '',
        date_debut: '',
        date_fin: '',
        description: '',
        contact_nom: '',
        contact_email: '',
        contact_telephone: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:5001/api/student/stage',
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            setMessage('Votre demande de stage a été soumise avec succès');
            setFormData({
                titre: '',
                entreprise: '',
                superviseur_externe: '',
                date_debut: '',
                date_fin: '',
                description: '',
                contact_nom: '',
                contact_email: '',
                contact_telephone: ''
            });
        } catch (error) {
            setError(error.response?.data?.message || 'Une erreur est survenue lors de la soumission de la demande');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="demande-encadrement">
            <h2>Demande de Stage</h2>
            <div className="info-box">
                <h3>Professeurs disponibles :</h3>
                <ul>
                    <li>Pr. RABHI Ouzayr</li>
                    <li>ELFISSAOUI Mohammed</li>
                    <li>BENHFID Amine</li>
                    <li>LAMLILI Yasser</li>
                </ul>
                <p className="note">
                    Note : Vous ne choisissez pas directement un professeur. 
                    L'administrateur assignera votre demande à un professeur disponible.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="demande-form">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="titre">Titre du stage :</label>
                        <input
                            type="text"
                            id="titre"
                            name="titre"
                            value={formData.titre}
                            onChange={handleChange}
                            required
                            placeholder="Titre du stage"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="entreprise">Entreprise :</label>
                        <input
                            type="text"
                            id="entreprise"
                            name="entreprise"
                            value={formData.entreprise}
                            onChange={handleChange}
                            required
                            placeholder="Nom de l'entreprise"
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="superviseur_externe">Superviseur externe :</label>
                        <input
                            type="text"
                            id="superviseur_externe"
                            name="superviseur_externe"
                            value={formData.superviseur_externe}
                            onChange={handleChange}
                            required
                            placeholder="Nom du superviseur"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="date_debut">Date de début :</label>
                        <input
                            type="date"
                            id="date_debut"
                            name="date_debut"
                            value={formData.date_debut}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="date_fin">Date de fin :</label>
                        <input
                            type="date"
                            id="date_fin"
                            name="date_fin"
                            value={formData.date_fin}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="contact_nom">Contact (Nom) :</label>
                        <input
                            type="text"
                            id="contact_nom"
                            name="contact_nom"
                            value={formData.contact_nom}
                            onChange={handleChange}
                            required
                            placeholder="Nom du contact"
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="contact_email">Contact (Email) :</label>
                        <input
                            type="email"
                            id="contact_email"
                            name="contact_email"
                            value={formData.contact_email}
                            onChange={handleChange}
                            required
                            placeholder="Email du contact"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="contact_telephone">Contact (Téléphone) :</label>
                        <input
                            type="tel"
                            id="contact_telephone"
                            name="contact_telephone"
                            value={formData.contact_telephone}
                            onChange={handleChange}
                            required
                            placeholder="Téléphone du contact"
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="description">Description du stage :</label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        placeholder="Décrivez votre stage, les technologies utilisées, les objectifs..."
                        rows="6"
                    />
                </div>

                {error && <div className="error-message">{error}</div>}
                {message && <div className="success-message">{message}</div>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Envoi en cours...' : 'Soumettre la demande'}
                </button>
            </form>
        </div>
    );
};

export default DemandeEncadrement; 