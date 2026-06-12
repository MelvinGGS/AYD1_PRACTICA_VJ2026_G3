import React, { useState, useEffect } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const Dashboard = () => {
  const [eventos, setEventos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [ponentes, setPonentes] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [cargando, setCargando] = useState(true);

  const token = localStorage.getItem("token");

  const fetchConPaginacion = async (url) => {
    const respuesta = await fetch(url, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!respuesta.ok) return [];
    const data = await respuesta.json();
    return (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    const cargarTodo = async () => {
      setCargando(true);
      try {
        const [dataEventos, dataUsuarios, dataPonentes, dataSesiones] = await Promise.all([
          fetchConPaginacion("http://localhost:3001/api/eventos"),
          fetchConPaginacion("http://localhost:3001/api/usuarios"),
          fetchConPaginacion("http://localhost:3001/api/ponentes"),
          fetchConPaginacion("http://localhost:3001/api/sesiones"),
        ]);
        setEventos(dataEventos);
        setUsuarios(dataUsuarios);
        setPonentes(dataPonentes);
        setSesiones(dataSesiones);
      } catch (err) {
        console.error("Error al cargar datos del dashboard:", err);
      } finally {
        setCargando(false);
      }
    };
    cargarTodo();
  }, []);

  const eventosActivos = eventos.filter(e => {
    const estado = (e.estado || e.Estado || "").toLowerCase();
    return estado === "publicado";
  }).length;

  const sesionessinSala = sesiones.filter(s => {
    const sala = s.sala || s.Sala || "";
    return sala.trim() === "";
  }).length;

  const inscripcionesPendientes = usuarios.filter(u => {
    const estado = (u.estado || u.Estado || "").toLowerCase();
    return estado === "pendiente";
  }).length;

  const eventosMostrar = eventos
    .sort((a, b) => {
      const fa = new Date(a.fecha_inicio || a.FechaInicio || "");
      const fb = new Date(b.fecha_inicio || b.FechaInicio || "");
      return fb - fa; // Más recientes primero
    })
    .slice(0, 10);

  const obtenerEstadoEvento = (evento) => {
    const capacidad = evento.capacidad_maxima || evento.CapacidadMaxima || evento.capacidad || 0;
    const inscritos = evento.inscritos || evento.Inscritos || 0;
    if (capacidad > 0 && inscritos >= capacidad) return "Lleno";
    if (capacidad > 0 && inscritos / capacidad >= 0.9) return "Casi Lleno";
    return "Próximo";
  };

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return "-";
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString("es-GT");
  };

  const estilos = `
    .db-kpis {
      display: flex;
      gap: 20px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }
    .db-kpi {
      flex: 1;
      min-width: 180px;
      background-color: var(--frosted-white);
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .db-kpi h4 {
      margin: 0 0 10px 0;
      color: var(--frosted-gray);
      font-size: 13px;
    }
    .db-kpi h2 {
      margin: 0;
      font-size: 28px;
      color: var(--text-dark);
    }
    .db-kpi-skeleton {
      height: 28px;
      width: 40px;
      background: #e0e0e0;
      border-radius: 4px;
      animation: db-pulso 1.2s ease-in-out infinite;
    }
    @keyframes db-pulso {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    .db-inferior {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }
    .db-tabla-wrapper {
      flex: 2;
      min-width: 280px;
      background-color: var(--frosted-white);
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow-x: auto;
    }
    .db-tabla-wrapper h3 {
      color: var(--frosted-blue);
      margin-top: 0;
      margin-bottom: 20px;
    }
    .db-tabla {
      width: 100%;
      border-collapse: collapse;
      min-width: 400px;
    }
    .db-tabla th {
      padding: 10px;
      border-bottom: 2px solid var(--frosted-gray);
      background-color: var(--frosted-light);
      text-align: left;
      white-space: nowrap;
    }
    .db-tabla td {
      padding: 10px;
      border-bottom: 1px solid #eee;
      vertical-align: middle;
    }
    .db-alertas {
      flex: 1;
      min-width: 230px;
      background-color: var(--frosted-white);
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .db-alertas h3 {
      color: var(--text-dark);
      margin-top: 0;
      margin-bottom: 20px;
    }
    .db-alertas ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .db-alertas li {
      padding: 12px 0;
      border-bottom: 1px solid #eee;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .db-alertas li:last-child {
      border-bottom: none;
    }
    .db-badge {
      border-radius: 10px;
      padding: 2px 8px;
      font-size: 12px;
      font-weight: bold;
    }
    .db-vacio {
      text-align: center;
      padding: 20px;
      color: #999;
      font-size: 14px;
    }
  `;

  return (
    <AdminLayout titulo="Dashboard Principal">
      <style>{estilos}</style>

      <div className="db-kpis">

        <div className="db-kpi" style={{ borderLeft: '5px solid var(--frosted-blue)' }}>
          <h4>Eventos Publicados</h4>
          {cargando ? <div className="db-kpi-skeleton" /> : <h2>{eventosActivos}</h2>}
        </div>

        <div className="db-kpi" style={{ borderLeft: '5px solid #28a745' }}>
          <h4>Usuarios Registrados</h4>
          {cargando ? <div className="db-kpi-skeleton" /> : <h2>{usuarios.length}</h2>}
        </div>

        <div className="db-kpi" style={{ borderLeft: '5px solid #ffc107' }}>
          <h4>Inscripciones Pendientes</h4>
          {cargando ? <div className="db-kpi-skeleton" /> : <h2>{inscripcionesPendientes}</h2>}
        </div>

        <div className="db-kpi" style={{ borderLeft: '5px solid #6c757d' }}>
          <h4>Ponentes Registrados</h4>
          {cargando ? <div className="db-kpi-skeleton" /> : <h2>{ponentes.length}</h2>}
        </div>

      </div>

      <div className="db-inferior">

        <div className="db-tabla-wrapper">
          <h3>Eventos Recientes</h3>
          {cargando ? (
            <p className="db-vacio">Cargando...</p>
          ) : eventosMostrar.length === 0 ? (
            <p className="db-vacio">No hay eventos recientes.</p>
          ) : (
            <table className="db-tabla">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Fecha</th>
                  <th>Capacidad</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {eventosMostrar.map(evento => {
                  const id = evento.id_evento || evento.ID;
                  const nombre = evento.nombre || evento.Nombre || "Sin nombre";
                  const fecha = formatearFecha(evento.fecha_inicio || evento.FechaInicio);
                  const capacidad = evento.capacidad_maxima || evento.CapacidadMaxima || evento.capacidad || 0;
                  const inscritos = evento.inscritos || evento.Inscritos || 0;
                  const estadoEvento = obtenerEstadoEvento(evento);

                  return (
                    <tr key={id}>
                      <td style={{ fontWeight: 'bold' }}>{nombre}</td>
                      <td>{fecha}</td>
                      <td>{inscritos}/{capacidad}</td>
                      <td>
                        <span style={{
                          backgroundColor: estadoEvento === 'Lleno' ? '#f8d7da' : estadoEvento === 'Casi Lleno' ? '#fff3cd' : '#d1ecf1',
                          color: estadoEvento === 'Lleno' ? '#721c24' : estadoEvento === 'Casi Lleno' ? '#856404' : '#0c5460',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          {estadoEvento}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="db-alertas">
          <h3>Atención Requerida</h3>
          {cargando ? (
            <p className="db-vacio">Cargando...</p>
          ) : (
            <ul>
              <li>
                <span style={{ fontWeight: '500' }}>Inscripciones pendientes</span>
                <span className="db-badge" style={{ backgroundColor: inscripcionesPendientes > 0 ? '#ff4d4d' : '#aaa', color: 'white' }}>
                  {inscripcionesPendientes}
                </span>
              </li>
              <li>
                <span style={{ fontWeight: '500' }}>Sesiones sin sala</span>
                <span className="db-badge" style={{ backgroundColor: sesionessinSala > 0 ? '#ffc107' : '#aaa', color: sesionessinSala > 0 ? '#000' : 'white' }}>
                  {sesionessinSala}
                </span>
              </li>
              <li>
                <span style={{ fontWeight: '500' }}>Total de sesiones</span>
                <span className="db-badge" style={{ backgroundColor: 'var(--frosted-blue)', color: 'white' }}>
                  {sesiones.length}
                </span>
              </li>
            </ul>
          )}
        </div>

      </div>

    </AdminLayout>
  );
};

export default Dashboard;