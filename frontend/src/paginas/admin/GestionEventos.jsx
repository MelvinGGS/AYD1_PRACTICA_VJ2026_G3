import React, { useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const GestionEventos = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  // Modal de confirmacion para eliminar
  const [modalEliminar, setModalEliminar] = useState(false);
  const [eventoEliminar, setEventoEliminar] = useState(null);

  const [eventos, setEventos] = useState([
    { id: 1, nombre: 'Congreso de Tecnologia 2026', fechaInicio: '2026-08-15', fechaFin: '2026-08-17', lugar: 'Auditorio Principal', enlace: '', capacidad: 500, estado: 'Publicado', modalidad: 'Presencial', categoria: 'Tecnologico', descripcion: 'Congreso anual de tecnologia e innovacion', tipoInscripcion: 'Abierta' },
    { id: 2, nombre: 'Taller de Cloud Computing', fechaInicio: '2026-09-10', fechaFin: '2026-09-10', lugar: 'Laboratorio 3', enlace: '', capacidad: 30, estado: 'Borrador', modalidad: 'Presencial', categoria: 'Academico', descripcion: 'Taller practico de servicios en la nube', tipoInscripcion: 'Abierta' },
    { id: 3, nombre: 'Seminario de IA', fechaInicio: '2026-10-05', fechaFin: '2026-10-06', lugar: '', enlace: 'https://zoom.us/j/123456', capacidad: 200, estado: 'Publicado', modalidad: 'Virtual', categoria: 'Academico', descripcion: 'Seminario sobre inteligencia artificial aplicada', tipoInscripcion: 'Con aprobacion' }
  ]);

  // Logica que hace funcionar el buscador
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

  const confirmarEliminar = (evento) => {
    setEventoEliminar(evento);
    setModalEliminar(true);
  };

  const eliminarEvento = () => {
    setEventos(eventos.filter(e => e.id !== eventoEliminar.id));
    setModalEliminar(false);
    setEventoEliminar(null);
  };

  // Colores segun estado
  const obtenerColorEstado = (estado) => {
    switch (estado) {
      case 'Publicado':
        return { bg: '#d4edda', color: '#155724' };
      case 'Borrador':
        return { bg: '#fff3cd', color: '#856404' };
      case 'Cancelado':
        return { bg: '#f8d7da', color: '#721c24' };
      case 'Finalizado':
        return { bg: '#e2e3e5', color: '#383d41' };
      default:
        return { bg: '#e2e3e5', color: '#383d41' };
    }
  };

  return (
    <AdminLayout titulo="Gestion de Eventos y Sesiones">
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
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Modalidad</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Categoria</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Capacidad</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Estado</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {eventosFiltrados.map(evento => {
              const colorEstado = obtenerColorEstado(evento.estado);
              return (
                <tr key={evento.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{evento.nombre}</td>
                  <td style={{ padding: '12px' }}>{evento.fechaInicio}</td>
                  <td style={{ padding: '12px' }}>{evento.modalidad}</td>
                  <td style={{ padding: '12px' }}>{evento.categoria}</td>
                  <td style={{ padding: '12px' }}>{evento.capacidad}</td>
                  <td style={{ padding: '12px' }}>
                      <span style={{ backgroundColor: colorEstado.bg, color: colorEstado.color, padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                          {evento.estado}
                      </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => abrirModal(evento)} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                    <button onClick={() => confirmarEliminar(evento)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#E36A6A', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL CREAR/EDITAR EVENTO */}
      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '550px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              {eventoEditando ? 'Editar Evento' : 'Registrar Nuevo Evento'}
            </h3>
            
            <form onSubmit={guardarEvento} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre del Evento *</label>
                <input type="text" required defaultValue={eventoEditando ? eventoEditando.nombre : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Descripcion *</label>
                <textarea rows="3" required defaultValue={eventoEditando ? eventoEditando.descripcion : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', resize: 'vertical' }}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fecha de Inicio *</label>
                  <input type="date" required defaultValue={eventoEditando ? eventoEditando.fechaInicio : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fecha de Fin *</label>
                  <input type="date" required defaultValue={eventoEditando ? eventoEditando.fechaFin : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Modalidad *</label>
                  <select required defaultValue={eventoEditando ? eventoEditando.modalidad : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }}>
                    <option value="">Seleccionar</option>
                    <option value="Presencial">Presencial</option>
                    <option value="Virtual">Virtual</option>
                    <option value="Hibrida">Hibrida</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Categoria *</label>
                  <select required defaultValue={eventoEditando ? eventoEditando.categoria : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }}>
                    <option value="">Seleccionar</option>
                    <option value="Academico">Academico</option>
                    <option value="Corporativo">Corporativo</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Tecnologico">Tecnologico</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ubicacion fisica o enlace de transmision *</label>
                <input type="text" required defaultValue={eventoEditando ? (eventoEditando.lugar || eventoEditando.enlace) : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Capacidad maxima *</label>
                  <input type="number" required min="1" defaultValue={eventoEditando ? eventoEditando.capacidad : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Estado *</label>
                  <select required defaultValue={eventoEditando ? eventoEditando.estado : 'Borrador'} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }}>
                    <option value="Borrador">Borrador</option>
                    <option value="Publicado">Publicado</option>
                    <option value="Cancelado">Cancelado</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tipo de inscripcion *</label>
                <select required defaultValue={eventoEditando ? eventoEditando.tipoInscripcion : 'Abierta'} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }}>
                  <option value="Abierta">Abierta</option>
                  <option value="Con aprobacion">Con aprobacion</option>
                  <option value="Por invitacion">Por invitacion</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Imagen o banner del evento *</label>
                <input type="file" required={!eventoEditando} accept="image/*" style={{ width: '100%', padding: '8px' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={cerrarModal} style={{ padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACION PARA ELIMINAR */}
      {modalEliminar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Evento</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              Estas seguro de que deseas eliminar el evento <strong>{eventoEliminar?.nombre}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={() => { setModalEliminar(false); setEventoEliminar(null); }} style={{ padding: '10px 20px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarEvento} style={{ padding: '10px 20px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default GestionEventos;