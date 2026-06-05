import React, { useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const GestionEventos = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState(null);
  const [busqueda, setBusqueda] = useState(""); // Memoria para el buscador

  const eventos = [
    { id: 1, nombre: 'Congreso de Tecnología 2026', fecha: '2026-08-15', lugar: 'Auditorio Principal', capacidad: 500, estado: 'Activo' },
    { id: 2, nombre: 'Taller de Cloud Computing', fecha: '2026-09-10', lugar: 'Laboratorio 3', capacidad: 30, estado: 'Planificación' }
  ];

  // Lógica que hace funcionar el buscador
  const eventosFiltrados = eventos.filter(evento => 
    evento.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const abrirModal = (evento = null) => {
    setEventoEditando(evento);
    setModalAbierto(true);
  };
  
  const cerrarModal = () => {
    setEventoEditando(null);
    setModalAbierto(false);
  };

  const guardarEvento = (e) => {
    e.preventDefault();
    alert("Evento guardado exitosamente");
    cerrarModal();
  };

  return (
    <AdminLayout titulo="Gestión de Eventos y Sesiones">
      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>Lista de Eventos</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            
            {/* Buscador conectado */}
            <input 
              type="text" 
              placeholder="Buscar evento..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ padding: '8px 15px', borderRadius: '5px', border: '1px solid var(--frosted-gray)', outline: 'none' }} 
            />
            
            <button onClick={() => abrirModal(null)} style={{ backgroundColor: 'var(--frosted-blue)', color: 'var(--frosted-white)', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              + Nuevo Evento
            </button>
          </div>
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--frosted-light)', color: 'var(--text-dark)', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Nombre del Evento</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Fecha Inicio</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Lugar</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Estado</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {eventosFiltrados.map(evento => (
              <tr key={evento.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{evento.nombre}</td>
                <td style={{ padding: '12px' }}>{evento.fecha}</td>
                <td style={{ padding: '12px' }}>{evento.lugar}</td>
                <td style={{ padding: '12px' }}>
                    <span style={{ backgroundColor: evento.estado === 'Activo' ? '#d4edda' : '#fff3cd', color: evento.estado === 'Activo' ? '#155724' : '#856404', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                        {evento.estado}
                    </span>
                </td>
                <td style={{ padding: '12px' }}>
                  <button onClick={() => abrirModal(evento)} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                  <button onClick={() => window.confirm('¿Deseas eliminar este evento?')} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#ff4d4d', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              {eventoEditando ? 'Editar Evento' : 'Registrar Nuevo Evento'}
            </h3>
            
            <form onSubmit={guardarEvento} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre del Evento *</label>
                <input type="text" required defaultValue={eventoEditando ? eventoEditando.nombre : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Descripción</label>
                <textarea rows="3" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fecha de Inicio *</label>
                  <input type="date" required defaultValue={eventoEditando ? eventoEditando.fecha : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fecha de Fin *</label>
                  <input type="date" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Lugar o Enlace Virtual *</label>
                <input type="text" required defaultValue={eventoEditando ? eventoEditando.lugar : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={cerrarModal} style={{ padding: '10px 15px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default GestionEventos;