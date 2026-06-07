export const eventos = [
    {
        id: 1,
        nombre: "Congreso Tecnología 2026",
        descripcion: "Evento enfocado en innovación tecnológica, tendencias digitales y nuevas herramientas para estudiantes y profesionales.",
        modalidad: "Virtual",
        categoria: "Tecnológico",
        imagen: "https://picsum.photos/400/200?random=1",
        fechaInicio: "2026-08-15",
        fechaFin: "2026-08-17",
        ubicacion: null,
        enlace: "https://zoom.us/j/congreso2026",
        capacidadMaxima: 150,
        estado: "Publicado",
        modalidadInscripcion: "Abierta",
        codigosInvitacion: [],
        monto: 250,
        ticketTipos: [
            {
                id: "early",
                nombre: "Early Bird",
                descripcion: "Acceso completo al evento; aplica hasta 30 días antes del inicio",
                precio: 150,
                disponibilidad: "Limitada (20% del cupo total)",
                cupoMaximo: 30
            },
            {
                id: "general",
                nombre: "General",
                descripcion: "Acceso completo al evento en fechas regulares",
                precio: 250,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "estudiante",
                nombre: "Estudiante",
                descripcion: "Acceso completo; requiere carné universitario vigente",
                precio: 100,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "sesion",
                nombre: "Sesión individual",
                descripcion: "Acceso únicamente a la sesión seleccionada",
                precio: 50,
                disponibilidad: "Según cupo de sesión"
            },
            {
                id: "vip",
                nombre: "VIP / Patrocinador",
                descripcion: "Acceso completo + beneficios exclusivos (kit, networking, grabaciones)",
                precio: 500,
                disponibilidad: "Máximo 10 por evento",
                cupoMaximo: 10
            }
        ],
        sesiones: [
            {
                id: 1,
                titulo: "Apertura del evento",
                ponente: "Dr. Juan Pérez",
                fechaInicio: "2026-08-15",
                horaInicio: "09:00",
                horaFin: "09:30",
                sala: "Sala Principal Virtual",
                enlace: "https://zoom.us/j/congreso2026-1",
                cupoMaximo: 150,
                materiales: [
                    { nombre: "Presentación PDF", url: "#" },
                    { nombre: "Código de ejemplos", url: "#" }
                ]
            },
            {
                id: 2,
                titulo: "Conferencia principal sobre tecnología",
                ponente: "Ing. María García",
                fechaInicio: "2026-08-15",
                horaInicio: "09:45",
                horaFin: "11:00",
                sala: "Sala Principal Virtual",
                enlace: "https://zoom.us/j/congreso2026-1",
                cupoMaximo: 150,
                materiales: [
                    { nombre: "Diapositivas", url: "#" }
                ]
            },
            {
                id: 3,
                titulo: "Taller interactivo",
                ponente: "Arq. Carlos López",
                fechaInicio: "2026-08-15",
                horaInicio: "11:15",
                horaFin: "12:45",
                sala: "Sala de Talleres Virtual",
                enlace: "https://zoom.us/j/congreso2026-2",
                cupoMaximo: 80,
                materiales: [
                    { nombre: "Ejercicios prácticos", url: "#" }
                ]
            },
            {
                id: 4,
                titulo: "Cierre y preguntas",
                ponente: "Dra. Rosa Martínez",
                fechaInicio: "2026-08-17",
                horaInicio: "14:00",
                horaFin: "15:00",
                sala: "Sala Principal Virtual",
                enlace: "https://zoom.us/j/congreso2026-1",
                cupoMaximo: 150,
                materiales: []
            }
        ]
    },
    {
        id: 2,
        nombre: "Seminario Académico",
        descripcion: "Charlas y talleres para fortalecer el aprendizaje, la investigación y el desarrollo académico.",
        modalidad: "Presencial",
        categoria: "Académico",
        imagen: "https://picsum.photos/400/200?random=2",
        fechaInicio: "2026-09-04",
        fechaFin: "2026-09-04",
        ubicacion: "Auditorio Central",
        enlace: null,
        capacidadMaxima: 120,
        estado: "Publicado",
        modalidadInscripcion: "Con aprobación",
        codigosInvitacion: [],
        monto: 175,
        ticketTipos: [
            {
                id: "early",
                nombre: "Early Bird",
                descripcion: "Acceso completo al evento; aplica hasta 30 días antes del inicio",
                precio: 150,
                disponibilidad: "Limitada (20% del cupo total)",
                cupoMaximo: 24
            },
            {
                id: "general",
                nombre: "General",
                descripcion: "Acceso completo al evento en fechas regulares",
                precio: 250,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "estudiante",
                nombre: "Estudiante",
                descripcion: "Acceso completo; requiere carné universitario vigente",
                precio: 100,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "sesion",
                nombre: "Sesión individual",
                descripcion: "Acceso únicamente a la sesión seleccionada",
                precio: 50,
                disponibilidad: "Según cupo de sesión"
            },
            {
                id: "vip",
                nombre: "VIP / Patrocinador",
                descripcion: "Acceso completo + beneficios exclusivos (kit, networking, grabaciones)",
                precio: 500,
                disponibilidad: "Máximo 10 por evento",
                cupoMaximo: 10
            }
        ],
        sesiones: [
            {
                id: 1,
                titulo: "Registro de participantes",
                ponente: "Personal administrativo",
                fechaInicio: "2026-09-04",
                horaInicio: "13:30",
                horaFin: "14:00",
                sala: "Vestíbulo del Auditorio",
                enlace: null,
                cupoMaximo: 120,
                materiales: []
            },
            {
                id: 2,
                titulo: "Panel académico",
                ponente: "Prof. Andrés Rodríguez",
                fechaInicio: "2026-09-04",
                horaInicio: "14:00",
                horaFin: "15:30",
                sala: "Auditorio Principal",
                enlace: null,
                cupoMaximo: 120,
                materiales: [
                    { nombre: "Resumen de investigaciones", url: "#" }
                ]
            },
            {
                id: 3,
                titulo: "Mesa de trabajo",
                ponente: "Equipo de investigadores",
                fechaInicio: "2026-09-04",
                horaInicio: "15:45",
                horaFin: "17:00",
                sala: "Salas A, B y C",
                enlace: null,
                cupoMaximo: 40,
                materiales: [
                    { nombre: "Guía de temas", url: "#" }
                ]
            },
            {
                id: 4,
                titulo: "Entrega de constancias",
                ponente: "Coordinador del evento",
                fechaInicio: "2026-09-04",
                horaInicio: "17:00",
                horaFin: "17:30",
                sala: "Vestíbulo del Auditorio",
                enlace: null,
                cupoMaximo: 120,
                materiales: []
            }
        ]
    },
    {
        id: 3,
        nombre: "Festival Cultural",
        descripcion: "Muestras artísticas, música y actividades culturales para compartir talento y creatividad.",
        modalidad: "Híbrida",
        categoria: "Cultural",
        imagen: "https://picsum.photos/400/200?random=3",
        fechaInicio: "2026-10-12",
        fechaFin: "2026-10-12",
        ubicacion: "Centro Cultural",
        enlace: "https://youtube.com/live/festival2026",
        capacidadMaxima: 220,
        estado: "Publicado",
        modalidadInscripcion: "Abierta",
        codigosInvitacion: [],
        monto: 90,
        ticketTipos: [
            {
                id: "early",
                nombre: "Early Bird",
                descripcion: "Acceso completo al evento; aplica hasta 30 días antes del inicio",
                precio: 150,
                disponibilidad: "Limitada (20% del cupo total)",
                cupoMaximo: 44
            },
            {
                id: "general",
                nombre: "General",
                descripcion: "Acceso completo al evento en fechas regulares",
                precio: 250,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "estudiante",
                nombre: "Estudiante",
                descripcion: "Acceso completo; requiere carné universitario vigente",
                precio: 100,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "sesion",
                nombre: "Sesión individual",
                descripcion: "Acceso únicamente a la sesión seleccionada",
                precio: 50,
                disponibilidad: "Según cupo de sesión"
            },
            {
                id: "vip",
                nombre: "VIP / Patrocinador",
                descripcion: "Acceso completo + beneficios exclusivos (kit, networking, grabaciones)",
                precio: 500,
                disponibilidad: "Máximo 10 por evento",
                cupoMaximo: 10
            }
        ],
        sesiones: [
            {
                id: 1,
                titulo: "Presentación de bienvenida",
                ponente: "Director del Centro Cultural",
                fechaInicio: "2026-10-12",
                horaInicio: "16:30",
                horaFin: "17:00",
                sala: "Escenario Principal / Transmisión en vivo",
                enlace: "https://youtube.com/live/festival2026",
                cupoMaximo: 220,
                materiales: []
            },
            {
                id: 2,
                titulo: "Muestra artística",
                ponente: "Artistas locales",
                fechaInicio: "2026-10-12",
                horaInicio: "17:00",
                horaFin: "18:30",
                sala: "Escenario Principal / Salas de exposición",
                enlace: "https://youtube.com/live/festival2026",
                cupoMaximo: 220,
                materiales: []
            },
            {
                id: 3,
                titulo: "Concierto cultural",
                ponente: "Banda local",
                fechaInicio: "2026-10-12",
                horaInicio: "18:45",
                horaFin: "20:00",
                sala: "Escenario Principal",
                enlace: "https://youtube.com/live/festival2026",
                cupoMaximo: 220,
                materiales: []
            },
            {
                id: 4,
                titulo: "Cierre del festival",
                ponente: "Organizadores",
                fechaInicio: "2026-10-12",
                horaInicio: "20:00",
                horaFin: "20:30",
                sala: "Escenario Principal",
                enlace: "https://youtube.com/live/festival2026",
                cupoMaximo: 220,
                materiales: []
            }
        ]
    },
    {
        id: 4,
        nombre: "Taller de Innovación",
        descripcion: "Espacio práctico para desarrollar nuevas ideas, prototipos y soluciones creativas.",
        modalidad: "Virtual",
        categoria: "Tecnológico",
        imagen: "https://picsum.photos/400/200?random=4",
        fechaInicio: "2026-11-20",
        fechaFin: "2026-11-22",
        ubicacion: null,
        enlace: "https://meet.google.com/taller-innovacion",
        capacidadMaxima: 80,
        estado: "Publicado",
        modalidadInscripcion: "Por invitación",
        codigosInvitacion: ["INV-2026-001", "INV-2026-002", "INV-2026-003"],
        monto: 125,
        ticketTipos: [
            {
                id: "early",
                nombre: "Early Bird",
                descripcion: "Acceso completo al evento; aplica hasta 30 días antes del inicio",
                precio: 150,
                disponibilidad: "Limitada (20% del cupo total)",
                cupoMaximo: 16
            },
            {
                id: "general",
                nombre: "General",
                descripcion: "Acceso completo al evento en fechas regulares",
                precio: 250,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "estudiante",
                nombre: "Estudiante",
                descripcion: "Acceso completo; requiere carné universitario vigente",
                precio: 100,
                disponibilidad: "Hasta agotar cupo"
            },
            {
                id: "sesion",
                nombre: "Sesión individual",
                descripcion: "Acceso únicamente a la sesión seleccionada",
                precio: 50,
                disponibilidad: "Según cupo de sesión"
            },
            {
                id: "vip",
                nombre: "VIP / Patrocinador",
                descripcion: "Acceso completo + beneficios exclusivos (kit, networking, grabaciones)",
                precio: 500,
                disponibilidad: "Máximo 10 por evento",
                cupoMaximo: 10
            }
        ],
        sesiones: [
            {
                id: 1,
                titulo: "Introducción al reto",
                ponente: "Ing. Software Pablo Núñez",
                fechaInicio: "2026-11-20",
                horaInicio: "10:00",
                horaFin: "10:45",
                sala: "Sala de innovación 1",
                enlace: "https://meet.google.com/taller-innovacion",
                cupoMaximo: 80,
                materiales: [
                    { nombre: "Brief del reto", url: "#" }
                ]
            },
            {
                id: 2,
                titulo: "Ideación guiada",
                ponente: "Diseñador UX Sofía Rodríguez",
                fechaInicio: "2026-11-20",
                horaInicio: "11:00",
                horaFin: "12:30",
                sala: "Sala de innovación 1",
                enlace: "https://meet.google.com/taller-innovacion",
                cupoMaximo: 80,
                materiales: [
                    { nombre: "Plantilla de ideación", url: "#" },
                    { nombre: "Casos de éxito", url: "#" }
                ]
            },
            {
                id: 3,
                titulo: "Prototipado rápido",
                ponente: "Especialista en prototipos Lucas Gómez",
                fechaInicio: "2026-11-21",
                horaInicio: "09:00",
                horaFin: "12:00",
                sala: "Sala de innovación 2",
                enlace: "https://meet.google.com/taller-innovacion-2",
                cupoMaximo: 40,
                materiales: [
                    { nombre: "Herramientas recomendadas", url: "#" }
                ]
            },
            {
                id: 4,
                titulo: "Presentación de soluciones",
                ponente: "Panel de expertos",
                fechaInicio: "2026-11-22",
                horaInicio: "14:00",
                horaFin: "16:00",
                sala: "Sala de innovación 1",
                enlace: "https://meet.google.com/taller-innovacion",
                cupoMaximo: 80,
                materiales: []
            }
        ]
    }
];

export const obtenerEventoPorId = (idEvento) =>
    eventos.find((evento) => evento.id === Number(idEvento));

// Función para validar si un usuario puede inscribirse (24 horas antes)
export const puedeInscribirse = (evento) => {
    const ahora = new Date();
    const fechaInicio = new Date(evento.fechaInicio);
    const horasRestantes = (fechaInicio - ahora) / (1000 * 60 * 60);
    return horasRestantes > 24;
};

// Función para validar si puede cancelar su inscripción (48 horas antes)
export const puedeCancelarInscripcion = (evento) => {
    const ahora = new Date();
    const fechaInicio = new Date(evento.fechaInicio);
    const horasRestantes = (fechaInicio - ahora) / (1000 * 60 * 60);
    return horasRestantes > 48;
};

// Función para detectar traslapes de sesiones para un usuario
export const existeTraslape = (sessionesUsuario, nuevaSesion) => {
    return sessionesUsuario.some(sesion => {
        const inicio1 = new Date(`${sesion.fechaInicio}T${sesion.horaInicio}`);
        const fin1 = new Date(`${sesion.fechaInicio}T${sesion.horaFin}`);
        const inicio2 = new Date(`${nuevaSesion.fechaInicio}T${nuevaSesion.horaInicio}`);
        const fin2 = new Date(`${nuevaSesion.fechaInicio}T${nuevaSesion.horaFin}`);
        
        return (inicio1 < fin2 && fin1 > inicio2);
    });
};
