import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DocumentManagement() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [students, setStudents] = useState([]);
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    fetchStudents();
    fetchDocuments();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/admin/students', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des étudiants:', error);
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/admin/documents', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setDocuments(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event, type) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    if (selectedStudent) {
      formData.append('studentId', selectedStudent);
    }

    try {
      setUploadStatus('Envoi en cours...');
      await axios.post('http://localhost:5001/api/admin/upload-document', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setUploadStatus('Document envoyé avec succès!');
      fetchDocuments();
    } catch (error) {
      setUploadStatus('Erreur lors de l\'envoi du document');
      console.error('Erreur lors de l\'upload:', error);
    }
  };

  const sendDocumentToStudent = async (documentId, studentId) => {
    try {
      await axios.post('http://localhost:5001/api/admin/send-document', {
        documentId,
        studentId
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      // Envoyer une notification à l'étudiant
      await axios.post('http://localhost:5001/api/notifications/send', {
        recipientId: studentId,
        type: 'DOCUMENT_SENT',
        message: 'Un nouveau document a été partagé avec vous'
      });

    } catch (error) {
      console.error('Erreur lors de l\'envoi du document:', error);
    }
  };

  return (
    <div className="document-management">
      <h2>Gestion des Documents</h2>

      <div className="document-upload-section">
        <h3>Téléverser un nouveau document</h3>
        <div className="upload-form">
          <select 
            value={selectedStudent} 
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="student-select"
          >
            <option value="">Sélectionner un étudiant (optionnel)</option>
            {students.map(student => (
              <option key={student.id} value={student.id}>
                {student.firstName} {student.lastName} - {student.filiere}
              </option>
            ))}
          </select>

          <div className="upload-buttons">
            <div className="upload-item">
              <label>Attestation de stage</label>
              <input
                type="file"
                onChange={(e) => handleFileUpload(e, 'attestation')}
                accept=".pdf,.doc,.docx"
              />
            </div>

            <div className="upload-item">
              <label>Fiche de notation</label>
              <input
                type="file"
                onChange={(e) => handleFileUpload(e, 'notation')}
                accept=".pdf,.doc,.docx"
              />
            </div>

            <div className="upload-item">
              <label>Template rapport</label>
              <input
                type="file"
                onChange={(e) => handleFileUpload(e, 'template')}
                accept=".pdf,.doc,.docx"
              />
            </div>
          </div>

          {uploadStatus && (
            <div className={`upload-status ${uploadStatus.includes('succès') ? 'success' : 'error'}`}>
              {uploadStatus}
            </div>
          )}
        </div>
      </div>

      <div className="documents-list">
        <h3>Documents disponibles</h3>
        {loading ? (
          <div className="loading">Chargement...</div>
        ) : (
          <div className="documents-grid">
            {documents.map(doc => (
              <div key={doc.id} className="document-card">
                <div className="document-info">
                  <h4>{doc.name}</h4>
                  <p>Type: {doc.type}</p>
                  <p>Date: {new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="document-actions">
                  <button onClick={() => window.open(doc.url, '_blank')}>
                    Voir
                  </button>
                  <select 
                    onChange={(e) => sendDocumentToStudent(doc.id, e.target.value)}
                    defaultValue=""
                  >
                    <option value="">Envoyer à un étudiant</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentManagement; 