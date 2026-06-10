import React, { useState, useEffect } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';
import Swal from 'sweetalert2';

const GestionPonentes = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [ponenteEditando, setPonenteEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [ponenteEliminar, setPonenteEliminar] = useState(null);

  const [ponentes, setPonentes] = useState([]);
  const [cargando, setCargando] = useState(false);

  const token = localStorage.getItem("token");

  const cargarPonentes = async () => {
    setCargando(true);
    try {
      const respuesta = await fetch("http://localhost:3001/api/ponentes", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (respuesta.ok) {
        const data = await respuesta.json();
        const array = (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
        setPonentes(array);
      } else {
        console.error("Error al cargar ponentes");
      }
    } catch (err) {
      console.error("Error de red:", err);
    }
    setCargando(false);
  };

  useEffect(() => {
    cargarPonentes();
  }, []);

  const ponentesFiltrados = ponentes.filter(ponente => 
    ponente.nombre_completo?.toLowerCase().includes(busqueda.toLowerCase()) ||
    ponente.area_especializacion?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const abrirModal = (ponente = null) => {
    setPonenteEditando(ponente);
    setError(null);
    setModalAbierto(true);
  };
  
  const cerrarModal = () => {
    setPonenteEditando(null);
    setError(null);
    setModalAbierto(false);
  };

  const guardarPonente = async (e) => {
    e.preventDefault();
    const formulario = e.target;
    const formData = new FormData(formulario);
    const fileInput = formulario.querySelector('input[type="file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;

    let fotoUrl = "http://localhost:3001/uploads/default-profile.png";
    if (ponenteEditando) {
      fotoUrl = ponenteEditando.fotografia_url || ponenteEditando.FotografiaURL || fotoUrl;
    }

    try {
      if (file) {
        const uploadData = new FormData();
        uploadData.append("file", file);

        const uploadRes = await fetch("http://localhost:3001/api/upload", {
          method: "POST",
          body: uploadData
        });

        if (!uploadRes.ok) {
          const errMsg = await uploadRes.text();
          throw new Error(errMsg || "Error al subir la fotografía del ponente.");
        }

        const uploadJson = await uploadRes.json();
        fotoUrl = uploadJson.url;
      }

      const payload = {
        nombre_completo: formData.get("nombre_completo"),
        correo_electronico: formData.get("correo_electronico"),
        fotografia_url: fotoUrl,
        biografia: formData.get("biografia"),
        area_especializacion: formData.get("area_especializacion"),
        organizacion: formData.get("organizacion") || "",
        redes_sociales: formData.get("redes_sociales") || ""
      };

      const url = ponenteEditando 
        ? `http://localhost:3001/api/ponentes?id=${ponenteEditando.id_ponente}` 
        : "http://localhost:3001/api/ponentes";
      const method = ponenteEditando ? "PUT" : "POST";

      const respuesta = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      if (respuesta.ok) {
        setMensaje(ponenteEditando ? "Ponente actualizado exitosamente" : "Ponente registrado exitosamente");
        cerrarModal();
        cargarPonentes();
      } else {
        const textoError = await respuesta.text();
        setError(textoError || "Ocurrió un error al guardar.");
      }
    } catch (err) {
      setError(err.message || "Error de conexión con el servidor.");
    }
  };

  const toggleActivo = async (ponente) => {
    const nuevoEstado = !ponente.activo;
    const payload = {
      nombre_completo: ponente.nombre_completo,
      correo_electronico: ponente.correo_electronico,
      fotografia_url: ponente.fotografia_url || "https://avatar.iran.liara.run/public",
      biografia: ponente.biografia || "",
      area_especializacion: ponente.area_especializacion || "",
      organizacion: ponente.organizacion || "",
      redes_sociales: ponente.redes_sociales || "",
      activo: nuevoEstado
    };

    try {
      const respuesta = await fetch(`http://localhost:3001/api/ponentes?id=${ponente.id_ponente}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      if (respuesta.ok) {
        setMensaje(`Ponente ${nuevoEstado ? "activado" : "desactivado"} exitosamente`);
        cargarPonentes();
      } else {
        const textoError = await respuesta.text();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: "No se pudo cambiar el estado: " + textoError,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) {
      console.error("Error de conexión:", err);
    }
  };

  const confirmarEliminar = (ponente) => {
    setPonenteEliminar(ponente);
    setModalEliminar(true);
  };

  const eliminarPonente = async () => {
    if (!ponenteEliminar || !ponenteEliminar.id_ponente) return;

    try {
      const respuesta = await fetch(`http://localhost:3001/api/ponentes?id=${ponenteEliminar.id_ponente}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (respuesta.ok) {
        setMensaje("Ponente desactivado exitosamente");
        setModalEliminar(false);
        setPonenteEliminar(null);
        cargarPonentes();
      } else {
        console.error("Error al eliminar ponente");
      }
    } catch (err) {
      console.error("Error de conexión:", err);
    }
  };

  return (
    <AdminLayout titulo="Gestión de Ponentes">
      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>Lista de Ponentes</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', width: '100%', maxWidth: '450px', justifyContent: 'flex-end' }}>
            <input 
              type="text" 
              placeholder="Buscar ponente o especialidad..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ flex: '1', minWidth: '150px', padding: '8px 15px', borderRadius: '5px', border: '1px solid var(--frosted-gray)', outline: 'none' }} 
            />
            <button onClick={() => abrirModal(null)} style={{ backgroundColor: 'var(--frosted-blue)', color: 'var(--frosted-white)', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              + Nuevo Ponente
            </button>
          </div>
        </div>
        
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', color: 'var(--text-dark)', textAlign: 'left' }}>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Nombre</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Especialidad</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Correo</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Estado</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Cargando ponentes...</td></tr>
              ) : ponentesFiltrados.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No hay ponentes registrados.</td></tr>
              ) : (
                ponentesFiltrados.map(ponente => (
                  <tr key={ponente.id_ponente} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{ponente.nombre_completo}</td>
                    <td style={{ padding: '12px' }}>{ponente.area_especializacion}</td>
                    <td style={{ padding: '12px' }}>{ponente.correo_electronico}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ 
                        backgroundColor: ponente.activo ? '#d4edda' : '#f8d7da', 
                        color: ponente.activo ? '#155724' : '#721c24', 
                        padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' 
                      }}>
                        {ponente.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => toggleActivo(ponente)}
                          style={{
                            padding: '5px 10px',
                            cursor: 'pointer',
                            backgroundColor: ponente.activo ? '#f8d7da' : '#d4edda',
                            border: 'none',
                            color: ponente.activo ? '#721c24' : '#155724',
                            borderRadius: '3px',
                            fontWeight: 'bold',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {ponente.activo ? 'Desactivar' : 'Activar'}
                        </button>
                        <button onClick={() => abrirModal(ponente)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                        <button onClick={() => confirmarEliminar(ponente)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#E36A6A', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para Crear/Editar Ponente */}
      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px', boxSizing: 'border-box' }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '550px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              {ponenteEditando ? 'Editar Ponente' : 'Registrar Nuevo Ponente'}
            </h3>
            
            <form onSubmit={guardarPonente} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre completo *</label>
                  <input name="nombre_completo" type="text" required defaultValue={ponenteEditando?.nombre_completo || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Especialidad / Temática *</label>
                  <input name="area_especializacion" type="text" required defaultValue={ponenteEditando?.area_especializacion || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo electrónico *</label>
                  <input name="correo_electronico" type="email" required defaultValue={ponenteEditando?.correo_electronico || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Organización / Institución</label>
                  <input name="organizacion" type="text" defaultValue={ponenteEditando?.organizacion || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Biografía profesional *</label>
                <textarea name="biografia" required rows="4" defaultValue={ponenteEditando?.biografia || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', resize: 'vertical', boxSizing: 'border-box' }}></textarea>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Redes sociales o sitio web</label>
                <input name="redes_sociales" type="text" placeholder="Ej. linkedin.com/in/usuario" defaultValue={ponenteEditando?.redes_sociales || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fotografía {!ponenteEditando && '*'}</label>
                <input type="file" required={!ponenteEditando} accept="image/*" style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
              </div>

              {error && (
                <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '10px', borderRadius: '5px', fontSize: '14px', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                <button type="button" onClick={cerrarModal} style={{ flex: '1 1 100px', padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                <button type="submit" style={{ flex: '1 1 100px', padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE MENSAJE SIMPLE */}
      {mensaje && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100, padding: '20px', boxSizing: 'border-box' }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px 30px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center', width: '100%', maxWidth: '300px' }}>
            <h3 style={{ color: 'var(--frosted-blue)', margin: '0 0 15px 0' }}>Éxito</h3>
            <p style={{ color: 'var(--text-dark)', margin: '0 0 20px 0' }}>{mensaje}</p>
            <button onClick={() => setMensaje(null)} style={{ width: '100%', padding: '8px 20px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Entendido</button>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACION PARA ELIMINAR */}
      {modalEliminar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100, padding: '20px', boxSizing: 'border-box' }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Ponente</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              ¿Estás seguro de que deseas desactivar al ponente <strong>{ponenteEliminar?.nombre_completo}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={() => { setModalEliminar(false); setPonenteEliminar(null); }} style={{ flex: '1 1 120px', padding: '10px 20px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarPonente} style={{ flex: '1 1 120px', padding: '10px 20px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default GestionPonentes;