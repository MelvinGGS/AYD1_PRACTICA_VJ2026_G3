import React, { useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const PagosReportes = () => {
  // Estado para controlar qué reporte se está viendo
  const [reporteActivo, setReporteActivo] = useState('ingresos');
  const [mensaje, setMensaje] = useState(null);

  // MOCK DATA PARA LOS REPORTES
  const ingresos = [
    { id: 1, usuario: 'Juan Pérez', evento: 'Congreso Tech', tipoEntrada: 'VIP', metodo: 'Tarjeta', monto: 'Q. 250.00', tipo: 'Ingreso' },
    { id: 2, usuario: 'Ana López', evento: 'Taller Cloud', tipoEntrada: 'General', metodo: 'Transferencia', monto: 'Q. 100.00', tipo: 'Ingreso' },
    { id: 3, usuario: 'Carlos M.', evento: 'Congreso Tech', tipoEntrada: 'General', metodo: 'Tarjeta', monto: '- Q. 150.00', tipo: 'Reembolso' }
  ];

  const eventosRealizados = [
    { id: 1, evento: 'Introducción a Go', fecha: '2026-05-10', estado: 'Finalizado', asistentes: 120 },
    { id: 2, evento: 'Taller de React', fecha: '2026-05-20', estado: 'Finalizado', asistentes: 85 }
  ];

  const ocupacion = [
    { id: 1, evento: 'Taller Cloud', capacidad: 50, inscritos: 48, porcentaje: '96%' },
    { id: 2, evento: 'Congreso Tech', capacidad: 500, inscritos: 410, porcentaje: '82%' }
  ];

  const cancelaciones = [
    { id: 1, usuario: 'Carlos M.', evento: 'Congreso Tech', fechaSol: '2026-06-01', estado: 'Aprobado', monto: 'Q. 150.00' },
    { id: 2, usuario: 'Luis G.', evento: 'Taller Cloud', fechaSol: '2026-06-05', estado: 'En Revisión', monto: 'Q. 100.00' }
  ];

  const logs = [
    { id: 1, fecha: '2026-06-06 10:15', usuario: 'Admin', accion: 'Creó nuevo ponente: Dra. Elena', modulo: 'Ponentes' },
    { id: 2, fecha: '2026-06-06 11:30', usuario: 'Admin', accion: 'Aprobó reembolso a Carlos M.', modulo: 'Pagos' }
  ];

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
                        <button onClick={() => setMensaje('Generando PDF de comprobante y enviando por correo...')} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-blue)', border: 'none', color: 'white', borderRadius: '3px' }}>Aprobar y Enviar PDF</button>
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