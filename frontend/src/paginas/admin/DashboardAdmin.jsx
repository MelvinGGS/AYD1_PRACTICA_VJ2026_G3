import React from 'react';
import AdminLayout from '../../componentes/AdminLayout';

const DashboardAdmin = () => {
  const stats = {
    eventosActivos: 3,
    usuariosInscritos: 45,
  };

  return (
    <AdminLayout titulo="Dashboard Principal">
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ padding: '20px', backgroundColor: '#FFFFFF', borderRadius: '8px', flex: 1, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#A2A2A2', fontSize: '16px' }}>Eventos Activos</h3>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: '10px 0 0 0' }}>{stats.eventosActivos}</p>
        </div>

        <div style={{ padding: '20px', backgroundColor: '#FFFFFF', borderRadius: '8px', flex: 1, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#A2A2A2', fontSize: '16px' }}>Usuarios Inscritos</h3>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: '10px 0 0 0' }}>{stats.usuariosInscritos}</p>
        </div>
      </div>

    </AdminLayout>
  );
};

export default DashboardAdmin;