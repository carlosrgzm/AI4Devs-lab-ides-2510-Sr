import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AddCandidateForm from '../components/AddCandidateForm';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock fetch
global.fetch = jest.fn();
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

const renderForm = () => {
  return render(
    <BrowserRouter>
      <AddCandidateForm />
    </BrowserRouter>
  );
};

describe('AddCandidateForm Component', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    mockNavigate.mockClear();
  });

  it('renders form title', () => {
    renderForm();
    expect(screen.getByText('Añadir Nuevo Candidato')).toBeInTheDocument();
  });

  it('renders all required fields', () => {
    renderForm();
    expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Apellidos/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Correo Electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Teléfono/i)).toBeInTheDocument();
  });

  it('shows validation errors for empty required fields', async () => {
    renderForm();
    
    const submitButton = screen.getByText('Guardar Candidato');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/El nombre es obligatorio/i)).toBeInTheDocument();
      expect(screen.getByText(/Los apellidos son obligatorios/i)).toBeInTheDocument();
    });
  });

  it('validates email format', async () => {
    renderForm();
    
    const emailInput = screen.getByLabelText(/Correo Electrónico/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    
    const nombreInput = screen.getByLabelText(/Nombre/i);
    const apellidosInput = screen.getByLabelText(/Apellidos/i);
    const telefonoInput = screen.getByLabelText(/Teléfono/i);
    
    fireEvent.change(nombreInput, { target: { value: 'Test' } });
    fireEvent.change(apellidosInput, { target: { value: 'User' } });
    fireEvent.change(telefonoInput, { target: { value: '123456789' } });

    const submitButton = screen.getByText('Guardar Candidato');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/formato del correo electrónico/i)).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'El candidato ha sido añadido correctamente.',
        candidate: { id: 1, nombre: 'Test', apellidos: 'User', email: 'test@example.com' }
      }),
    } as Response);

    renderForm();
    
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText(/Apellidos/i), { target: { value: 'User' } });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), { target: { value: '123456789' } });

    const submitButton = screen.getByText('Guardar Candidato');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/candidates'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer dummy-token'
          })
        })
      );
    });
  });

  it('displays success message after successful submission', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'El candidato ha sido añadido correctamente.',
        candidate: { id: 1, nombre: 'Test', apellidos: 'User', email: 'test@example.com' }
      }),
    } as Response);

    renderForm();
    
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText(/Apellidos/i), { target: { value: 'User' } });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), { target: { value: '123456789' } });

    const submitButton = screen.getByText('Guardar Candidato');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/añadido correctamente/i)).toBeInTheDocument();
    });
  });

  it('displays error message on API error', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        error: 'Validation Error',
        message: 'Hay errores en los datos proporcionados',
        errors: [{ field: 'email', message: 'Este correo electrónico ya está registrado' }]
      }),
    } as Response);

    renderForm();
    
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText(/Apellidos/i), { target: { value: 'User' } });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), { target: { value: 'duplicate@example.com' } });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), { target: { value: '123456789' } });

    const submitButton = screen.getByText('Guardar Candidato');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Este correo electrónico ya está registrado/i)).toBeInTheDocument();
    });
  });

  it('navigates back to dashboard on cancel', () => {
    renderForm();
    
    const cancelButton = screen.getByText('Cancelar');
    fireEvent.click(cancelButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});



