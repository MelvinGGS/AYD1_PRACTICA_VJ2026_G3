import React, { useState, useEffect } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';
import Swal from 'sweetalert2';

const GestionEventos = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState(null);

  const defaultTarifas = {
    early_bird: { precio: 150, disp: "" },
    general: { precio: 250, disp: "" },
    estudiante: { precio: 100, disp: "" },
    sesion: { precio: 50, disp: "" },
    vip: { precio: 500, disp: 10 }
  };
  const [esGratuito, setEsGratuito] = useState(true);
  const [tarifas, setTarifas] = useState(defaultTarifas);

  // Modal de confirmacion para eliminar 
  const [modalEliminar, setModalEliminar] = useState(false);
  const [eventoEliminar, setEventoEliminar] = useState(null);

  // ESTADOS PARA SESIONES
  const [modalSesionesAbierto, setModalSesionesAbierto] = useState(false);
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [modalEliminarSesion, setModalEliminarSesion] = useState(false);
  const [sesionEliminar, setSesionEliminar] = useState(null);
  const [modalEditarSesion, setModalEditarSesion] = useState(false);
  const [sesionEditando, setSesionEditando] = useState(null);

  const [eventos, setEventos] = useState([]);
  const [sesionesTotales, setSesionesTotales] = useState([]);
  const [ponentes, setPonentes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [modalInvitacionAbierto, setModalInvitacionAbierto] = useState(false);
  const [eventoAInvitar, setEventoAInvitar] = useState(null);

  const token = localStorage.getItem("token");

  // =====================================
  // RAYOS X: CARGA DE EVENTOS
  // =====================================
  const cargarEventos = async () => {
    try {
      const respuesta = await fetch("http://localhost:3001/api/eventos", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (respuesta.ok) {
        const data = await respuesta.json();
        console.log("DEBUG - Eventos recibidos del backend:", data); // Revisa la consola (F12)
        const arrayEventos = (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
        setEventos(arrayEventos);
      } else {
        const errorTxt = await respuesta.text();
        console.error("❌ Error del backend al traer eventos:", errorTxt);
        Swal.fire({
          icon: 'error',
          title: 'Error de servidor',
          text: "Fallo en el servidor: " + errorTxt,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error de red',
        text: "Error de red al cargar eventos.",
        confirmButtonColor: 'var(--color-primario)'
      });
    }
  };

  const abrirModalInvitacion = (evento) => {
    setEventoAInvitar(evento);
    setModalInvitacionAbierto(true);
  };

  const enviarInvitacion = async (idUsuario) => {
    try {
      const respuesta = await fetch("http://localhost:3001/api/eventos/invitaciones", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          id_evento: eventoAInvitar.id_evento || eventoAInvitar.ID,
          id_usuario: idUsuario
        })
      });
      if (respuesta.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Invitación enviada',
          text: "Invitación enviada por correo con éxito.",
          confirmButtonColor: 'var(--color-primario)'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: "Error al enviar invitación.",
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error de red',
        text: "Error de red al enviar la invitación.",
        confirmButtonColor: 'var(--color-primario)'
      });
    }
  };

  const cargarPonentes = async () => {
    try {
      const respuesta = await fetch("http://localhost:3001/api/ponentes", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (respuesta.ok) {
        const data = await respuesta.json();
        const arrayPonentes = (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
        setPonentes(arrayPonentes);
      }
    } catch (err) { console.error(err); }
  };

  const cargarUsuarios = async () => {
    try {
      const respuesta = await fetch("http://localhost:3001/api/usuarios", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (respuesta.ok) {
        const data = await respuesta.json();
        const arrayUsr = (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
        setUsuarios(arrayUsr.filter(u => u.rol !== "administrador"));
      }
    } catch (err) { console.error(err); }
  };

  const cargarSesiones = async () => {
    try {
      const respuesta = await fetch("http://localhost:3001/api/sesiones", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (respuesta.ok) {
        const data = await respuesta.json();
        const arraySesiones = (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
        setSesionesTotales(arraySesiones);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    cargarEventos();
    cargarPonentes();
    cargarUsuarios();
  }, []);
  
  // Logica blindada para el buscador (Evita fallos si Go manda Mayúsculas)
  const eventosFiltrados = eventos.filter(evento => {
    const nombreSeguro = evento.nombre || evento.Nombre || "";
    return nombreSeguro.toLowerCase().includes(busqueda.toLowerCase());
  });

  const abrirModal = (evento = null) => {
    setEventoEditando(evento);
    if (evento) {
        setEsGratuito(evento.es_gratuito === undefined ? true : evento.es_gratuito);
        if (evento.tarifas && evento.tarifas.length > 0) {
            const tMap = { ...defaultTarifas };
            evento.tarifas.forEach(t => {
                if (tMap[t.id]) {
                    tMap[t.id].precio = t.precio;
                    tMap[t.id].disp = t.disponibilidad_maxima !== null && t.disponibilidad_maxima !== undefined ? t.disponibilidad_maxima : "";
                }
            });
            setTarifas(tMap);
        } else {
            setTarifas(defaultTarifas);
        }
    } else {
        setEsGratuito(true);
        setTarifas(defaultTarifas);
    }
    setModalAbierto(true);
  };
  
  const cerrarModal = () => {
    setEventoEditando(null);
    setModalAbierto(false);
  };

  const guardarEvento = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const fileInput = e.target.querySelector('input[type="file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;

    let bannerUrl = "http://localhost:3001/uploads/default-banner.png";
    if (eventoEditando) {
      bannerUrl = eventoEditando.imagen_banner_url || eventoEditando.ImagenBannerURL || bannerUrl;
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
          throw new Error(errMsg || "Error al subir el banner del evento.");
        }

        const uploadJson = await uploadRes.json();
        bannerUrl = uploadJson.url;
      }

      const payload = {
        nombre: formData.get("nombre"),
        descripcion: formData.get("descripcion"),
        fecha_inicio: formData.get("fecha_inicio").split("T")[0],
        fecha_fin: formData.get("fecha_fin").split("T")[0],
        modalidad: formData.get("modalidad"),
        lugar: formData.get("lugar_enlace") || "",
        enlace: formData.get("lugar_enlace") || "",
        categoria: formData.get("categoria"),
        imagen_banner_url: bannerUrl,
        capacidad: parseInt(formData.get("capacidad") || "0", 10),
        estado: formData.get("estado"),
        tipo_inscripcion: formData.get("tipo_inscripcion"),
        es_gratuito: esGratuito,
        tarifas: !esGratuito ? [
          { id: "early_bird", precio: parseFloat(tarifas.early_bird.precio), disponibilidad_maxima: tarifas.early_bird.disp ? parseInt(tarifas.early_bird.disp) : null },
          { id: "general", precio: parseFloat(tarifas.general.precio), disponibilidad_maxima: tarifas.general.disp ? parseInt(tarifas.general.disp) : null },
          { id: "estudiante", precio: parseFloat(tarifas.estudiante.precio), disponibilidad_maxima: tarifas.estudiante.disp ? parseInt(tarifas.estudiante.disp) : null },
          { id: "sesion", precio: parseFloat(tarifas.sesion.precio), disponibilidad_maxima: tarifas.sesion.disp ? parseInt(tarifas.sesion.disp) : null },
          { id: "vip", precio: parseFloat(tarifas.vip.precio), disponibilidad_maxima: tarifas.vip.disp ? parseInt(tarifas.vip.disp) : null }
        ] : []
      };
      
      const url = eventoEditando ? `http://localhost:3001/api/eventos?id=${eventoEditando.id_evento || eventoEditando.ID}` : "http://localhost:3001/api/eventos";
      const method = eventoEditando ? "PUT" : "POST";
      
      const respuesta = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (respuesta.ok) {
        setMensaje("Evento guardado exitosamente");
        cerrarModal();
        cargarEventos();
      } else {
        const errorGuardar = await respuesta.text();
        Swal.fire({
          icon: 'error',
          title: 'Error al guardar',
          text: "No se pudo guardar el evento: " + errorGuardar,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.message || "Error al subir imagen o guardar evento",
        confirmButtonColor: 'var(--color-primario)'
      });
    }
  };

  const confirmarEliminar = (evento) => {
    setEventoEliminar(evento);
    setModalEliminar(true);
  };

  const eliminarEvento = async () => {
    const idBorrar = eventoEliminar.id_evento || eventoEliminar.ID;
    try {
      const respuesta = await fetch(`http://localhost:3001/api/eventos?id=${idBorrar}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (respuesta.ok) {
        cargarEventos();
        setModalEliminar(false);
        setEventoEliminar(null);
      }
    } catch (err) { console.error(err); }
  };

  // FUNCIONES PARA SESIONES
  const abrirModalSesiones = (evento) => {
    setEventoSeleccionado(evento);
    cargarSesiones();
    setModalSesionesAbierto(true);
  };
  
  const cerrarModalSesiones = () => {
    setEventoSeleccionado(null);
    setModalSesionesAbierto(false);
  };
  
  const guardarSesion = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const toISO = (valorLocal) => valorLocal ? new Date(valorLocal).toISOString() : "";
    const payload = {
      id_evento: eventoSeleccionado.id_evento || eventoSeleccionado.ID,
      titulo: formData.get("titulo"),
      id_ponente: parseInt(formData.get("id_ponente"), 10),
      fecha_hora_inicio: toISO(formData.get("fecha_hora_inicio")),
      fecha_hora_fin: toISO(formData.get("fecha_hora_fin")),
      sala: formData.get("sala"),
      cupo_maximo: parseInt(formData.get("cupo_maximo"), 10),
      materiales_url: formData.get("materiales_url") || ""
    };
    try {
      const respuesta = await fetch("http://localhost:3001/api/sesiones", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (respuesta.ok) {
        setMensaje("Sesión registrada exitosamente");
        cargarSesiones();
        e.target.reset();
      } else {
        const errorSesion = await respuesta.text();
        Swal.fire({
          icon: 'error',
          title: 'Error al guardar sesión',
          text: "No se pudo guardar la sesión: " + errorSesion,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) { console.error(err); }
  };

  const confirmarEliminarSesion = (sesion) => {
    setSesionEliminar(sesion);
    setModalEliminarSesion(true);
  };

  const eliminarSesion = async () => {
    const idSesion = sesionEliminar.id_sesion || sesionEliminar.ID;
    try {
      const respuesta = await fetch(`http://localhost:3001/api/sesiones?id=${idSesion}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (respuesta.ok) {
        setMensaje("Sesión eliminada exitosamente");
        setModalEliminarSesion(false);
        setSesionEliminar(null);
        cargarSesiones();
      }
    } catch (err) { console.error(err); }
  };

  const abrirModalEditarSesion = (sesion) => {
    setSesionEditando(sesion);
    setModalEditarSesion(true);
  };

  const cerrarModalEditarSesion = () => {
    setSesionEditando(null);
    setModalEditarSesion(false);
  };

  const actualizarSesion = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const toISO = (valorLocal) => valorLocal ? new Date(valorLocal).toISOString() : "";
    const idSesion = sesionEditando.id_sesion || sesionEditando.ID;
    const payload = {
      id_evento: sesionEditando.id_evento || sesionEditando.IDEvento,
      titulo: formData.get("titulo"),
      id_ponente: parseInt(formData.get("id_ponente"), 10),
      fecha_hora_inicio: toISO(formData.get("fecha_hora_inicio")),
      fecha_hora_fin: toISO(formData.get("fecha_hora_fin")),
      sala: formData.get("sala"),
      cupo_maximo: parseInt(formData.get("cupo_maximo"), 10),
      materiales_url: formData.get("materiales_url") || "",
      activa: true
    };
    try {
      const respuesta = await fetch(`http://localhost:3001/api/sesiones?id=${idSesion}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (respuesta.ok) {
        setMensaje("Sesión actualizada exitosamente");
        cerrarModalEditarSesion();
        cargarSesiones();
      } else {
        const errorActualizar = await respuesta.text();
        Swal.fire({
          icon: 'error',
          title: 'Error al actualizar sesión',
          text: "No se pudo actualizar la sesión: " + errorActualizar,
          confirmButtonColor: 'var(--color-primario)'
        });
      }
    } catch (err) { console.error(err); }
  };

  // Colores segun estado
  const obtenerColorEstado = (estado) => {
    const estadoNormalizado = estado ? estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase() : '';
    switch (estadoNormalizado) {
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

  const estilosResponsivos = `
    .ge-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .ge-header h3 {
      color: var(--frosted-blue);
      margin: 0;
    }
    .ge-controles {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ge-input-buscar {
      padding: 8px 15px;
      border-radius: 5px;
      border: 1px solid var(--frosted-gray);
      outline: none;
      min-width: 180px;
      flex: 1;
    }
    .ge-btn-nuevo {
      background-color: var(--frosted-blue);
      color: var(--frosted-white);
      border: none;
      padding: 10px 15px;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
      white-space: nowrap;
    }
    .ge-tabla-wrapper {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .ge-tabla {
      width: 100%;
      border-collapse: collapse;
      min-width: 600px;
    }
    .ge-tabla th {
      padding: 12px;
      border-bottom: 2px solid var(--frosted-gray);
      background-color: var(--frosted-light);
      color: var(--text-dark);
      text-align: left;
      white-space: nowrap;
    }
    .ge-tabla td {
      padding: 12px;
      border-bottom: 1px solid #eee;
      vertical-align: middle;
    }
    .ge-acciones {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .ge-btn-sesiones {
      padding: 5px 10px;
      cursor: pointer;
      background-color: var(--text-dark);
      border: none;
      color: white;
      border-radius: 3px;
      font-weight: bold;
      white-space: nowrap;
    }
    .ge-btn-editar {
      padding: 5px 10px;
      cursor: pointer;
      background-color: var(--frosted-gray);
      border: none;
      color: white;
      border-radius: 3px;
      white-space: nowrap;
    }
    .ge-btn-eliminar {
      padding: 5px 10px;
      cursor: pointer;
      background-color: #E36A6A;
      border: none;
      color: white;
      border-radius: 3px;
      white-space: nowrap;
    }
    .ge-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      padding: 16px;
      box-sizing: border-box;
    }
    .ge-modal-overlay-alto {
      z-index: 1100;
    }
    .ge-modal-caja {
      background-color: var(--frosted-white);
      padding: 30px;
      border-radius: 8px;
      width: 100%;
      max-width: 550px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      box-sizing: border-box;
    }
    .ge-modal-caja-grande {
      max-width: 800px;
    }
    .ge-modal-caja-pequeña {
      max-width: 400px;
      text-align: center;
    }
    .ge-modal-titulo {
      color: var(--frosted-blue);
      margin-bottom: 20px;
      border-bottom: 2px solid var(--frosted-light);
      padding-bottom: 10px;
    }
    .ge-form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .ge-fila-form {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ge-fila-form > div {
      flex: 1;
      min-width: 140px;
    }
    .ge-label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
    }
    .ge-label-chico {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      font-size: 13px;
      color: #555;
    }
    .ge-input {
      width: 100%;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid var(--frosted-gray);
      box-sizing: border-box;
    }
    .ge-input-sesion {
      width: 100%;
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-sizing: border-box;
    }
    .ge-textarea {
      width: 100%;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid var(--frosted-gray);
      resize: vertical;
      box-sizing: border-box;
    }
    .ge-select {
      width: 100%;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid var(--frosted-gray);
      box-sizing: border-box;
    }
    .ge-select-sesion {
      width: 100%;
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-sizing: border-box;
    }
    .ge-botones-modal {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 20px;
      flex-wrap: wrap;
    }
    .ge-botones-confirmacion {
      display: flex;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ge-sesiones-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--frosted-light);
      padding-bottom: 15px;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 10px;
    }
    .ge-form-sesion {
      background-color: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #e0e0e0;
      margin-bottom: 25px;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .ge-form-sesion-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ge-form-sesion-footer > div {
      flex: 1;
      min-width: 200px;
    }
    @media (max-width: 600px) {
      .ge-modal-caja {
        padding: 20px 16px;
      }
      .ge-fila-form > div {
        min-width: 100%;
      }
      .ge-form-sesion-footer {
        flex-direction: column;
        align-items: stretch;
      }
      .ge-sesiones-header h3 {
        font-size: 15px;
      }
    }
  `;

  return (
    <AdminLayout titulo="Gestion de Eventos y Sesiones">
      <style>{estilosResponsivos}</style>

      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        <div className="ge-header">
          <h3>Lista de Eventos</h3>
          <div className="ge-controles">
            <input 
              type="text" 
              placeholder="Buscar evento..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="ge-input-buscar"
            />
            <button onClick={() => abrirModal(null)} className="ge-btn-nuevo">
              + Nuevo Evento
            </button>
          </div>
        </div>
        
        <div className="ge-tabla-wrapper">
          <table className="ge-tabla">
            <thead>
              <tr>
                <th>Nombre del Evento</th>
                <th>Fecha Inicio</th>
                <th>Modalidad</th>
                <th>Categoria</th>
                <th>Capacidad</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {eventos.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                    No hay eventos registrados en la base de datos o hubo un error al cargar. (Presiona F12 para ver la consola)
                  </td>
                </tr>
              ) : eventosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                    No se encontraron eventos con la búsqueda actual.
                  </td>
                </tr>
              ) : (
                eventosFiltrados.map(evento => {
                  // Mapeo seguro para tolerar snake_case o PascalCase del backend
                  const nombreSeguro = evento.nombre || evento.Nombre || "Sin nombre";
                  const fechaSegura = evento.fecha_inicio || evento.FechaInicio || "";
                  const modalidadSegura = evento.modalidad || evento.Modalidad || "";
                  const categoriaSegura = evento.categoria || evento.Categoria || "";
                  const capacidadSegura = evento.capacidad_maxima || evento.CapacidadMaxima || evento.capacidad || 0;
                  const estadoSeguro = evento.estado || evento.Estado || "Desconocido";
                  const idUnico = evento.id_evento || evento.ID || Math.random();

                  const colorEstado = obtenerColorEstado(estadoSeguro);
                  
                  return (
                    <tr key={idUnico}>
                      <td style={{ fontWeight: 'bold' }}>{nombreSeguro}</td>
                      <td>{fechaSegura?.split("T")[0]}</td>
                      <td style={{ textTransform: 'capitalize' }}>{modalidadSegura}</td>
                      <td style={{ textTransform: 'capitalize' }}>{categoriaSegura}</td>
                      <td>{capacidadSegura}</td>
                      <td>
                        <span style={{ backgroundColor: colorEstado.bg, color: colorEstado.color, padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                          {estadoSeguro}
                        </span>
                      </td>
                      <td>
                        <div className="ge-acciones">
                          <button onClick={() => abrirModalInvitacion(evento)} className="ge-btn-sesiones" style={{backgroundColor: '#17a2b8', color: 'white'}}>Invitar</button>
                          <button onClick={() => abrirModalSesiones(evento)} className="ge-btn-sesiones">Sesiones</button>
                          <button onClick={() => abrirModal(evento)} className="ge-btn-editar">Editar</button>
                          <button onClick={() => confirmarEliminar(evento)} className="ge-btn-eliminar">Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CREAR/EDITAR EVENTO */}
      {modalAbierto && (
        <div className="ge-modal-overlay">
          <div className="ge-modal-caja">
            
            <h3 className="ge-modal-titulo">
              {eventoEditando ? 'Editar Evento' : 'Registrar Nuevo Evento'}
            </h3>
            
            <form onSubmit={guardarEvento} className="ge-form">
              
              <div>
                <label className="ge-label">Nombre del Evento *</label>
                <input name="nombre" type="text" required defaultValue={eventoEditando ? (eventoEditando.nombre || eventoEditando.Nombre) : ''} className="ge-input" />
              </div>
              
              <div>
                <label className="ge-label">Descripcion *</label>
                <textarea name="descripcion" rows="3" required defaultValue={eventoEditando ? (eventoEditando.descripcion || eventoEditando.Descripcion) : ''} className="ge-textarea"></textarea>
              </div>

              <div className="ge-fila-form">
                <div>
                  <label className="ge-label">Fecha de Inicio *</label>
                  <input name="fecha_inicio" type="date" required defaultValue={eventoEditando ? (eventoEditando.fecha_inicio || eventoEditando.FechaInicio)?.split("T")[0] : ''} className="ge-input" />
                </div>
                <div>
                  <label className="ge-label">Fecha de Fin *</label>
                  <input name="fecha_fin" type="date" required defaultValue={eventoEditando ? (eventoEditando.fecha_fin || eventoEditando.FechaFin)?.split("T")[0] : ''} className="ge-input" />
                </div>
              </div>

              <div className="ge-fila-form">
                <div>
                  <label className="ge-label">Modalidad *</label>
                  <select name="modalidad" required defaultValue={eventoEditando ? (eventoEditando.modalidad || eventoEditando.Modalidad) : ''} className="ge-select">
                    <option value="">Seleccionar</option>
                    <option value="presencial">Presencial</option>
                    <option value="virtual">Virtual</option>
                    <option value="hibrida">Hibrida</option>
                  </select>
                </div>
                <div>
                  <label className="ge-label">Categoria *</label>
                  <select name="categoria" required defaultValue={eventoEditando ? (eventoEditando.categoria || eventoEditando.Categoria) : ''} className="ge-select">
                    <option value="">Seleccionar</option>
                    <option value="academico">Academico</option>
                    <option value="corporativo">Corporativo</option>
                    <option value="cultural">Cultural</option>
                    <option value="tecnologico">Tecnologico</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="ge-label">Ubicacion fisica o enlace de transmision *</label>
                <input name="lugar_enlace" type="text" required defaultValue={eventoEditando ? (eventoEditando.ubicacion_fisica || eventoEditando.enlace_transmision || eventoEditando.UbicacionFisica) : ''} className="ge-input" />
              </div>

              <div className="ge-fila-form">
                <div>
                  <label className="ge-label">Capacidad maxima *</label>
                  <input name="capacidad" type="number" required min="1" defaultValue={eventoEditando ? (eventoEditando.capacidad_maxima || eventoEditando.CapacidadMaxima || eventoEditando.capacidad) : ''} className="ge-input" />
                </div>
                <div>
                  <label className="ge-label">Estado *</label>
                  <select name="estado" required defaultValue={eventoEditando ? (eventoEditando.estado || eventoEditando.Estado) : 'borrador'} className="ge-select">
                    <option value="borrador">Borrador</option>
                    <option value="publicado">Publicado</option>
                    <option value="cancelado">Cancelado</option>
                    <option value="finalizado">Finalizado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="ge-label">Tipo de inscripcion *</label>
                <select name="tipo_inscripcion" required defaultValue={eventoEditando ? (eventoEditando.tipo_inscripcion || eventoEditando.TipoInscripcion) : 'abierta'} className="ge-select">
                  <option value="abierta">Abierta</option>
                  <option value="con_aprobacion">Con aprobacion</option>
                  <option value="por_invitacion">Por invitacion</option>
                </select>
              </div>

              <div style={{ marginTop: '15px', marginBottom: '15px' }}>
                <label className="ge-label" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input type="checkbox" checked={esGratuito} onChange={(e) => setEsGratuito(e.target.checked)} />
                  El evento es Gratuito
                </label>
              </div>

              {!esGratuito && (
                <div style={{ padding: '15px', border: '1px solid var(--frosted-gray)', borderRadius: '5px', marginBottom: '15px' }}>
                  <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-blue)' }}>Configuración de Tarifas</h4>
                  
                  {['early_bird', 'general', 'estudiante', 'sesion', 'vip'].map(tipo => (
                    <div key={tipo} className="ge-fila-form" style={{ marginBottom: '10px' }}>
                      <div style={{ flex: '0 0 150px' }}>
                        <label className="ge-label" style={{ textTransform: 'capitalize' }}>{tipo.replace('_', ' ')}</label>
                      </div>
                      <div>
                        <input type="number" placeholder="Precio (Q)" value={tarifas[tipo].precio} onChange={e => setTarifas({...tarifas, [tipo]: {...tarifas[tipo], precio: e.target.value}})} className="ge-input" required={!esGratuito} min="0" step="0.01" />
                      </div>
                      <div>
                        <input type="number" placeholder="Cupo Max (Opcional)" value={tarifas[tipo].disp} onChange={e => setTarifas({...tarifas, [tipo]: {...tarifas[tipo], disp: e.target.value}})} className="ge-input" min="1" />
                      </div>
                    </div>
                  ))}
                  <p style={{ fontSize: '12px', color: '#666', margin: '5px 0 0 0' }}>Para VIP el cupo recomendado es 10. Para Early Bird el 20% del total.</p>
                </div>
              )}

              <div>
                <label className="ge-label">Imagen o banner del evento *</label>
                <input type="file" required={!eventoEditando} accept="image/*" style={{ width: '100%', padding: '8px' }} />
              </div>

              <div className="ge-botones-modal">
                <button type="button" onClick={cerrarModal} style={{ padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACION PARA ELIMINAR */}
      {modalEliminar && (
        <div className="ge-modal-overlay">
          <div className="ge-modal-caja ge-modal-caja-pequeña">
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Evento</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              Estas seguro de que deseas eliminar el evento <strong>{eventoEliminar?.nombre || eventoEliminar?.Nombre}</strong>?
            </p>
            <div className="ge-botones-confirmacion">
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

      {/* MODAL DE GESTIÓN DE SESIONES */}
      {modalSesionesAbierto && (
        <div className="ge-modal-overlay">
          <div className="ge-modal-caja ge-modal-caja-grande">
            
            <div className="ge-sesiones-header">
              <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>
                Sesiones: <span style={{ color: 'var(--text-dark)' }}>{eventoSeleccionado?.nombre || eventoSeleccionado?.Nombre}</span>
              </h3>
              <button onClick={cerrarModalSesiones} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#ff4d4d', fontWeight: 'bold' }}>X</button>
            </div>

            {/* Formulario para agregar nueva sesión */}
            <form onSubmit={guardarSesion} className="ge-form-sesion">
              
              <h4 style={{ margin: '0 0 5px 0', color: 'var(--frosted-blue)', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Registrar Nueva Sesión</h4>
              
              <div className="ge-fila-form">
                <div>
                  <label className="ge-label-chico">Título de la sesión *</label>
                  <input name="titulo" type="text" required className="ge-input-sesion" />
                </div>
                <div>
                  <label className="ge-label-chico">Ponente Asignado *</label>
                  <select name="id_ponente" required className="ge-select-sesion">
                    <option value="">Seleccionar...</option>
                    {ponentes.map(p => {
                      const idPon = p.id_ponente || p.ID;
                      const nombrePon = p.nombre_completo || p.NombreCompleto;
                      return <option key={idPon} value={idPon}>{nombrePon}</option>
                    })}
                  </select>
                </div>
              </div>

              <div className="ge-fila-form">
                <div>
                  <label className="ge-label-chico">Fecha y Hora de Inicio *</label>
                  <input name="fecha_hora_inicio" type="datetime-local" required className="ge-input-sesion" />
                </div>
                <div>
                  <label className="ge-label-chico">Fecha y Hora de Fin *</label>
                  <input name="fecha_hora_fin" type="datetime-local" required className="ge-input-sesion" />
                </div>
              </div>

              <div className="ge-fila-form">
                <div style={{ flex: 2, minWidth: '140px' }}>
                  <label className="ge-label-chico">Sala o Enlace *</label>
                  <input name="sala" type="text" required className="ge-input-sesion" />
                </div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="ge-label-chico">Cupo Máximo *</label>
                  <input name="cupo_maximo" type="number" required min="1" className="ge-input-sesion" />
                </div>
              </div>
              
              <div className="ge-form-sesion-footer">
                <div>
                  <label className="ge-label-chico">Material de Apoyo (Opcional)</label>
                  <input name="materiales_url" type="text" className="ge-input-sesion" style={{ fontSize: '13px' }} />
                </div>
                <button type="submit" style={{ padding: '10px 25px', backgroundColor: 'var(--text-dark)', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', alignSelf: 'flex-end' }}>
                  + Agregar Sesión
                </button>
              </div>

            </form>

            {/* Lista de sesiones existentes */}
            <div className="ge-tabla-wrapper">
              <table className="ge-tabla" style={{ minWidth: '500px', fontSize: '14px' }}>
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Ponente</th>
                    <th>Horario</th>
                    <th>Sala</th>
                    <th>Cupo</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {sesionesTotales.filter(s => {
                      const idEv = s.id_evento || s.IDEvento;
                      const eSelecId = eventoSeleccionado?.id_evento || eventoSeleccionado?.ID;
                      return idEv === eSelecId && s.activa !== false;
                  }).map(sesion => {
                    const idPonente = sesion.id_ponente || sesion.IDPonente;
                    const ponenteAsignado = ponentes.find(p => (p.id_ponente || p.ID) === idPonente);
                    const titulo = sesion.titulo || sesion.Titulo;
                    const inicio = sesion.fecha_hora_inicio || sesion.FechaHoraInicio || "";
                    const fin = sesion.fecha_hora_fin || sesion.FechaHoraFin || "";
                    const sala = sesion.sala || sesion.Sala;
                    const cupo = sesion.cupo_maximo || sesion.CupoMaximo;
                    const idSes = sesion.id_sesion || sesion.ID;

                    return (
                      <tr key={idSes}>
                        <td style={{ fontWeight: 'bold' }}>{titulo}</td>
                        <td>{ponenteAsignado ? (ponenteAsignado.nombre_completo || ponenteAsignado.NombreCompleto) : 'Desconocido'}</td>
                        <td style={{ fontSize: '12px', color: '#555' }}>
                          {inicio.replace("T", " ")} - {fin.replace("T", " ")}
                        </td>
                        <td>{sala}</td>
                        <td>{cupo}</td>
                        <td>
                          <div className="ge-acciones">
                            <button onClick={() => abrirModalEditarSesion(sesion)} style={{ padding: '4px 8px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Editar</button>
                            <button onClick={() => confirmarEliminarSesion(sesion)} style={{ padding: '4px 8px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Quitar</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

      {/* MODAL DE MENSAJE SIMPLE */}
      {mensaje && (
        <div className="ge-modal-overlay ge-modal-overlay-alto">
          <div className="ge-modal-caja ge-modal-caja-pequeña">
            <h3 style={{ color: 'var(--frosted-blue)', margin: '0 0 15px 0' }}>Exito</h3>
            <p style={{ color: 'var(--text-dark)', margin: '0 0 20px 0' }}>{mensaje}</p>
            <button onClick={() => setMensaje(null)} style={{ padding: '8px 20px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Entendido</button>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACION PARA ELIMINAR SESION */}
      {modalEliminarSesion && (
        <div className="ge-modal-overlay ge-modal-overlay-alto">
          <div className="ge-modal-caja ge-modal-caja-pequeña">
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Sesión</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              ¿Estás seguro de que deseas eliminar la sesión <strong>{sesionEliminar?.titulo || sesionEliminar?.Titulo}</strong>?
            </p>
            <div className="ge-botones-confirmacion">
              <button onClick={() => { setModalEliminarSesion(false); setSesionEliminar(null); }} style={{ padding: '10px 20px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarSesion} style={{ padding: '10px 20px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR SESION */}
      {modalEditarSesion && sesionEditando && (
        <div className="ge-modal-overlay ge-modal-overlay-alto">
          <div className="ge-modal-caja ge-modal-caja-grande">
            <h3 className="ge-modal-titulo">Editar Sesión</h3>
            <form onSubmit={actualizarSesion} className="ge-form">

              <div className="ge-fila-form">
                <div>
                  <label className="ge-label">Título de la sesión *</label>
                  <input name="titulo" type="text" required defaultValue={sesionEditando.titulo || sesionEditando.Titulo || ''} className="ge-input" />
                </div>
                <div>
                  <label className="ge-label">Ponente Asignado *</label>
                  <select name="id_ponente" required defaultValue={sesionEditando.id_ponente || sesionEditando.IDPonente || ''} className="ge-select">
                    <option value="">Seleccionar...</option>
                    {ponentes.map(p => {
                      const idPon = p.id_ponente || p.ID;
                      const nombrePon = p.nombre_completo || p.NombreCompleto;
                      return <option key={idPon} value={idPon}>{nombrePon}</option>
                    })}
                  </select>
                </div>
              </div>

              <div className="ge-fila-form">
                <div>
                  <label className="ge-label">Fecha y Hora de Inicio *</label>
                  <input
                    name="fecha_hora_inicio"
                    type="datetime-local"
                    required
                    defaultValue={(sesionEditando.fecha_hora_inicio || sesionEditando.FechaHoraInicio || '').slice(0, 16)}
                    className="ge-input"
                  />
                </div>
                <div>
                  <label className="ge-label">Fecha y Hora de Fin *</label>
                  <input
                    name="fecha_hora_fin"
                    type="datetime-local"
                    required
                    defaultValue={(sesionEditando.fecha_hora_fin || sesionEditando.FechaHoraFin || '').slice(0, 16)}
                    className="ge-input"
                  />
                </div>
              </div>

              <div className="ge-fila-form">
                <div style={{ flex: 2 }}>
                  <label className="ge-label">Sala o Enlace *</label>
                  <input name="sala" type="text" required defaultValue={sesionEditando.sala || sesionEditando.Sala || ''} className="ge-input" />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="ge-label">Cupo Máximo *</label>
                  <input name="cupo_maximo" type="number" required min="1" defaultValue={sesionEditando.cupo_maximo || sesionEditando.CupoMaximo || ''} className="ge-input" />
                </div>
              </div>

              <div>
                <label className="ge-label">Material de Apoyo (Opcional)</label>
                <input name="materiales_url" type="text" defaultValue={sesionEditando.materiales_url || sesionEditando.MaterialesUrl || ''} className="ge-input" />
              </div>

              <div className="ge-botones-modal">
                <button type="button" onClick={cerrarModalEditarSesion} style={{ padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INVITACIONES */}
      {modalInvitacionAbierto && (
        <div className="ge-modal-overlay">
          <div className="ge-modal-caja" style={{maxWidth: '500px'}}>
            <h3 className="ge-modal-titulo">Enviar Invitación para: {eventoAInvitar?.nombre || eventoAInvitar?.Nombre}</h3>
            <p>Selecciona un usuario para enviarle el código por correo:</p>
            <div style={{maxHeight: '300px', overflowY: 'auto', marginTop: '10px'}}>
              {usuarios.map(u => (
                <div key={u.id_usuario || u.ID} style={{display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #ccc', alignItems: 'center'}}>
                  <div>
                    <strong>{u.nombre_completo}</strong> <br/>
                    <small>{u.correo_electronico}</small>
                  </div>
                  <button onClick={() => enviarInvitacion(u.id_usuario || u.ID)} className="ge-btn-sesiones" style={{backgroundColor: '#28a745', color: 'white'}}>Enviar</button>
                </div>
              ))}
              {usuarios.length === 0 && <p>No hay usuarios disponibles.</p>}
            </div>
            <div className="ge-acciones-modal" style={{marginTop: '20px'}}>
              <button onClick={() => setModalInvitacionAbierto(false)} className="ge-btn-cancelar">Cerrar</button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default GestionEventos;