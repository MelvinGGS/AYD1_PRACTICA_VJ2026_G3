import React, { useState, useEffect } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';
import Swal from 'sweetalert2';

const PagosReportes = () => {
  // Estado para controlar qué reporte se está viendo
  const [reporteActivo, setReporteActivo] = useState('ingresos');
  const [mensaje, setMensaje] = useState(null);

  const [ingresos, setIngresos] = useState([]);
  const [cancelaciones, setCancelaciones] = useState([]);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (reporteActivo === 'ingresos') {
      cargarIngresos();
    } else if (reporteActivo === 'cancelaciones') {
      cargarCancelaciones();
    }
  }, [reporteActivo]);

  const cargarIngresos = async () => {
    setCargando(true);
    try {
      const res = await fetch("http://localhost:3001/api/pagos", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Mapeamos los datos de pago al formato que espera la tabla de ingresos
        const formateados = (data || []).map(p => ({
          id: p.id_pago,
          usuario: p.usuario_nombre || `Ins. #${p.id_inscripcion}`,
          evento: p.evento_nombre || "-",
          tipoEntrada: p.tipo_entrada || "-",
          metodo: p.metodo_pago,
          monto: p.monto ? `Q. ${p.monto.toFixed(2)}` : "Q. 0.00",
          tipo: p.estado === 'completado' || p.estado === 'confirmada' ? 'Ingreso' : p.estado
        }));
        setIngresos(formateados);
      }
    } catch (err) {
      console.error(err);
    }
    setCargando(false);
  };

  const cargarCancelaciones = async () => {
    setCargando(true);
    try {
      const res = await fetch("http://localhost:3001/api/reembolsos", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Mapeamos al formato de la tabla
        const formateados = (data || []).map(r => ({
          id: r.id_solicitud,
          usuario: r.usuario_nombre || `Ins. #${r.id_inscripcion}`,
          evento: r.evento_nombre || "-",
          fechaSol: new Date(r.fecha_solicitud).toLocaleDateString(),
          monto: r.monto_reembolso ? `Q. ${r.monto_reembolso.toFixed(2)}` : "Q. 0.00",
          estado: r.estado === 'pendiente' ? 'En Revisión' : (r.estado === 'aprobado' || r.estado === 'procesada' ? 'Aprobado' : r.estado)
        }));
        setCancelaciones(formateados);
      }
    } catch (err) {
      console.error(err);
    }
    setCargando(false);
  };

  const aprobarReembolso = async (id) => {
    try {
      const res = await fetch("http://localhost:3001/api/reembolsos?id=" + id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ estado: "aprobada" })
      });
      if (res.ok) {
        setMensaje("Reembolso aprobado correctamente. El correo se enviará en breve.");
        cargarCancelaciones();
      } else {
        const text = await res.text();
        Swal.fire({
          icon: 'error',
          title: 'Error al aprobar',
          text: "Error al aprobar: " + text,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: "Error: " + err.message,
        confirmButtonColor: 'var(--color-primario)'
      });
    }
  };

  const resolverPago = async (id, estado) => {
    try {
      const res = await fetch("http://localhost:3001/api/pagos?id=" + id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ estado })
      });
      if (res.ok) {
        setMensaje(estado === "confirmado" ? "Pago aprobado correctamente." : "Pago rechazado correctamente.");
        cargarIngresos();
      } else {
        const text = await res.text();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: "Error al actualizar pago: " + text,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: "Error: " + err.message,
        confirmButtonColor: 'var(--color-primario)'
      });
    }
  };

  const eventosRealizados = [];

  const ocupacion = [];

  const logs = [];

  const tabStyle = (isActive) => ({
    padding: '10px 15px',
    cursor: 'pointer',
    backgroundColor: isActive ? 'var(--frosted-blue)' : 'transparent',
    color: isActive ? 'white' : 'var(--frosted-gray)',
    border: isActive ? 'none' : '1px solid var(--frosted-gray)',
    borderRadius: '5px',
    fontWeight: 'bold',
    transition: '0.3s'
  });

  const thStyle = { padding: '12px', borderBottom: '2px solid var(--frosted-gray)' };
  const tdStyle = { padding: '12px' };

  return (
    <AdminLayout titulo="Reportes">
      
      {/* Tarjetas de Resumen Global */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <div style={{ flex: 1, backgroundColor: 'var(--frosted-blue)', color: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ margin: '0 0 10px 0', opacity: 0.9 }}>Ingresos Netos del Mes</h4>
          <h2 style={{ margin: 0, fontSize: '28px' }}>Q. 350.00</h2>
        </div>
        
        <div style={{ flex: 1, backgroundColor: '#E36A6A', color: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ margin: '0 0 10px 0', opacity: 0.9 }}>Reembolsos Procesados</h4>
          <h2 style={{ margin: 0, fontSize: '28px' }}>Q. 150.00</h2>
        </div>
        
        <div style={{ flex: 1, backgroundColor: 'var(--frosted-white)', color: 'var(--text-dark)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', border: '1px solid #eee' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Total Transacciones</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--frosted-blue)' }}>3</h2>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        {/* Navegación de Reportes y Botón de Exportar */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap', alignItems: 'center' }}>
          
          <button style={tabStyle(reporteActivo === 'ingresos')} onClick={() => setReporteActivo('ingresos')}>Detalle de Ingresos</button>
          <button style={tabStyle(reporteActivo === 'eventos')} onClick={() => setReporteActivo('eventos')}>Eventos Realizados</button>
          <button style={tabStyle(reporteActivo === 'ocupacion')} onClick={() => setReporteActivo('ocupacion')}>% de Ocupación</button>
          <button style={tabStyle(reporteActivo === 'cancelaciones')} onClick={() => setReporteActivo('cancelaciones')}>Cancelaciones</button>
          <button style={tabStyle(reporteActivo === 'logs')} onClick={() => setReporteActivo('logs')}>Log del Sistema</button>
          <button style={tabStyle(reporteActivo === 'grafico')} onClick={() => setReporteActivo('grafico')}>Reporte Gráfico</button>


          <button style={{ 
            backgroundColor: 'var(--text-dark)', 
            color: 'white', 
            border: 'none', 
            padding: '10px 20px', 
            borderRadius: '5px', 
            cursor: 'pointer', 
            fontWeight: 'bold', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            marginLeft: '10px'
          }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Exportar PDF
          </button>
          
        </div>
        
        {/* CONTENIDO DE CADA REPORTE */}
        
        {/* 1. Detalle de Ingresos */}
        {reporteActivo === 'ingresos' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Usuario</th><th style={thStyle}>Evento</th><th style={thStyle}>Tipo Entrada</th>
                <th style={thStyle}>Método</th><th style={thStyle}>Monto</th><th style={thStyle}>Estado/Tipo</th>
                <th style={thStyle}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ingresos.map(row => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{...tdStyle, fontWeight: 'bold'}}>{row.usuario}</td><td style={tdStyle}>{row.evento}</td>
                  <td style={tdStyle}>{row.tipoEntrada}</td><td style={tdStyle}>{row.metodo}</td>
                  <td style={{...tdStyle, color: row.tipo === 'Reembolso' ? '#E36A6A' : 'var(--frosted-blue)', fontWeight: 'bold'}}>{row.monto}</td>
                  <td style={tdStyle}>
                    <span style={{ backgroundColor: row.tipo === 'Ingreso' ? '#d4edda' : '#f8d7da', color: row.tipo === 'Ingreso' ? '#155724' : '#721c24', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {row.tipo}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {row.tipo === 'pendiente' && row.metodo === 'transferencia' && (
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button onClick={() => resolverPago(row.id, "confirmado")} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#28a745', border: 'none', color: 'white', borderRadius: '3px', fontSize: '12px', fontWeight: 'bold' }}>Aprobar</button>
                        <button onClick={() => resolverPago(row.id, "rechazado")} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#dc3545', border: 'none', color: 'white', borderRadius: '3px', fontSize: '12px', fontWeight: 'bold' }}>Rechazar</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 2. Historial de Eventos */}
        {reporteActivo === 'eventos' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Evento</th><th style={thStyle}>Fecha de Ejecución</th>
                <th style={thStyle}>Estado Final</th><th style={thStyle}>Asistentes</th>
              </tr>
            </thead>
            <tbody>
              {eventosRealizados.map(row => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{...tdStyle, fontWeight: 'bold'}}>{row.evento}</td><td style={tdStyle}>{row.fecha}</td>
                  <td style={tdStyle}><span style={{ backgroundColor: '#d1ecf1', color: '#0c5460', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>{row.estado}</span></td>
                  <td style={tdStyle}>{row.asistentes} personas</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 3. Ocupación */}
        {reporteActivo === 'ocupacion' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Evento / Sesión</th><th style={thStyle}>Capacidad Total</th>
                <th style={thStyle}>Inscritos</th><th style={thStyle}>% Ocupación</th>
              </tr>
            </thead>
            <tbody>
              {ocupacion.map(row => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{...tdStyle, fontWeight: 'bold'}}>{row.evento}</td><td style={tdStyle}>{row.capacidad}</td>
                  <td style={tdStyle}>{row.inscritos}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '100px', height: '10px', backgroundColor: '#eee', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{ width: row.porcentaje, height: '100%', backgroundColor: 'var(--frosted-blue)' }}></div>
                      </div>
                      <span style={{ fontWeight: 'bold' }}>{row.porcentaje}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 4. Cancelaciones */}
        {reporteActivo === 'cancelaciones' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Usuario</th><th style={thStyle}>Evento</th><th style={thStyle}>Fecha Solicitud</th>
                <th style={thStyle}>Monto a Devolver</th><th style={thStyle}>Estado</th><th style={thStyle}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cancelaciones.map(row => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{...tdStyle, fontWeight: 'bold'}}>{row.usuario}</td><td style={tdStyle}>{row.evento}</td>
                  <td style={tdStyle}>{row.fechaSol}</td><td style={tdStyle}>{row.monto}</td>
                  <td style={tdStyle}>
                    <span style={{ backgroundColor: row.estado === 'Aprobado' ? '#d4edda' : '#fff3cd', color: row.estado === 'Aprobado' ? '#155724' : '#856404', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {row.estado}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {/* Botón para que el admin apruebe el reembolso y envíe el PDF */}
                    {row.estado === 'En Revisión' && (
                        <button onClick={() => aprobarReembolso(row.id)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-blue)', border: 'none', color: 'white', borderRadius: '3px' }}>Aprobar y Enviar PDF</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 5. Logs */}
        {reporteActivo === 'logs' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Fecha y Hora</th><th style={thStyle}>Usuario</th>
                <th style={thStyle}>Acción Realizada</th><th style={thStyle}>Módulo</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(row => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{...tdStyle, color: 'var(--frosted-gray)'}}>{row.fecha}</td><td style={{...tdStyle, fontWeight: 'bold'}}>{row.usuario}</td>
                  <td style={tdStyle}>{row.accion}</td><td style={tdStyle}>{row.modulo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 6. Reporte Gráfico */}
        {reporteActivo === 'grafico' && (
          <div style={{ padding: '20px', border: '1px solid #eee', borderRadius: '8px' }}>
            <h3 style={{ color: 'var(--frosted-blue)', textAlign: 'center', marginBottom: '30px' }}>Comparativa: Ingresos vs Reembolsos (Últimos 3 meses)</h3>
            
            {/* Gráfico de barras simulado con CSS Flexbox */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: '250px', gap: '40px', paddingBottom: '20px', borderBottom: '2px solid var(--frosted-gray)' }}>
              
              {/* Mes 1 */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                <div style={{ width: '40px', height: '150px', backgroundColor: 'var(--frosted-blue)', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position:'absolute', top:'-25px', left:'5px', fontSize:'12px', fontWeight:'bold'}}>Q400</span></div>
                <div style={{ width: '40px', height: '30px', backgroundColor: '#E36A6A', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position:'absolute', top:'-25px', left:'5px', fontSize:'12px', fontWeight:'bold'}}>Q50</span></div>
              </div>

              {/* Mes 2 */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                <div style={{ width: '40px', height: '200px', backgroundColor: 'var(--frosted-blue)', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position:'absolute', top:'-25px', left:'5px', fontSize:'12px', fontWeight:'bold'}}>Q600</span></div>
                <div style={{ width: '40px', height: '80px', backgroundColor: '#E36A6A', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position:'absolute', top:'-25px', left:'5px', fontSize:'12px', fontWeight:'bold'}}>Q150</span></div>
              </div>

              {/* Mes 3 */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                <div style={{ width: '40px', height: '220px', backgroundColor: 'var(--frosted-blue)', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position:'absolute', top:'-25px', left:'5px', fontSize:'12px', fontWeight:'bold'}}>Q750</span></div>
                <div style={{ width: '40px', height: '20px', backgroundColor: '#E36A6A', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position:'absolute', top:'-25px', left:'5px', fontSize:'12px', fontWeight:'bold'}}>Q20</span></div>
              </div>

            </div>
            
            {/* Etiquetas del eje X */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '90px', marginTop: '10px', fontWeight: 'bold', color: 'var(--text-dark)' }}>
              <span>Abril</span>
              <span>Mayo</span>
              <span>Junio</span>
            </div>
            
            {/* Leyenda */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '15px', height: '15px', backgroundColor: 'var(--frosted-blue)' }}></div><span>Ingresos Brutos</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '15px', height: '15px', backgroundColor: '#E36A6A' }}></div><span>Reembolsos</span></div>
            </div>
          </div>
        )}

      </div>

      {/* MODAL DE MENSAJE SIMPLE */}
      {mensaje && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px 30px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center', minWidth: '300px' }}>
            <h3 style={{ color: 'var(--frosted-blue)', margin: '0 0 15px 0' }}>Exito</h3>
            <p style={{ color: 'var(--text-dark)', margin: '0 0 20px 0' }}>{mensaje}</p>
            <button onClick={() => setMensaje(null)} style={{ padding: '8px 20px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Entendido</button>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default PagosReportes;