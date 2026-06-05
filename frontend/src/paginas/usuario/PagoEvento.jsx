import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import UsuarioLayout from '../../componentes/UsuarioLayout.jsx';

const PagoEvento = () => {
  const { idEvento } = useParams();
  const navigate = useNavigate();

  // Estado del metodo de pago seleccionado (tarjeta o transferencia)
  const [metodoPago, setMetodoPago] = useState('tarjeta');
  const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState('');
  
  // Simulacion de datos del evento al que se inscribe
  const evento = {
    id: idEvento || 1,
    nombre: 'Congreso de Tecnologia 2026',
    fechaInicio: '2026-08-15',
    tipoEntrada: 'General',
    monto: 250.00
  };

  // Simulacion de tarjetas guardadas en el perfil del usuario
  const tarjetasGuardadas = [
    { id: 1, ultimos4: '4532', tipo: 'Debito' },
    { id: 2, ultimos4: '7891', tipo: 'Credito' }
  ];

  const procesarPago = (e) => {
    e.preventDefault();
    
    if (metodoPago === 'tarjeta' && !tarjetaSeleccionada) {
      alert("Por favor selecciona una tarjeta para continuar.");
      return;
    }

    if (metodoPago === 'transferencia') {
      // Simular validacion del file input
      const fileInput = document.getElementById('comprobanteTransferencia');
      if (!fileInput.files.length) {
        alert("Por favor sube el comprobante de la transferencia bancaria.");
        return;
      }
      alert("¡Comprobante subido exitosamente! Tu inscripcion esta pendiente de aprobacion por un administrador.");
    } else {
      alert("¡Pago procesado exitosamente! Tu inscripcion ha sido confirmada.");
    }
    
    // Redirigir a mis eventos despues del exito
    navigate('/mis-eventos');
  };

  return (
    <UsuarioLayout titulo="Finalizar Inscripcion">
      
      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        
        {/* Columna Izquierda: Formulario de Pago */}
        <div style={{ flex: 2, backgroundColor: 'var(--color-blanco)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: 'var(--color-primario)', marginBottom: '20px', borderBottom: '1px solid var(--color-fondo)', paddingBottom: '10px' }}>
            Metodo de Pago
          </h3>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
            <label style={{ flex: 1, padding: '15px', border: metodoPago === 'tarjeta' ? '2px solid var(--color-primario)' : '1px solid var(--color-secundario)', borderRadius: '8px', cursor: 'pointer', textAlign: 'center', backgroundColor: metodoPago === 'tarjeta' ? '#eef4f7' : 'transparent', fontWeight: metodoPago === 'tarjeta' ? 'bold' : 'normal' }}>
              <input 
                type="radio" 
                name="metodo" 
                value="tarjeta" 
                checked={metodoPago === 'tarjeta'} 
                onChange={() => setMetodoPago('tarjeta')} 
                style={{ display: 'none' }} 
              />
              Tarjeta de Credito / Debito
            </label>

            <label style={{ flex: 1, padding: '15px', border: metodoPago === 'transferencia' ? '2px solid var(--color-primario)' : '1px solid var(--color-secundario)', borderRadius: '8px', cursor: 'pointer', textAlign: 'center', backgroundColor: metodoPago === 'transferencia' ? '#eef4f7' : 'transparent', fontWeight: metodoPago === 'transferencia' ? 'bold' : 'normal' }}>
              <input 
                type="radio" 
                name="metodo" 
                value="transferencia" 
                checked={metodoPago === 'transferencia'} 
                onChange={() => setMetodoPago('transferencia')} 
                style={{ display: 'none' }} 
              />
              Transferencia Bancaria
            </label>
          </div>

          <form onSubmit={procesarPago}>
            
            {metodoPago === 'tarjeta' && (
              <div style={{ padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px', border: '1px solid #eee' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                  Selecciona una tarjeta guardada:
                </label>
                
                {tarjetasGuardadas.length > 0 ? (
                  <select 
                    value={tarjetaSeleccionada}
                    onChange={(e) => setTarjetaSeleccionada(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }}
                  >
                    <option value="">-- Elige tu tarjeta --</option>
                    {tarjetasGuardadas.map(tarjeta => (
                      <option key={tarjeta.id} value={tarjeta.id}>
                        {tarjeta.tipo} - Terminada en **** {tarjeta.ultimos4}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p style={{ color: '#ff4d4d', fontWeight: 'bold' }}>No tienes tarjetas registradas. Agrega una en tu Perfil primero.</p>
                )}
                
                <p style={{ fontSize: '12px', color: 'var(--color-secundario)', marginTop: '15px' }}>
                  * El pago se procesara de forma automatica y segura al confirmar. Tu inscripcion quedara en estado Confirmada.
                </p>
              </div>
            )}

            {metodoPago === 'transferencia' && (
              <div style={{ padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px', border: '1px solid #eee' }}>
                <div style={{ marginBottom: '15px', padding: '15px', backgroundColor: '#fff3cd', border: '1px solid #ffeeba', borderRadius: '4px', color: '#856404' }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: '15px' }}>Datos para Transferencia</h4>
                  <p style={{ margin: '0 0 5px 0' }}><strong>Banco:</strong> Banco Industrial</p>
                  <p style={{ margin: '0 0 5px 0' }}><strong>Cuenta Monetaria:</strong> 1234567890</p>
                  <p style={{ margin: '0 0 5px 0' }}><strong>A nombre de:</strong> EVENTCORE Guatemala</p>
                  <p style={{ margin: 0 }}><strong>Monto exacto:</strong> Q. {evento.monto.toFixed(2)}</p>
                </div>

                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                  Sube el comprobante de la transferencia (Imagen o PDF) *
                </label>
                <input 
                  type="file" 
                  id="comprobanteTransferencia"
                  accept="image/*,.pdf" 
                  style={{ width: '100%', padding: '8px', border: '1px solid var(--color-secundario)', borderRadius: '4px', backgroundColor: 'white' }} 
                />
                
                <p style={{ fontSize: '12px', color: 'var(--color-secundario)', marginTop: '15px' }}>
                  * El administrador revisara el comprobante en un plazo de 24-48 horas. Hasta entonces, tu inscripcion estara en estado Pendiente.
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '30px' }}>
              <button 
                type="button" 
                onClick={() => navigate('/explorar-eventos')}
                style={{ padding: '12px 20px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Cancelar
              </button>
              
              <button 
                type="submit" 
                style={{ padding: '12px 20px', backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                {metodoPago === 'tarjeta' ? 'Pagar y Confirmar Inscripcion' : 'Enviar Comprobante'}
              </button>
            </div>

          </form>
        </div>

        {/* Columna Derecha: Resumen de Compra */}
        <div style={{ flex: 1, backgroundColor: 'var(--color-blanco)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: 'var(--color-primario)', marginBottom: '20px', borderBottom: '1px solid var(--color-fondo)', paddingBottom: '10px' }}>
            Resumen del Pedido
          </h3>

          <div style={{ marginBottom: '15px' }}>
            <p style={{ margin: '0 0 5px 0', color: 'var(--color-secundario)', fontSize: '13px' }}>Evento</p>
            <p style={{ margin: 0, fontWeight: 'bold', fontSize: '16px' }}>{evento.nombre}</p>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <p style={{ margin: '0 0 5px 0', color: 'var(--color-secundario)', fontSize: '13px' }}>Fecha de Inicio</p>
            <p style={{ margin: 0, fontWeight: 'bold' }}>{evento.fechaInicio}</p>
          </div>

          <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px dashed var(--color-secundario)' }}>
            <p style={{ margin: '0 0 5px 0', color: 'var(--color-secundario)', fontSize: '13px' }}>Tipo de Entrada</p>
            <span style={{ backgroundColor: '#e2e3e5', color: '#383d41', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
              {evento.tipoEntrada}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>Total a pagar:</span>
            <span style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-primario)' }}>
              Q. {evento.monto.toFixed(2)}
            </span>
          </div>

        </div>

      </div>

    </UsuarioLayout>
  );
};

export default PagoEvento;
