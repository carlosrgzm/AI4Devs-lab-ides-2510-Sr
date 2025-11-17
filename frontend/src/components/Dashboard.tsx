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
  const [searchTerm, setSearchTerm] = useState('');
  const [educationFilter, setEducationFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false
  });

  useEffect(() => {
    // Reset to page 1 when search or filter changes
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [searchTerm, educationFilter]);

  useEffect(() => {
    fetchCandidates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, educationFilter, pagination.page, pagination.limit]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Build query parameters
      const params = new URLSearchParams();
      if (searchTerm.trim()) {
        params.append('search', searchTerm.trim());
      }
      if (educationFilter.trim()) {
        params.append('educacion', educationFilter.trim());
      }
      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());
      
      const queryString = params.toString();
      const url = `${API_URL}/api/candidates?${queryString}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar los candidatos');
      }

      const data = await response.json();
      setCandidates(data.candidates || []);
      setPagination({
        page: data.page || 1,
        limit: data.limit || 10,
        total: data.total || 0,
        totalPages: data.totalPages || 1,
        hasNextPage: data.hasNextPage || false,
        hasPreviousPage: data.hasPreviousPage || false
      });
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

  const handleDeleteCandidate = async (candidateId: number, nombre: string, apellidos: string) => {
    if (!window.confirm(`¿Estás seguro de que quieres eliminar a ${nombre} ${apellidos}? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/candidates/${candidateId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Error al eliminar el candidato');
      }

      // Refresh the list
      await fetchCandidates();
    } catch (err: any) {
      console.error('Error deleting candidate:', err);
      alert(err.message || 'Error al eliminar el candidato. Inténtalo de nuevo más tarde.');
    }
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

        {!loading && !error && (
          <div className="filters-section">
            <div className="filter-group">
              <label htmlFor="search-input">Buscar:</label>
              <input
                id="search-input"
                type="text"
                placeholder="Buscar por nombre, apellidos o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <label htmlFor="education-filter">Filtrar por educación:</label>
              <input
                id="education-filter"
                type="text"
                placeholder="Ej: Ingeniería..."
                value={educationFilter}
                onChange={(e) => setEducationFilter(e.target.value)}
                className="filter-input"
              />
            </div>
            {(searchTerm || educationFilter) && (
              <button
                className="btn-clear-filters"
                onClick={() => {
                  setSearchTerm('');
                  setEducationFilter('');
                }}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}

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
            <div className="candidates-header">
              <h2>Candidatos ({pagination.total})</h2>
              {pagination.totalPages > 1 && (
                <div className="pagination-info">
                  Página {pagination.page} de {pagination.totalPages}
                </div>
              )}
            </div>
            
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
                          <div className="action-buttons">
                            <button
                              className="btn-edit"
                              onClick={() => handleEditCandidate(candidate.id)}
                              aria-label={`Editar ${candidate.nombre} ${candidate.apellidos}`}
                            >
                              ✏️ Editar
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => handleDeleteCandidate(candidate.id, candidate.nombre, candidate.apellidos)}
                              aria-label={`Eliminar ${candidate.nombre} ${candidate.apellidos}`}
                            >
                              🗑️ Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="pagination-controls">
                <button
                  className="btn-pagination"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={!pagination.hasPreviousPage || loading}
                  aria-label="Página anterior"
                >
                  ← Anterior
                </button>
                <span className="pagination-info-text">
                  Página {pagination.page} de {pagination.totalPages}
                </span>
                <button
                  className="btn-pagination"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={!pagination.hasNextPage || loading}
                  aria-label="Página siguiente"
                >
                  Siguiente →
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;

