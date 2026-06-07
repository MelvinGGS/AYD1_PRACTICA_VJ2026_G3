import React from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const Dashboard = () => {
  // Datos simulados para hacer la pantalla interactiva y visual
  const proximosEventos = [
    { id: 1, nombre: 'Congreso de Tecnología 2026', fecha: '15/08/2026', cupo: '410/500', estado: 'Próximo' },
    { id: 2, nombre: 'Taller de Cloud Computing', fecha: '10/09/2026', cupo: '48/50', estado: 'Casi Lleno' }
  ];

  return (
    <AdminLayout titulo="Dashboard Principal">
      
      {/* 1. Tarjetas de Indicadores Clave (KPIs) */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
        
        <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: '5px solid var(--frosted-blue)' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Eventos Activos</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--text-dark)' }}>3</h2>
        </div>

        <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: '5px solid #28a745' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Usuarios Inscritos</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--text-dark)' }}>45</h2>
        </div>

        <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: '5px solid #ffc107' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Solicitudes Pendientes</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--text-dark)' }}>5</h2>
        </div>

        <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: '5px solid #6c757d' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Ponentes Registrados</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--text-dark)' }}>12</h2>
        </div>

      </div>

      {/* 2. Sección de Tablas y Listas Rápidas */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        
        {/* Tabla Próximos Eventos */}
        <div style={{ flex: 2, backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: 'var(--frosted-blue)', marginTop: 0, marginBottom: '20px' }}>Próximos Eventos</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '2px solid var(--frosted-gray)' }}>Evento</th>
                <th style={{ padding: '10px', borderBottom: '2px solid var(--frosted-gray)' }}>Fecha</th>
                <th style={{ padding: '10px', borderBottom: '2px solid var(--frosted-gray)' }}>Ocupación</th>
                <th style={{ padding: '10px', borderBottom: '2px solid var(--frosted-gray)' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {proximosEventos.map(evento => (
                <tr key={evento.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{evento.nombre}</td>
                  <td style={{ padding: '10px' }}>{evento.fecha}</td>
                  <td style={{ padding: '10px' }}>{evento.cupo}</td>
                  <td style={{ padding: '10px' }}>
                     <span style={{ backgroundColor: evento.estado === 'Próximo' ? '#d1ecf1' : '#fff3cd', color: evento.estado === 'Próximo' ? '#0c5460' : '#856404', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                        {evento.estado}
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel de Tareas y Alertas */}
        <div style={{ flex: 1, backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', minWidth: '250px' }}>
           <h3 style={{ color: 'var(--text-dark)', marginTop: 0, marginBottom: '20px' }}>Atención Requerida</h3>
           <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
             
             <li style={{ padding: '12px 0', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '500' }}>Aprobar reembolsos</span>
                <span style={{ backgroundColor: '#ff4d4d', color: 'white', borderRadius: '10px', padding: '2px 8px', fontSize: '12px', fontWeight: 'bold' }}>3</span>
             </li>
             
             <li style={{ padding: '12px 0', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '500' }}>Validar inscripciones</span>
                <span style={{ backgroundColor: '#ffc107', color: '#000', borderRadius: '10px', padding: '2px 8px', fontSize: '12px', fontWeight: 'bold' }}>2</span>
             </li>
             
             <li style={{ padding: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '500' }}>Salas sin asignar</span>
                <span style={{ backgroundColor: 'var(--frosted-blue)', color: 'white', borderRadius: '10px', padding: '2px 8px', fontSize: '12px', fontWeight: 'bold' }}>1</span>
             </li>

           </ul>
        </div>

      </div>

    </AdminLayout>
  );
};

export default Dashboard;