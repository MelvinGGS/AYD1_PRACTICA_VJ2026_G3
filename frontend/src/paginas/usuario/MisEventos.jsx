import React, { useState } from 'react';
import UsuarioLayout from '../../componentes/UsuarioLayout.jsx';

const MisEventos = () => {
  const [busqueda, setBusqueda] = useState("");

  // Modal de confirmacion para cancelar inscripcion
  const [modalCancelar, setModalCancelar] = useState(false);
  const [eventoCancelar, setEventoCancelar] = useState(null);

  // Datos de prueba de inscripciones
  const [inscripciones, setInscripciones] = useState([
    {
      id: 1,
      nombreEvento: 'Congreso de Tecnologia 2026',
      fechaInicio: '2026-08-15',
      tipoEntrada: 'General',
      monto: 'Q. 250.00',
      estado: 'Confirmada',
      modalidad: 'Presencial',
      lugar: 'Auditorio Principal'
    },
    {
      id: 2,
      nombreEvento: 'Taller de Cloud Computing',
      fechaInicio: '2026-09-10',
      tipoEntrada: 'Estudiante',
      monto: 'Q. 100.00',
      estado: 'Pendiente',
      modalidad: 'Virtual',
      lugar: 'Enlace Zoom'
    },
    {
      id: 3,
      nombreEvento: 'Seminario de Inteligencia Artificial',
      fechaInicio: '2026-10-05',
      tipoEntrada: 'Early Bird',
      monto: 'Q. 150.00',
      estado: 'Confirmada',
      modalidad: 'Hibrida',
      lugar: 'Salon de Conferencias B'
    }
  ]);

  const inscripcionesFiltradas = inscripciones.filter(insc =>
    insc.nombreEvento.toLowerCase().includes(busqueda.toLowerCase())
  );

  const confirmarCancelacion = (inscripcion) => {
    setEventoCancelar(inscripcion);
    setModalCancelar(true);
  };

  const cancelarInscripcion = () => {
    setInscripciones(inscripciones.filter(i => i.id !== eventoCancelar.id));
    setModalCancelar(false);
    setEventoCancelar(null);
  };

  // Colores segun estado de inscripcion
  const obtenerColorEstado = (estado) => {
    switch (estado) {
      case 'Confirmada':
        return { bg: '#d4edda', color: '#155724' };
      case 'Pendiente':
        return { bg: '#fff3cd', color: '#856404' };
      case 'Cancelada':
        return { bg: '#f8d7da', color: '#721c24' };
      default:
        return { bg: '#e2e3e5', color: '#383d41' };
    }
  };

  // Colores segun tipo de entrada
  const obtenerColorEntrada = (tipo) => {
    switch (tipo) {
      case 'Early Bird':
        return { bg: '#cce5ff', color: '#004085' };
      case 'General':
        return { bg: '#e2e3e5', color: '#383d41' };
      case 'Estudiante':
        return { bg: '#d4edda', color: '#155724' };
      case 'VIP':
        return { bg: '#f5c6cb', color: '#721c24' };
      default:
        return { bg: '#e2e3e5', color: '#383d41' };
    }
  };

  return (
    <UsuarioLayout titulo="Mis Eventos">
      <div style={{ backgroundColor: 'var(--color-blanco)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--color-primario)', margin: 0 }}>Eventos Inscritos</h3>
          <input
            type="text"
            placeholder="Buscar evento..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ padding: '8px 15px', borderRadius: '5px', border: '1px solid var(--color-secundario)', outline: 'none' }}
          />
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-fondo)', color: '#333', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Evento</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Fecha</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Modalidad</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Tipo Entrada</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Monto</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Estado</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {inscripcionesFiltradas.map(insc => {
              const colorEstado = obtenerColorEstado(insc.estado);
              const colorEntrada = obtenerColorEntrada(insc.tipoEntrada);
              return (
                <tr key={insc.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{insc.nombreEvento}</td>
                  <td style={{ padding: '12px' }}>{insc.fechaInicio}</td>
                  <td style={{ padding: '12px' }}>{insc.modalidad}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ backgroundColor: colorEntrada.bg, color: colorEntrada.color, padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {insc.tipoEntrada}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>{insc.monto}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ backgroundColor: colorEstado.bg, color: colorEstado.color, padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {insc.estado}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => confirmarCancelacion(insc)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#ff4d4d', border: 'none', color: 'white', borderRadius: '3px' }}>
                      Cancelar
                    </button>
                  </td>
                </tr>
              );
            })}
            {inscripcionesFiltradas.length === 0 && (
              <tr>
                <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: 'var(--color-secundario)' }}>No se encontraron eventos</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de confirmacion para cancelar inscripcion */}
      {modalCancelar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--color-blanco)', padding: '30px', borderRadius: '8px', width: '450px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#ff4d4d', marginBottom: '15px' }}>Cancelar Inscripcion</h3>
            <p style={{ color: '#333', marginBottom: '10px' }}>
              Estas seguro de que deseas cancelar tu inscripcion al evento:
            </p>
            <p style={{ color: 'var(--color-primario)', fontWeight: 'bold', marginBottom: '15px', fontSize: '16px' }}>
              {eventoCancelar?.nombreEvento}
            </p>
            <p style={{ color: 'var(--color-secundario)', fontSize: '14px', marginBottom: '25px' }}>
              La cancelacion debe realizarse con al menos 48 horas de anticipacion. Se devolvera el 80% del monto pagado si aplica.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={() => { setModalCancelar(false); setEventoCancelar(null); }} style={{ padding: '10px 20px', backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Volver
              </button>
              <button onClick={cancelarInscripcion} style={{ padding: '10px 20px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Confirmar Cancelacion
              </button>
            </div>
          </div>
        </div>
      )}

    </UsuarioLayout>
  );
};

export default MisEventos;
