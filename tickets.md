Ticket 1 – UI: Botón y formulario “Añadir Candidato”

Título
UI – Añadir candidato desde el dashboard del reclutador

Descripción
Como reclutador, quiero ver un botón claramente visible en mi dashboard para añadir un nuevo candidato y, al hacer clic, acceder a un formulario intuitivo donde pueda introducir todos sus datos básicos, de forma rápida y sencilla.

Alcance
•	Añadir un botón/enlace “Añadir candidato” en la página principal del dashboard del reclutador.
•	Diseñar y maquetar el formulario de alta de candidato.
•	Asegurar que la interfaz es clara, usable e intuitiva en desktop y dispositivos móviles.

Campos del formulario (UI)
•	Nombre (obligatorio)
•	Apellidos (obligatorio)
•	Correo electrónico (obligatorio)
•	Teléfono (obligatorio)
•	Dirección (opcional u obligatorio según decisión de negocio)
•	Educación (texto/autocompletado)
•	Experiencia laboral (texto/autocompletado)
•	Campo para subir CV (PDF/DOCX) – solo UI, la lógica se implementa en el Ticket 3

Criterios de aceptación
1.	Accesibilidad de la función
•	Desde el dashboard del reclutador se ve un botón o enlace claramente identificable como “Añadir candidato”.
•	El botón es visible sin necesidad de hacer scroll en resoluciones estándar de escritorio.
2.	Navegación y formulario
•	Al hacer clic en “Añadir candidato”, se muestra la página/formulario de alta de candidato.
•	El diseño del formulario sigue el estilo visual del ATS (tipografías, colores, espaciados).
3.	Validaciones en UI (básicas)
•	Los campos obligatorios se marcan visualmente como obligatorios.
•	Si el usuario intenta enviar el formulario con campos obligatorios vacíos, se muestran mensajes de error claros junto a cada campo.
•	El campo email valida el formato básico en cliente (por ejemplo, usuario@dominio.com).
4.	Autocompletado (a nivel de UI)
•	Los campos Educación y Experiencia laboral ofrecen autocompletado cuando el usuario empieza a escribir (los datos reales se obtendrán de backend; el comportamiento mínimo de UI debe estar preparado).
•	Si no hay sugerencias, se permite escribir libremente.
5.	Responsividad y compatibilidad
•	El formulario es usable en pantallas de escritorio, tablet y móvil (sin desbordes, textos cortados ni elementos superpuestos).
•	Probado visualmente en al menos Chrome y Firefox en desktop.

Notas técnicas / Diseño
•	Dejar preparado el formulario para conectarse con la API del Ticket 2.
•	Utilizar componentes reutilizables de formularios ya existentes en la aplicación siempre que sea posible.
•	Seguir las guías de accesibilidad básicas (labels asociados, textos alternativos, contraste suficiente).

⸻

Ticket 2 – Backend: Creación de candidato y validaciones

Título
Backend – Endpoint para crear candidato en el ATS

Descripción
Como sistema ATS, necesito un endpoint backend que reciba los datos del formulario de alta de candidato, los valide y los persista en la base de datos, devolviendo respuestas claras tanto en caso de éxito como de error.

Alcance
•	Crear endpoint/acción para crear un candidato (por ejemplo: POST /api/candidates).
•	Validar los datos recibidos (servidor).
•	Guardar la información en la base de datos.
•	Devolver respuestas estructuradas para que el frontend pueda mostrar mensajes de éxito/errores.
•	Manejar errores y excepciones del servidor.

Datos a procesar
•	nombre
•	apellidos
•	email
•	teléfono
•	dirección
•	educación
•	experiencia_laboral
•	(Referencia al CV si aplica desde Ticket 3; dejar campo preparado)

Criterios de aceptación
1.	Creación de candidato
•	Al recibir una petición POST con todos los datos obligatorios válidos, se crea un registro de candidato en la base de datos.
•	El endpoint devuelve un código de estado 201 Created (o equivalente) y un cuerpo con el identificador del candidato y un mensaje de éxito.
2.	Validación de datos (servidor)
•	Si el email no tiene un formato válido, el endpoint devuelve 400 Bad Request (o similar) con un mensaje de error específico para el campo email.
•	Si faltan campos obligatorios, se devuelve un listado de errores por campo (ej. nombre, apellidos, email, teléfono).
•	Opcional: si se requiere unicidad de email/telefono, el backend debe rechazar duplicados con un mensaje claro.
3.	Manejo de errores/Excepciones
•	Si ocurre un error inesperado (por ejemplo, fallo de base de datos o de conexión), el backend devuelve un error genérico (5xx) con un mensaje entendible para el usuario final (por ejemplo: “Ha ocurrido un problema al guardar el candidato. Inténtalo de nuevo más tarde.”), sin filtrar detalles internos.
•	Los errores se registran en el sistema de logs (con stack trace para diagnóstico interno).
4.	Seguridad básica
•	Solo usuarios autenticados con rol de reclutador (o permisos equivalentes) pueden acceder al endpoint de creación de candidatos.
•	Se valida el token/sesión antes de procesar los datos.
•	No se permiten métodos distintos de POST para la creación de candidato (GET debe estar deshabilitado para datos sensibles).
5.	Integración con frontend
•	El formato de respuesta de éxito incluye un campo message que el frontal pueda mostrar en la confirmación (“El candidato ha sido añadido correctamente.”).
•	El formato de respuesta de error incluye un objeto/array de errores por campo para poder mostrarlos en la UI.

Notas técnicas
•	Actualizar/crear el modelo y la migración de candidatos (o equivalente).
•	Definir DTOs/requests validados según el framework (por ejemplo, Form Request en Laravel, etc.).
•	Documentar el endpoint en la API (OpenAPI/Swagger o similar, si existe).

⸻

Ticket 3 – Carga de CV, Seguridad y Privacidad de datos

Título
Backend + Infra – Carga de CV del candidato y seguridad/privacidad de datos

Descripción
Como reclutador, necesito poder subir el CV del candidato en formato PDF o DOCX, y como sistema ATS necesito garantizar la seguridad, privacidad y correcto manejo de estos ficheros y de los datos personales.

Alcance
•	Implementar la lógica de subida de documentos (CV) asociada al candidato.
•	Validar formato y tamaño del archivo.
•	Definir la ubicación de almacenamiento (seguro) y la forma de acceder al documento.
•	Asegurar la protección de datos personales y el cumplimiento de buenas prácticas de seguridad.

Criterios de aceptación
1.	Carga de documentos
•	El sistema acepta CV en formato PDF o DOCX.
•	Si el archivo tiene una extensión o tipo de contenido diferente, se rechaza la subida con un mensaje de error claro.
•	Se define y aplica un tamaño máximo permitido (por ejemplo, 5 MB; ajustar según decisión de negocio). Archivos superiores son rechazados con mensaje de error.
2.	Asociación a candidato
•	El CV se almacena en un repositorio seguro (filesystem/objeto en nube) y se guarda en la base de datos la referencia al archivo (ruta/URL segura, id de storage, etc.).
•	Cada candidato puede tener al menos un CV asociado.
•	Desde el detalle del candidato (en futuras pantallas) se debe poder recuperar el enlace seguro al CV (aunque la UI de detalle puede estar fuera de este ticket, la parte de backend debe dejarlo listo).
3.	Seguridad y privacidad
•	Los documentos no deben ser accesibles públicamente sin autenticación (no URLs públicas sin protección).
•	Solo usuarios autenticados con permisos adecuados pueden descargar/ver el CV del candidato.
•	Los datos personales y el CV se transportan únicamente sobre HTTPS.
•	No se loguean datos sensibles ni el contenido del CV, solo metadatos estrictamente necesarios (nombre de archivo, tamaño, tipo MIME, id del candidato, etc.).
4.	Manejo de errores de subida
•	Si falla la conexión con el almacenamiento (disco/servicio externo), el sistema devuelve un mensaje claro al usuario (“No se ha podido subir el CV. Inténtalo de nuevo más tarde.”).
•	En caso de error, no se debe dejar el candidato en un estado inconsistente (o bien se hace rollback de la creación, o se guarda el candidato sin CV y se notifica claramente).
5.	Compatibilidad y pruebas
•	Subida de documentos probada en navegadores modernos (Chrome, Firefox, Edge) al menos en desktop.
•	Verificación de que el sistema funciona correctamente en diferentes dispositivos (subida desde portátil y, si aplica, desde móvil/tablet).

Notas técnicas
•	Reutilizar la infraestructura de subida de ficheros existente si ya hay (por ejemplo, storage S3, Azure Blob, etc.).
•	Configurar cabeceras apropiadas para evitar caché no deseada y gestión correcta de descargas.
•	Revisar alineación con políticas internas de protección de datos (GDPR u otras) y con el tiempo de retención de CVs.