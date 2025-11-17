import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../components/Dashboard';

// Mock fetch
global.fetch = jest.fn();

const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

const renderDashboard = () => {
  return render(
    <BrowserRouter>
      <Dashboard />
    </BrowserRouter>
  );
};

describe('Dashboard Component', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  it('renders dashboard header', () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ candidates: [], total: 0 }),
    } as Response);

    renderDashboard();
    expect(screen.getByText('Dashboard del Reclutador')).toBeInTheDocument();
  });

  it('renders add candidate button', () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ candidates: [], total: 0 }),
    } as Response);

    renderDashboard();
    expect(screen.getByText('+ Añadir Candidato')).toBeInTheDocument();
  });

  it('displays loading message while fetching', () => {
    mockFetch.mockImplementation(() => new Promise(() => {})); // Never resolves

    renderDashboard();
    expect(screen.getByText('Cargando candidatos...')).toBeInTheDocument();
  });

  it('displays empty state when no candidates', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ candidates: [], total: 0 }),
    } as Response);

    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/No hay candidatos registrados aún/i)).toBeInTheDocument();
    });
  });

  it('displays candidates list', async () => {
    const mockCandidates = [
      {
        id: 1,
        nombre: 'Juan',
        apellidos: 'Pérez',
        email: 'juan@example.com',
        telefono: '123456789',
        direccion: null,
        educacion: 'Ingeniería',
        experienciaLaboral: null,
        cvPath: null,
        createdAt: '2025-11-15T10:00:00Z',
        updatedAt: '2025-11-15T10:00:00Z'
      },
      {
        id: 2,
        nombre: 'María',
        apellidos: 'García',
        email: 'maria@example.com',
        telefono: '987654321',
        direccion: null,
        educacion: null,
        experienciaLaboral: null,
        cvPath: null,
        createdAt: '2025-11-15T11:00:00Z',
        updatedAt: '2025-11-15T11:00:00Z'
      }
    ];

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ candidates: mockCandidates, total: 2 }),
    } as Response);

    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
      expect(screen.getByText('María García')).toBeInTheDocument();
      expect(screen.getByText('juan@example.com')).toBeInTheDocument();
    });
  });

  it('displays error message on fetch failure', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/Error al cargar los candidatos/i)).toBeInTheDocument();
    });
  });

  it('displays edit button for each candidate', async () => {
    const mockCandidates = [
      {
        id: 1,
        nombre: 'Juan',
        apellidos: 'Pérez',
        email: 'juan@example.com',
        telefono: '123456789',
        direccion: null,
        educacion: null,
        experienciaLaboral: null,
        cvPath: null,
        createdAt: '2025-11-15T10:00:00Z',
        updatedAt: '2025-11-15T10:00:00Z'
      }
    ];

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ candidates: mockCandidates, total: 1 }),
    } as Response);

    renderDashboard();
    
    await waitFor(() => {
      const editButtons = screen.getAllByText('✏️ Editar');
      expect(editButtons.length).toBeGreaterThan(0);
    });
  });
});



