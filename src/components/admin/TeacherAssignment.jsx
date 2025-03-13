import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TeacherAssignment() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, teachersRes] = await Promise.all([
        axios.get('http://localhost:5001/api/admin/students'),
        axios.get('http://localhost:5001/api/admin/teachers')
      ]);
      setStudents(studentsRes.data);
      setTeachers(teachersRes.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignTeacher = async (studentId, teacherId) => {
    try {
      await axios.post('http://localhost:5001/api/admin/assign-supervisor', {
        studentId,
        teacherId
      });
      
      // Envoyer une notification au professeur
      await axios.post('http://localhost:5001/api/notifications/send', {
        recipientId: teacherId,
        type: 'SUPERVISION_REQUEST',
        message: `Vous avez été assigné comme encadrant pour un étudiant`
      });
      
      fetchData(); // Rafraîchir les données
    } catch (error) {
      console.error('Erreur lors de l\'attribution:', error);
    }
  };

  return (
    <div className="teacher-assignment">
      <h2>Attribution des Encadrants</h2>
      
      {loading ? (
        <div className="loading">Chargement...</div>
      ) : (
        <div className="assignment-grid">
          {students.map(student => (
            <div key={student.id} className="student-card">
              <div className="student-info">
                <h3>{student.firstName} {student.lastName}</h3>
                <p>Filière: {student.filiere}</p>
                <p>Année: {student.annee}</p>
              </div>
              <div className="assignment-action">
                <select 
                  onChange={(e) => assignTeacher(student.id, e.target.value)}
                  defaultValue={student.supervisorId || ''}
                >
                  <option value="">Sélectionner un encadrant</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName} - {teacher.departement}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TeacherAssignment; 