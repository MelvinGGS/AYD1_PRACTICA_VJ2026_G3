import React, { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3001';

const money = (value) => `Q. ${Number(value || 0).toFixed(2)}`;

const date = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString();
};

const PagosReportes = () => {
  const [reporteActivo, setReporteActivo] = useState('ingresos');
  const [ingresos, setIngresos] = useState([]);
  const [eventosRealizados, setEventosRealizados] = useState([]);
  const [cancelaciones, setCancelaciones] = useState([]);
  const [ocupacion, setOcupacion] = useState([]);
  const [logs, setLogs] = useState([]);
  const [cargando, setCargando] = useState(false);

  const token = localStorage.getItem('token');

  const resumen = useMemo(() => {
    const ingresosTotales = ingresos.reduce((total, row) => total + row.montoTotal, 0);
    const reembolsosTotales = ingresos.reduce((total, row) => total + row.montoReembolsado, 0);
    const transacciones = ingresos.reduce((total, row) => total + row.transacciones, 0);

    return {
      neto: ingresosTotales - reembolsosTotales,
      reembolsos: reembolsosTotales,
      transacciones,
    };
  }, [ingresos]);

  useEffect(() => {
    if (reporteActivo === 'ingresos') {
      cargarIngresos();
    } else if (reporteActivo === 'eventos') {
      cargarEventosRealizados();
    } else if (reporteActivo === 'cancelaciones') {
      cargarCancelaciones();
    } else if (reporteActivo === 'ocupacion') {
      cargarOcupacion();
    } else if (reporteActivo === 'logs') {
      cargarLogs();
    }
  }, [reporteActivo]);

  const pedirDatos = async (endpoint) => {
    const respuesta = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!respuesta.ok) {
      const error = await respuesta.text();
      throw new Error(error || 'No se pudo conectar con el backend');
    }

    return respuesta.json();
  };

  const cargarIngresos = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/ingresos');
      const formateados = (data || []).map((item, index) => ({
        id: `${item.tipo_entrada || 'tipo'}-${item.metodo_pago || 'metodo'}-${index}`,
        tipoEntrada: item.tipo_entrada || '-',
        metodo: item.metodo_pago || '-',
        transacciones: Number(item.cantidad_transacciones || 0),
        montoTotal: Number(item.monto_total || 0),
        montoReembolsado: Number(item.monto_reembolsado || 0),
        neto: Number(item.monto_total || 0) - Number(item.monto_reembolsado || 0),
      }));

      setIngresos(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar ingresos',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarEventosRealizados = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/eventos-historial');
      const formateados = (data || []).map((item) => ({
        id: item.id_evento,
        nombre: item.nombre || '-',
        fechaInicio: date(item.fecha_inicio),
        fechaFin: date(item.fecha_fin),
        estado: item.estado_final || '-',
        asistentes: Number(item.numero_asistentes || 0),
        ingresos: Number(item.ingresos_totales || 0),
        reembolsos: Number(item.reembolsos_totales || 0),
      }));

      setEventosRealizados(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar eventos',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarCancelaciones = async () => {
    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/api/reembolsos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'No se pudo cargar cancelaciones');
      }

      const data = await res.json();
      const formateados = (data || []).map((r) => ({
        id: r.id_solicitud,
        usuario: r.usuario_nombre || r.usuario || `Ins. #${r.id_inscripcion}`,
        evento: r.evento_nombre || '-',
        fechaSol: date(r.fecha_solicitud),
        monto: money(r.monto_reembolso),
        estado: r.estado === 'pendiente' ? 'En Revision' : (r.estado === 'aprobado' || r.estado === 'aprobada' || r.estado === 'procesada' ? 'Aprobado' : r.estado),
      }));

      setCancelaciones(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar cancelaciones',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarOcupacion = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/ocupacion?top=10');
      const formateados = (data || []).map((item) => ({
        id: item.id_sesion,
        titulo: item.titulo || '-',
        capacidad: Number(item.cupo_maximo || 0),
        inscritos: Number(item.asistentes || 0),
        porcentaje: Number(item.porcentaje || 0),
      }));

      setOcupacion(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar ocupacion',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarLogs = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/audit-log');
      const formateados = (data || []).map((item) => ({
        id: item.id_log,
        fecha: date(item.fecha),
        usuario: item.actor_email?.String || item.actor_email || `Usuario #${item.id_usuario?.Int32 || item.id_usuario || '-'}`,
        accion: item.accion || '-',
        modulo: item.entidad_afectada || '-',
        descripcion: item.descripcion || '-',
        ip: item.ip?.String || item.ip || '-',
      }));

      setLogs(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar logs',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const aprobarReembolso = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/reembolsos?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado: 'aprobada' }),
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'No se pudo aprobar el reembolso');
      }

      Swal.fire({
        icon: 'success',
        title: 'Reembolso aprobado',
        text: 'La solicitud fue actualizada correctamente.',
        confirmButtonColor: 'var(--color-primario)',
      });
      cargarCancelaciones();
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al aprobar',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    }
  };

  const tabStyle = (isActive) => ({
    padding: '10px 15px',
    cursor: 'pointer',
    backgroundColor: isActive ? 'var(--frosted-blue)' : 'transparent',
    color: isActive ? 'white' : 'var(--frosted-gray)',
    border: isActive ? 'none' : '1px solid var(--frosted-gray)',
    borderRadius: '5px',
    fontWeight: 'bold',
    transition: '0.3s',
  });

  const thStyle = { padding: '12px', borderBottom: '2px solid var(--frosted-gray)' };
  const tdStyle = { padding: '12px' };

  return (
    <AdminLayout titulo="Reportes">
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px', backgroundColor: 'var(--frosted-blue)', color: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ margin: '0 0 10px 0', opacity: 0.9 }}>Ingresos Netos</h4>
          <h2 style={{ margin: 0, fontSize: '28px' }}>{money(resumen.neto)}</h2>
        </div>

        <div style={{ flex: 1, minWidth: '220px', backgroundColor: '#E36A6A', color: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ margin: '0 0 10px 0', opacity: 0.9 }}>Reembolsos</h4>
          <h2 style={{ margin: 0, fontSize: '28px' }}>{money(resumen.reembolsos)}</h2>
        </div>

        <div style={{ flex: 1, minWidth: '220px', backgroundColor: 'var(--frosted-white)', color: 'var(--text-dark)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', border: '1px solid #eee' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Transacciones</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--frosted-blue)' }}>{resumen.transacciones}</h2>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button style={tabStyle(reporteActivo === 'ingresos')} onClick={() => setReporteActivo('ingresos')}>Detalle de Ingresos</button>
          <button style={tabStyle(reporteActivo === 'eventos')} onClick={() => setReporteActivo('eventos')}>Eventos Realizados</button>
          <button style={tabStyle(reporteActivo === 'ocupacion')} onClick={() => setReporteActivo('ocupacion')}>% de Ocupacion</button>
          <button style={tabStyle(reporteActivo === 'cancelaciones')} onClick={() => setReporteActivo('cancelaciones')}>Cancelaciones</button>
          <button style={tabStyle(reporteActivo === 'logs')} onClick={() => setReporteActivo('logs')}>Log del Sistema</button>
          <button style={tabStyle(reporteActivo === 'grafico')} onClick={() => setReporteActivo('grafico')}>Reporte Grafico</button>
          <button style={{ backgroundColor: 'var(--text-dark)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '10px' }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Exportar PDF
          </button>
        </div>

        {reporteActivo === 'ingresos' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Tipo Entrada</th>
                <th style={thStyle}>Metodo</th>
                <th style={thStyle}>Transacciones</th>
                <th style={thStyle}>Monto Total</th>
                <th style={thStyle}>Reembolsado</th>
                <th style={thStyle}>Neto</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="6">Cargando reporte...</td></tr>}
              {!cargando && ingresos.length === 0 && <tr><td style={tdStyle} colSpan="6">No hay ingresos para mostrar.</td></tr>}
              {!cargando && ingresos.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.tipoEntrada}</td>
                  <td style={tdStyle}>{row.metodo}</td>
                  <td style={tdStyle}>{row.transacciones}</td>
                  <td style={{ ...tdStyle, color: 'var(--frosted-blue)', fontWeight: 'bold' }}>{money(row.montoTotal)}</td>
                  <td style={{ ...tdStyle, color: '#E36A6A', fontWeight: 'bold' }}>{money(row.montoReembolsado)}</td>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{money(row.neto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'eventos' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Evento</th>
                <th style={thStyle}>Inicio</th>
                <th style={thStyle}>Fin</th>
                <th style={thStyle}>Estado Final</th>
                <th style={thStyle}>Asistentes</th>
                <th style={thStyle}>Ingresos</th>
                <th style={thStyle}>Reembolsos</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="7">Cargando historial...</td></tr>}
              {!cargando && eventosRealizados.length === 0 && <tr><td style={tdStyle} colSpan="7">No hay eventos realizados para mostrar.</td></tr>}
              {!cargando && eventosRealizados.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.nombre}</td>
                  <td style={tdStyle}>{row.fechaInicio}</td>
                  <td style={tdStyle}>{row.fechaFin}</td>
                  <td style={tdStyle}>
                    <span style={{ backgroundColor: '#d1ecf1', color: '#0c5460', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {row.estado}
                    </span>
                  </td>
                  <td style={tdStyle}>{row.asistentes} personas</td>
                  <td style={{ ...tdStyle, color: 'var(--frosted-blue)', fontWeight: 'bold' }}>{money(row.ingresos)}</td>
                  <td style={{ ...tdStyle, color: '#E36A6A', fontWeight: 'bold' }}>{money(row.reembolsos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'cancelaciones' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Usuario</th>
                <th style={thStyle}>Evento</th>
                <th style={thStyle}>Fecha Solicitud</th>
                <th style={thStyle}>Monto a Devolver</th>
                <th style={thStyle}>Estado</th>
                <th style={thStyle}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="6">Cargando cancelaciones...</td></tr>}
              {!cargando && cancelaciones.length === 0 && <tr><td style={tdStyle} colSpan="6">No hay cancelaciones para mostrar.</td></tr>}
              {!cargando && cancelaciones.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.usuario}</td>
                  <td style={tdStyle}>{row.evento}</td>
                  <td style={tdStyle}>{row.fechaSol}</td>
                  <td style={tdStyle}>{row.monto}</td>
                  <td style={tdStyle}>
                    <span style={{ backgroundColor: row.estado === 'Aprobado' ? '#d4edda' : '#fff3cd', color: row.estado === 'Aprobado' ? '#155724' : '#856404', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {row.estado}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {row.estado === 'En Revision' && (
                      <button onClick={() => aprobarReembolso(row.id)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-blue)', border: 'none', color: 'white', borderRadius: '3px' }}>Aprobar y Enviar PDF</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'ocupacion' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Evento / Sesion</th>
                <th style={thStyle}>Capacidad Total</th>
                <th style={thStyle}>Inscritos</th>
                <th style={thStyle}>% Ocupacion</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="4">Cargando ocupacion...</td></tr>}
              {!cargando && ocupacion.length === 0 && <tr><td style={tdStyle} colSpan="4">No hay datos de ocupacion para mostrar.</td></tr>}
              {!cargando && ocupacion.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.titulo}</td>
                  <td style={tdStyle}>{row.capacidad}</td>
                  <td style={tdStyle}>{row.inscritos}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '120px', height: '10px', backgroundColor: '#eee', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(row.porcentaje, 100)}%`, height: '100%', backgroundColor: 'var(--frosted-blue)' }}></div>
                      </div>
                      <span style={{ fontWeight: 'bold' }}>{row.porcentaje.toFixed(2)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'logs' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Fecha y Hora</th>
                <th style={thStyle}>Usuario</th>
                <th style={thStyle}>Accion Realizada</th>
                <th style={thStyle}>Modulo</th>
                <th style={thStyle}>Detalle</th>
                <th style={thStyle}>IP</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="6">Cargando logs...</td></tr>}
              {!cargando && logs.length === 0 && <tr><td style={tdStyle} colSpan="6">No hay logs para mostrar.</td></tr>}
              {!cargando && logs.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, color: 'var(--frosted-gray)' }}>{row.fecha}</td>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.usuario}</td>
                  <td style={tdStyle}>{row.accion}</td>
                  <td style={tdStyle}>{row.modulo}</td>
                  <td style={tdStyle}>{row.descripcion}</td>
                  <td style={tdStyle}>{row.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'grafico' && (
          <div style={{ padding: '20px', border: '1px solid #eee', borderRadius: '8px' }}>
            <h3 style={{ color: 'var(--frosted-blue)', textAlign: 'center', marginBottom: '30px' }}>Comparativa: Ingresos vs Reembolsos</h3>
            <p style={{ textAlign: 'center', color: 'var(--frosted-gray)', margin: 0 }}>Pendiente de conexion.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default PagosReportes;
