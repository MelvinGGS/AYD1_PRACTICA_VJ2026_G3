import React, { useState, useEffect } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';
import Swal from 'sweetalert2';

const GestionUsuarios = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  // Modal de confirmacion para eliminar
  const [modalEliminar, setModalEliminar] = useState(false);
  const [usuarioEliminar, setUsuarioEliminar] = useState(null);

  // Estado que guardará los usuarios de la Base de Datos
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargarUsuarios = async () => {
    setCargando(true);
    const token = localStorage.getItem("token");
    try {
      const respuesta = await fetch("http://localhost:3001/api/usuarios", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (respuesta.ok) {
        const data = await respuesta.json();
        const array = (data && data?.results) ? data.results : (Array.isArray(data) ? data : []);     // Go devuelve null si la tabla está vacía, aseguramos que sea un array
        setUsuarios(array || []); 
      } else {
        console.error("Error al cargar usuarios");
      }
    } catch (err) {
      console.error("Error de red:", err);
    }
    setCargando(false);
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  /*const [usuarios, setUsuarios] = useState([
    { id: 1, nombre: 'Juan Perez', correo: 'juan@ejemplo.com', telefono: '45879632', institucion: 'USAC', pais: 'Guatemala', rol: 'Asistente', cargo: 'Estudiante' },
    { id: 2, nombre: 'Ana Lopez', correo: 'ana@ejemplo.com', telefono: '54127896', institucion: 'Empresa Privada', pais: 'Guatemala', rol: 'Administrador', cargo: 'Gerente' }
  ]);*/

  // Logica del buscador
  const usuariosFiltrados = usuarios.filter(user => 
    user.nombre_completo?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const abrirModal = (usuario = null) => {
    setUsuarioEditando(usuario);
    setError(null);
    setModalAbierto(true);
  };
  
  const cerrarModal = () => {
    setUsuarioEditando(null);
    setError(null);
    setModalAbierto(false);
  };

  const guardarUsuario = async (e) => {
    e.preventDefault();
    const formulario = e.target;
    const formData = new FormData(formulario);
    const token = localStorage.getItem("token");

    // Construcción de JSON para enviar al backend
    const payload = {
      nombre_completo: formData.get("nombre_completo"),
      correo_electronico: formData.get("correo_electronico"),
      telefono: formData.get("telefono"),
      organizacion: formData.get("organizacion"),
      cargo: formData.get("cargo"),
      pais_residencia: formData.get("pais_residencia"),
      rol: formData.get("rol"),
      fotografia_url: "https://avatar.iran.liara.run/public" // Placeholder temporal
    };

    // Solo mandamos la contraseña si estamos creando un usuario nuevo
    if (!usuarioEditando) {
      payload.contrasena = formData.get("contrasena");
    }

    // Defino la URL y el método HTTP dependiendo si es creación o edición
    const url = usuarioEditando 
      ? `http://localhost:3001/api/usuarios?id=${usuarioEditando.id_usuario}` 
      : "http://localhost:3001/api/usuarios";
    const method = usuarioEditando ? "PUT" : "POST";

    try {
      const respuesta = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (respuesta.ok) {
        setMensaje(usuarioEditando ? "Usuario actualizado exitosamente" : "Usuario creado exitosamente");
        cerrarModal();
        cargarUsuarios(); // Recargamos la tabla para mostrar los cambios
      } else {
        const textoError = await respuesta.text();
        setError(textoError || "Ocurrió un error al guardar.");
      }
    } catch (err) {
      setError("Error de conexión con el servidor.");
    }
  };

  const confirmarEliminar = (usuario) => {
    setUsuarioEliminar(usuario);
    setModalEliminar(true);
  };

  // Eliminar usuario
  const eliminarUsuario = async () => {
    const token = localStorage.getItem("token");

    // PASO 1: Verificar en la consola qué estamos enviando
    console.log("Usuario a eliminar:", usuarioEliminar);

    if (!usuarioEliminar || !usuarioEliminar.id_usuario) {
      Swal.fire({
        icon: 'error',
        title: 'Error en Frontend',
        text: 'El ID del usuario (id_usuario) está vacío o indefinido.',
        confirmButtonColor: 'var(--color-primario)'
      });
      return;
    }

    try {
      const url = `http://localhost:3001/api/usuarios?id=${usuarioEliminar.id_usuario}`;
      console.log("Disparando DELETE a la URL:", url);

      const respuesta = await fetch(url, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (respuesta.ok) {
        setMensaje("Usuario eliminado exitosamente");
        setModalEliminar(false);
        setUsuarioEliminar(null);
        cargarUsuarios(); // Recargamos la tabla
      } else {
        // PASO 2: Leer exactamente por qué Go nos rebotó
        const textoError = await respuesta.text();
        console.error("Error del Backend:", textoError);
        Swal.fire({
          icon: 'error',
          title: 'Error de servidor',
          text: `Fallo en el servidor (Status ${respuesta.status}): ${textoError}`,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) {
      console.error("Error de red o CORS:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'Error de conexión con el servidor. Revisa la consola.',
        confirmButtonColor: 'var(--color-primario)'
      });
    }
  };

  return (
    <AdminLayout titulo="Gestion de Usuarios">
      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>Lista de Registros</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', width: '100%', maxWidth: '400px', justifyContent: 'flex-end' }}>
            <input 
              type="text" 
              placeholder="Buscar usuario..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ flex: '1', minWidth: '150px', padding: '8px 15px', borderRadius: '5px', border: '1px solid var(--frosted-gray)', outline: 'none' }} 
            />
            <button onClick={() => abrirModal(null)} style={{ backgroundColor: 'var(--frosted-blue)', color: 'var(--frosted-white)', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              + Nuevo Usuario
            </button>
          </div>
        </div>
        
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', color: 'var(--text-dark)', textAlign: 'left' }}>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Nombre</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Correo</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Institución</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>País</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Rol</th>
                <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Cargando usuarios desde la base de datos...</td></tr>
              ) : usuariosFiltrados.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No hay usuarios registrados.</td></tr>
              ) : (
                usuariosFiltrados.map(user => (
                  <tr key={user.id_usuario} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{user.nombre_completo}</td>
                    <td style={{ padding: '12px' }}>{user.correo_electronico}</td>
                    <td style={{ padding: '12px' }}>{user.organizacion}</td>
                    <td style={{ padding: '12px' }}>{user.pais_residencia}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ backgroundColor: user.rol.toLowerCase() === 'administrador' ? '#cce5ff' : '#d4edda', color: user.rol.toLowerCase() === 'administrador' ? '#004085' : '#155724', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                        {user.rol}
                      </span>
                    </td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                      <button onClick={() => abrirModal(user)} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                      <button onClick={() => confirmarEliminar(user)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#E36A6A', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* MODAL CREAR/EDITAR USUARIO */}
      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px', boxSizing: 'border-box' }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              {usuarioEditando ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
            </h3>

            <form onSubmit={guardarUsuario} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre completo *</label>
                <input name="nombre_completo" type="text" required defaultValue={usuarioEditando?.nombre_completo || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo electrónico *</label>
                <input name="correo_electronico" type="email" required defaultValue={usuarioEditando?.correo_electronico || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
              </div>

              {!usuarioEditando && (
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contraseña *</label>
                  <input name="contrasena" type="password" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Teléfono *</label>
                  <input name="telefono" type="tel" required defaultValue={usuarioEditando?.telefono || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>País de residencia *</label>
                  <input name="pais_residencia" type="text" required defaultValue={usuarioEditando?.pais_residencia || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Organización o institución *</label>
                <input name="organizacion" type="text" required defaultValue={usuarioEditando?.organizacion || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Cargo o puesto</label>
                  <input name="cargo" type="text" defaultValue={usuarioEditando?.cargo || ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rol *</label>
                  <select name="rol" required defaultValue={usuarioEditando?.rol?.toLowerCase() || 'asistente'} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', boxSizing: 'border-box' }}>
                    <option value="asistente">Asistente</option>
                    {(usuarioEditando?.rol?.toLowerCase() === 'administrador') && (
                      <option value="administrador">Administrador</option>
                    )}
                  </select>
                </div>
              </div>

              {error && (
                <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '10px', borderRadius: '5px', fontSize: '14px', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                <button type="button" onClick={cerrarModal} style={{ flex: '1 1 100px', padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancelar
                </button>
                <button type="submit" style={{ flex: '1 1 100px', padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Guardar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACION PARA ELIMINAR */}
      {modalEliminar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px', boxSizing: 'border-box' }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Usuario</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              ¿Estás seguro de que deseas eliminar al usuario <strong>{usuarioEliminar?.nombre_completo}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={() => { setModalEliminar(false); setUsuarioEliminar(null); }} style={{ flex: '1 1 120px', padding: '10px 20px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarUsuario} style={{ flex: '1 1 120px', padding: '10px 20px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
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

    </AdminLayout>
  );
};

export default GestionUsuarios;