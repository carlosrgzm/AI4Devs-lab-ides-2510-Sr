import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

interface Candidate {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion?: string | null;
  educacion?: string | null;
  experienciaLaboral?: string | null;
  cvPath?: string | null;
  createdAt: string;
  updatedAt: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_URL}/api/candidates`, {
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar los candidatos');
      }

      const data = await response.json();
      setCandidates(data.candidates || []);
    } catch (err: any) {
      console.error('Error fetching candidates:', err);
      setError('Error al cargar los candidatos. Inténtalo de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCandidate = () => {
    navigate('/candidates/add');
  };

  const handleEditCandidate = (candidateId: number) => {
    navigate(`/candidates/${candidateId}/edit`);
  };

  const handleDownloadCV = async (candidateId: number, nombre: string, apellidos: string) => {
    try {
      const response = await fetch(`${API_URL}/api/candidates/${candidateId}/cv`, {
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      });

      if (!response.ok) {
        throw new Error('Error al descargar el CV');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CV-${nombre}-${apellidos}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error downloading CV:', err);
      alert('Error al descargar el CV. Inténtalo de nuevo más tarde.');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard del Reclutador</h1>
      </header>
      <main className="dashboard-main">
        <div className="dashboard-actions">
          <button 
            className="btn-add-candidate" 
            onClick={handleAddCandidate}
            aria-label="Añadir nuevo candidato"
          >
            + Añadir Candidato
          </button>
          <button 
            className="btn-refresh" 
            onClick={fetchCandidates}
            aria-label="Actualizar lista"
            disabled={loading}
          >
            🔄 Actualizar
          </button>
        </div>

        {loading && (
          <div className="loading-message">
            <p>Cargando candidatos...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={fetchCandidates}>Reintentar</button>
          </div>
        )}

        {!loading && !error && (
          <div className="dashboard-content">
            <h2>Candidatos ({candidates.length})</h2>
            
            {candidates.length === 0 ? (
              <div className="empty-state">
                <p>No hay candidatos registrados aún.</p>
                <p>Utiliza el botón "Añadir Candidato" para comenzar.</p>
              </div>
            ) : (
              <div className="candidates-table-container">
                <table className="candidates-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Teléfono</th>
                      <th>Educación</th>
                      <th>CV</th>
                      <th>Fecha</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map((candidate) => (
                      <tr key={candidate.id}>
                        <td>
                          <strong>{candidate.nombre} {candidate.apellidos}</strong>
                        </td>
                        <td>{candidate.email}</td>
                        <td>{candidate.telefono}</td>
                        <td>{candidate.educacion || '-'}</td>
                        <td>
                          {candidate.cvPath ? (
                            <button
                              className="btn-download-cv"
                              onClick={() => handleDownloadCV(candidate.id, candidate.nombre, candidate.apellidos)}
                              aria-label={`Descargar CV de ${candidate.nombre} ${candidate.apellidos}`}
                            >
                              📄 Descargar
                            </button>
                          ) : (
                            <span className="no-cv">Sin CV</span>
                          )}
                        </td>
                        <td>{formatDate(candidate.createdAt)}</td>
                        <td>
                          <button
                            className="btn-edit"
                            onClick={() => handleEditCandidate(candidate.id)}
                            aria-label={`Editar ${candidate.nombre} ${candidate.apellidos}`}
                          >
                            ✏️ Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;

