import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DocumentsManagement() {
  const [documents, setDocuments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [documentsRes, studentsRes] = await Promise.all([
        axios.get('http://localhost:5001/api/admin/documents', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }),
        axios.get('http://localhost:5001/api/admin/students', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
      ]);
      setDocuments(documentsRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event, documentType) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', documentType);
    if (selectedStudent) {
      formData.append('studentId', selectedStudent);
    }

    setUploadStatus('Envoi en cours...');

    try {
      await axios.post('http://localhost:5001/api/admin/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setUploadStatus('Document envoyé avec succès!');
      fetchData();
    } catch (error) {
      setUploadStatus('Erreur lors de l\'envoi du document');
      console.error('Erreur lors de l\'upload:', error);
    }
  };

  const sendDocumentToStudent = async (documentId, studentId) => {
    try {
      await axios.post('http://localhost:5001/api/admin/documents/send', {
        documentId,
        studentId
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      // Envoyer une notification
      await axios.post('http://localhost:5001/api/notifications/send', {
        recipientId: studentId,
        type: 'DOCUMENT_SENT',
        message: 'Un nouveau document a été partagé avec vous'
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      fetchData();
    } catch (error) {
      console.error('Erreur lors de l\'envoi du document:', error);
    }
  };

  return (
    <div className="documents-management">
      <div className="upload-section">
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
                  {doc.student && (
                    <p>Étudiant: {doc.student.firstName} {doc.student.lastName}</p>
                  )}
                </div>
                <div className="document-actions">
                  <button onClick={() => window.open(doc.url, '_blank')}>
                    Voir
                  </button>
                  {!doc.student && (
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
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentsManagement; 