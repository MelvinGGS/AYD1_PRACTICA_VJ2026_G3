export const eventos = [
    {
        id: 1,
        titulo: "Congreso Tecnología 2026",
        descripcion: "Evento enfocado en innovación tecnológica, tendencias digitales y nuevas herramientas para estudiantes y profesionales.",
        modalidad: "Virtual",
        categoria: "Tecnológico",
        imagen: "https://picsum.photos/400/200?random=1",
        fechaInicio: "2026-08-15",
        hora: "09:00",
        ubicacion: "Plataforma EVENTCORE",
        capacidad: 150,
        tipoEntrada: "General",
        monto: 250,
        sesiones: [
            "Apertura del evento",
            "Conferencia principal sobre tecnología",
            "Taller interactivo",
            "Cierre y preguntas"
        ]
    },
    {
        id: 2,
        titulo: "Seminario Académico",
        descripcion: "Charlas y talleres para fortalecer el aprendizaje, la investigación y el desarrollo académico.",
        modalidad: "Presencial",
        categoria: "Académico",
        imagen: "https://picsum.photos/400/200?random=2",
        fechaInicio: "2026-09-04",
        hora: "14:00",
        ubicacion: "Auditorio Central",
        capacidad: 120,
        tipoEntrada: "General",
        monto: 175,
        sesiones: [
            "Registro de participantes",
            "Panel académico",
            "Mesa de trabajo",
            "Entrega de constancias"
        ]
    },
    {
        id: 3,
        titulo: "Festival Cultural",
        descripcion: "Muestras artísticas, música y actividades culturales para compartir talento y creatividad.",
        modalidad: "Híbrida",
        categoria: "Cultural",
        imagen: "https://picsum.photos/400/200?random=3",
        fechaInicio: "2026-10-12",
        hora: "16:30",
        ubicacion: "Centro Cultural y transmisión en línea",
        capacidad: 220,
        tipoEntrada: "General",
        monto: 90,
        sesiones: [
            "Presentación de bienvenida",
            "Muestra artística",
            "Concierto cultural",
            "Cierre del festival"
        ]
    },
    {
        id: 4,
        titulo: "Taller de Innovación",
        descripcion: "Espacio práctico para desarrollar nuevas ideas, prototipos y soluciones creativas.",
        modalidad: "Virtual",
        categoria: "Tecnológico",
        imagen: "https://picsum.photos/400/200?random=4",
        fechaInicio: "2026-11-20",
        hora: "10:00",
        ubicacion: "Sala virtual de talleres",
        capacidad: 80,
        tipoEntrada: "Taller",
        monto: 125,
        sesiones: [
            "Introducción al reto",
            "Ideación guiada",
            "Prototipado rápido",
            "Presentación de soluciones"
        ]
    }
];

export const obtenerEventoPorId = (idEvento) =>
    eventos.find((evento) => evento.id === Number(idEvento));
