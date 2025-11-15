import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './AddCandidateForm.css';

interface FormData {
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion: string;
  educacion: string;
  experiencia_laboral: string;
  cv: File | null;
}

interface FormErrors {
  [key: string]: string;
}

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

const EditCandidateForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccion: '',
    educacion: '',
    experiencia_laboral: '',
    cv: null
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [hasExistingCV, setHasExistingCV] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCandidate();
    }
  }, [id]);

  const fetchCandidate = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/api/candidates/${id}`, {
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar el candidato');
      }

      const data = await response.json();
      const candidate = data.candidate;

      setFormData({
        nombre: candidate.nombre || '',
        apellidos: candidate.apellidos || '',
        email: candidate.email || '',
        telefono: candidate.telefono || '',
        direccion: candidate.direccion || '',
        educacion: candidate.educacion || '',
        experiencia_laboral: candidate.experienciaLaboral || '',
        cv: null
      });

      setHasExistingCV(!!candidate.cvPath);
    } catch (err: any) {
      console.error('Error fetching candidate:', err);
      setSubmitMessage({ type: 'error', text: 'Error al cargar el candidato. Inténtalo de nuevo más tarde.' });
    } finally {
      setIsLoading(false);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }

    if (!formData.apellidos.trim()) {
      newErrors.apellidos = 'Los apellidos son obligatorios';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El correo electrónico es obligatorio';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'El formato del correo electrónico no es válido';
    }

    if (!formData.telefono.trim()) {
      newErrors.telefono = 'El teléfono es obligatorio';
    }

    // Validate CV file if provided
    if (formData.cv) {
      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
      const allowedExtensions = ['.pdf', '.docx', '.doc'];
      const fileExtension = formData.cv.name.toLowerCase().substring(formData.cv.name.lastIndexOf('.'));
      
      if (!allowedTypes.includes(formData.cv.type) && !allowedExtensions.includes(fileExtension)) {
        newErrors.cv = 'Solo se permiten archivos PDF o DOCX';
      } else if (formData.cv.size > 5 * 1024 * 1024) {
        newErrors.cv = 'El archivo no puede exceder 5 MB';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({ ...prev, cv: file }));
    if (errors.cv) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.cv;
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('nombre', formData.nombre.trim());
      formDataToSend.append('apellidos', formData.apellidos.trim());
      formDataToSend.append('email', formData.email.trim());
      formDataToSend.append('telefono', formData.telefono.trim());
      if (formData.direccion.trim()) {
        formDataToSend.append('direccion', formData.direccion.trim());
      }
      if (formData.educacion.trim()) {
        formDataToSend.append('educacion', formData.educacion.trim());
      }
      if (formData.experiencia_laboral.trim()) {
        formDataToSend.append('experiencia_laboral', formData.experiencia_laboral.trim());
      }
      if (formData.cv) {
        formDataToSend.append('cv', formData.cv);
      }

      const response = await fetch(`${API_URL}/api/candidates/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': 'Bearer dummy-token'
        },
        body: formDataToSend
      });

      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        console.error('Error parsing JSON response:', jsonError);
        setSubmitMessage({ type: 'error', text: 'Error al procesar la respuesta del servidor.' });
        setIsSubmitting(false);
        return;
      }

      if (!response.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          const backendErrors: FormErrors = {};
          data.errors.forEach((err: { field: string; message: string }) => {
            backendErrors[err.field] = err.message;
          });
          setErrors(backendErrors);
          setSubmitMessage({ type: 'error', text: data.message || 'Hay errores en el formulario' });
        } else {
          setSubmitMessage({ type: 'error', text: data.message || 'Error al actualizar el candidato' });
        }
        setIsSubmitting(false);
        return;
      }

      // Success
      setSubmitMessage({ type: 'success', text: data.message || 'Candidato actualizado correctamente' });
      
      // Navigate back to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/');
      }, 2000);

    } catch (error: any) {
      console.error('Error submitting form:', error);
      console.error('Error details:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name
      });
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        setSubmitMessage({ type: 'error', text: 'Error de conexión. Verifica que el servidor esté ejecutándose.' });
      } else {
        setSubmitMessage({ type: 'error', text: 'Error de conexión. Inténtalo de nuevo más tarde.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="add-candidate-form-container">
        <div className="loading-message">
          <p>Cargando datos del candidato...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="add-candidate-form-container">
      <div className="form-header">
        <h1>Editar Candidato</h1>
        <button 
          className="btn-back" 
          onClick={() => navigate('/')}
          aria-label="Volver al dashboard"
        >
          ← Volver al Dashboard
        </button>
      </div>

      <form onSubmit={handleSubmit} className="candidate-form" noValidate>
        {submitMessage && (
          <div className={`submit-message ${submitMessage.type}`}>
            {submitMessage.text}
          </div>
        )}

        <div className="form-section">
          <h2>Datos Personales</h2>
          
          <div className="form-group">
            <label htmlFor="nombre">
              Nombre <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              className={errors.nombre ? 'error' : ''}
              aria-required="true"
              aria-invalid={!!errors.nombre}
              aria-describedby={errors.nombre ? 'nombre-error' : undefined}
            />
            {errors.nombre && (
              <span id="nombre-error" className="error-message" role="alert">
                {errors.nombre}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="apellidos">
              Apellidos <span className="required">*</span>
            </label>
            <input
              type="text"
              id="apellidos"
              name="apellidos"
              value={formData.apellidos}
              onChange={handleInputChange}
              className={errors.apellidos ? 'error' : ''}
              aria-required="true"
              aria-invalid={!!errors.apellidos}
              aria-describedby={errors.apellidos ? 'apellidos-error' : undefined}
            />
            {errors.apellidos && (
              <span id="apellidos-error" className="error-message" role="alert">
                {errors.apellidos}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Correo Electrónico <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={errors.email ? 'error' : ''}
              aria-required="true"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <span id="email-error" className="error-message" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="telefono">
              Teléfono <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleInputChange}
              className={errors.telefono ? 'error' : ''}
              aria-required="true"
              aria-invalid={!!errors.telefono}
              aria-describedby={errors.telefono ? 'telefono-error' : undefined}
            />
            {errors.telefono && (
              <span id="telefono-error" className="error-message" role="alert">
                {errors.telefono}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="direccion">Dirección</label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleInputChange}
              aria-describedby="direccion-help"
            />
            <small id="direccion-help" className="help-text">Opcional</small>
          </div>
        </div>

        <div className="form-section">
          <h2>Información Profesional</h2>
          
          <div className="form-group">
            <label htmlFor="educacion">Educación</label>
            <input
              type="text"
              id="educacion"
              name="educacion"
              value={formData.educacion}
              onChange={handleInputChange}
              placeholder="Ej: Licenciatura en Ingeniería Informática"
              aria-describedby="educacion-help"
            />
            <small id="educacion-help" className="help-text">Opcional - Puede incluir autocompletado</small>
          </div>

          <div className="form-group">
            <label htmlFor="experiencia_laboral">Experiencia Laboral</label>
            <textarea
              id="experiencia_laboral"
              name="experiencia_laboral"
              value={formData.experiencia_laboral}
              onChange={handleInputChange}
              rows={4}
              placeholder="Describe la experiencia laboral del candidato..."
              aria-describedby="experiencia-help"
            />
            <small id="experiencia-help" className="help-text">Opcional - Puede incluir autocompletado</small>
          </div>
        </div>

        <div className="form-section">
          <h2>Documentos</h2>
          
          <div className="form-group">
            <label htmlFor="cv">
              CV (PDF/DOCX) <span className="optional">(Opcional)</span>
            </label>
            {hasExistingCV && !formData.cv && (
              <div className="existing-cv-info">
                <p>✓ CV existente disponible. Selecciona un nuevo archivo para reemplazarlo.</p>
              </div>
            )}
            <input
              type="file"
              id="cv"
              name="cv"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              className={errors.cv ? 'error' : ''}
              aria-invalid={!!errors.cv}
              aria-describedby={errors.cv ? 'cv-error' : 'cv-help'}
            />
            {errors.cv ? (
              <span id="cv-error" className="error-message" role="alert">
                {errors.cv}
              </span>
            ) : (
              <small id="cv-help" className="help-text">
                Máximo 5 MB. Formatos permitidos: PDF, DOC, DOCX. {hasExistingCV && 'Dejar vacío para mantener el CV actual.'}
              </small>
            )}
            {formData.cv && (
              <div className="file-info">
                Archivo seleccionado: {formData.cv.name} ({(formData.cv.size / 1024 / 1024).toFixed(2)} MB)
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-cancel"
            disabled={isSubmitting}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCandidateForm;

