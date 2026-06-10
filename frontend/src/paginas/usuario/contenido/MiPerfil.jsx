import { useState } from "react";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import "../../../estilos/MiPerfil.css";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Swal from "sweetalert2";

function MiPerfil() {
    const [usuario, setUsuario] = useState({
        id: "",
        nombre: "",
        correo: "",
        telefono: "",
        organizacion: "",
        cargo: "",
        pais: "",
        fotoPerfil: "https://cdn-icons-png.magnific.com/256/702/702003.png?semt=ais_white_label",
        fechaRegistro: ""
    });

    const [cargando, setCargando] = useState(true);

    const navigate = useNavigate();
    const [modoEdicion, setModoEdicion] = useState(false);

    useEffect(() => {
        fetch("http://localhost:3001/api/usuarios/me", {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        })
        .then(res => res.json())
        .then(data => {
            const perfil = {
                id: data.id_usuario,
                nombre: data.nombre_completo,
                correo: data.correo_electronico,
                telefono: data.telefono || "",
                organizacion: data.organizacion || "",
                cargo: data.cargo || "",
                pais: data.pais_residencia || "",
                fotoPerfil: data.fotografia_url || "https://cdn-icons-png.magnific.com/256/702/702003.png?semt=ais_white_label",
                fechaRegistro: data.fecha_creacion
            };
            setUsuario(perfil);
            setDatosEdicion(perfil);
            setFotoPrevisualizacion(perfil.fotoPerfil);
            setCargando(false);
        })
        .catch(err => {
            console.error(err);
            setCargando(false);
        });
        cargarTarjetas();
    }, []);

    // tarjetas
    const [tarjetas, setTarjetas] = useState([]);
    const [mostrarAgregarTarjeta, setMostrarAgregarTarjeta] = useState(false);
    const [nuevaTarjeta, setNuevaTarjeta] = useState({
        numero_tarjeta: "",
        tipo_tarjeta: "credito",
        nombre_titular: "",
        fecha_expiracion: ""
    });
    const [errorTarjeta, setErrorTarjeta] = useState("");

    const cargarTarjetas = () => {
        fetch("http://localhost:3001/api/tarjetas", {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        })
        .then(res => res.json())
        .then(data => {
            if (Array.isArray(data)) {
                setTarjetas(data);
            }
        })
        .catch(console.error);
    };

    const handleAgregarTarjeta = (e) => {
        e.preventDefault();
        setErrorTarjeta("");

        if (!nuevaTarjeta.numero_tarjeta || !nuevaTarjeta.nombre_titular || !nuevaTarjeta.fecha_expiracion) {
            setErrorTarjeta("Todos los campos son obligatorios.");
            return;
        }

        fetch("http://localhost:3001/api/tarjetas", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify(nuevaTarjeta)
        })
        .then(async res => {
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Error al agregar la tarjeta");
            }
            return res.json();
        })
        .then(() => {
            cargarTarjetas();
            setMostrarAgregarTarjeta(false);
            setNuevaTarjeta({
                numero_tarjeta: "",
                tipo_tarjeta: "credito",
                nombre_titular: "",
                fecha_expiracion: ""
            });
            Swal.fire({
                title: '¡Registrada!',
                text: 'Tarjeta registrada con éxito.',
                icon: 'success',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });
        })
        .catch(err => {
            setErrorTarjeta(err.message);
        });
    };

    const handleEliminarTarjeta = (id) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: '¿Deseas eliminar esta tarjeta de pago?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--color-primario, #3085d6)',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                fetch(`http://localhost:3001/api/tarjetas?id=${id}`, {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    }
                })
                .then(async res => {
                    if (!res.ok) {
                        const text = await res.text();
                        throw new Error(text || "Error al eliminar la tarjeta");
                    }
                    return res.json();
                })
                .then(() => {
                    cargarTarjetas();
                    Swal.fire({
                        title: '¡Eliminada!',
                        text: 'Tarjeta eliminada con éxito.',
                        icon: 'success',
                        confirmButtonColor: 'var(--color-primario, #3085d6)'
                    });
                })
                .catch(err => {
                    Swal.fire({
                        title: 'Error',
                        text: err.message,
                        icon: 'error',
                        confirmButtonColor: 'var(--color-primario, #3085d6)'
                    });
                });
            }
        });
    };
    
    // para controlar la visualización de los modales
    const [mostrarCambiarContrasena, setMostrarCambiarContrasena] = useState(false);
    const [mostrarCambiarFoto, setMostrarCambiarFoto] = useState(false);

    // para el modal de contra
    const [passwords, setPasswords] = useState({ actual: '', nueva: '', confirmar: '' });
    const [erroresPass, setErroresPass] = useState({});

    const [fotoModalTemp, setFotoModalTemp] = useState(null);

    const [datosEdicion, setDatosEdicion] = useState({ ...usuario });
    const [touched, setTouched] = useState({});
    
    // previsualización de la foto 
    const [fotoPrevisualizacion, setFotoPrevisualizacion] = useState(usuario.fotoPerfil);

    const handleCambio = (e) => {
        const { name, value } = e.target;
        setDatosEdicion({
            ...datosEdicion,
            [name]: value
        });
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched({ ...touched, [name]: true });
    };

    const validar = (campo, valor) => {
        if (campo === 'email' || campo === 'correo') {
            return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
        }
        if (campo === 'telefono') {
            return valor && valor.length < 7;
        }
        if (campo === 'nombre') {
            return !valor || valor.trim().length < 3;
        }
        return false;
    };

    const cerrarSesion = () => {
        navigate("/");
    };

    const handleGuardarDatos = () => {
        // vali antes de guardar los datos de edición
        const nuevosTouched = { nombre: true, correo: true, telefono: true };
        setTouched(nuevosTouched);

        const tieneErrores = 
            validar('nombre', datosEdicion.nombre) || 
            validar('correo', datosEdicion.correo) || 
            validar('telefono', datosEdicion.telefono);

        if (tieneErrores) {
            console.log("Corrige los errores antes de guardar.");
            return; 
        }

        const token = localStorage.getItem("token");
        fetch("http://localhost:3001/api/usuarios/me", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(datosEdicion)
        })
        .then(async (res) => {
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Error al actualizar perfil");
            }
            return res.json();
        })
        .then(() => {
            setUsuario(datosEdicion);
            setModoEdicion(false);
            Swal.fire({
                title: '¡Actualizado!',
                text: 'Perfil actualizado exitosamente.',
                icon: 'success',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });
        })
        .catch(err => {
            console.error("Error:", err.message);
            Swal.fire({
                title: 'Error',
                text: 'Hubo un error al actualizar el perfil: ' + err.message,
                icon: 'error',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });
        });
    };

    const handleCancelarDatos = () => {
        setDatosEdicion({ ...usuario });
        setModoEdicion(false);
    };

    // modal foto

    const handleFileChangeModal = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) {
            setFotoModalTemp(null);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setFotoModalTemp({ file: file, result: reader.result });
        };
        reader.readAsDataURL(file);
    };

    const guardarNuevaFotoDesdeModal = async () => {
        if (!fotoModalTemp) return;

        try {
            const formData = new FormData();
            formData.append("file", fotoModalTemp.file);

            const res = await fetch("http://localhost:3001/api/upload", {
                method: "POST",
                body: formData
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Error al subir la imagen.");
            }

            const data = await res.json();
            const urlSubida = data.url;

            setFotoPrevisualizacion(urlSubida);
            setDatosEdicion(prev => ({ ...prev, fotoPerfil: urlSubida }));
            setUsuario(prev => ({ ...prev, fotoPerfil: urlSubida }));

            // Guardar inmediatamente en el backend
            const token = localStorage.getItem("token");
            const updateRes = await fetch("http://localhost:3001/api/usuarios/me", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    nombre: datosEdicion.nombre,
                    telefono: datosEdicion.telefono,
                    organizacion: datosEdicion.organizacion,
                    cargo: datosEdicion.cargo,
                    pais: datosEdicion.pais,
                    fotoPerfil: urlSubida
                })
            });

            if (!updateRes.ok) {
                const text = await updateRes.text();
                throw new Error(text || "Error al actualizar perfil");
            }

            Swal.fire({
                title: '¡Actualizada!',
                text: 'Fotografía de perfil actualizada con éxito.',
                icon: 'success',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });

            setMostrarCambiarFoto(false);
            setFotoModalTemp(null);
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: err.message,
                icon: 'error',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });
        }
    };

    const cancelarNuevaFotoDesdeModal = () => {
        setMostrarCambiarFoto(false);
        setFotoModalTemp(null);
    };

    // modal contra

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswords({ ...passwords, [name]: value });
        // limpiar
        if (erroresPass[name]) {
            setErroresPass({ ...erroresPass, [name]: false });
        }
    };

    const guardarNuevaContrasena = () => {
        const nuevosErrores = {};
        if (!passwords.actual) nuevosErrores.actual = true;
        if (passwords.nueva.length < 8) nuevosErrores.nueva = true;
        if (passwords.confirmar !== passwords.nueva || !passwords.confirmar) nuevosErrores.confirmar = true;

        if (Object.keys(nuevosErrores).length > 0) {
            setErroresPass(nuevosErrores);
            return; // Ddetectar error
        }

        const token = localStorage.getItem("token");
        fetch("http://localhost:3001/api/usuarios/me/password", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                actual: passwords.actual,
                nueva: passwords.nueva,
                confirmar: passwords.confirmar
            })
        })
        .then(async (res) => {
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Error al actualizar contraseña");
            }
            return res.json();
        })
        .then(() => {
            Swal.fire({
                title: '¡Contraseña Actualizada!',
                text: 'Contraseña actualizada con éxito.',
                icon: 'success',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });
            setMostrarCambiarContrasena(false);
            setPasswords({ actual: '', nueva: '', confirmar: '' }); // limpiar
        })
        .catch(err => {
            console.error("Error:", err.message);
            Swal.fire({
                title: 'Error',
                text: 'Hubo un error al actualizar la contraseña: ' + err.message,
                icon: 'error',
                confirmButtonColor: 'var(--color-primario, #3085d6)'
            });
        });
    };

    const cancelarNuevaContrasena = () => {
        setMostrarCambiarContrasena(false);
        setErroresPass({});
        setPasswords({ actual: '', nueva: '', confirmar: '' });
    }

    return (
        <UsuarioLayout titulo="Mi Perfil">
            {cargando ? (
                <div style={{ textAlign: "center", padding: "50px" }}>Cargando perfil...</div>
            ) : (
            <>
            <div className="mi-perfil-contenedor">

                {/* foto de perfil y datos principales */}
                <div className="perfil-tarjeta-principal">
                    <div className="perfil-foto-seccion">
                        <img 
                            src={fotoPrevisualizacion || usuario.fotoPerfil} 
                            alt={usuario.nombre}
                            className="perfil-foto"
                        />
                        <div className="perfil-estado">
                            <span className="estado-indicador"></span>
                            Activo
                        </div>
                    </div>

                    <div className="perfil-info-principal">
                        <h1 className="perfil-nombre">{usuario.nombre}</h1>
                        <p className="perfil-ocupacion">{usuario.cargo}</p>

                        <div className="perfil-datos-principales">
                            <div className="dato-principal">
                                <span className="etiqueta">Email</span>
                                <p className="valor">{usuario.correo}</p>
                            </div>
                            <div className="dato-principal">
                                <span className="etiqueta">Teléfono</span>
                                <p className="valor">{usuario.telefono}</p>
                            </div>
                            <div className="dato-principal">
                                <span className="etiqueta">Ubicación</span>
                                <p className="valor">{usuario.pais}</p>
                            </div>
                        </div>

                        {!modoEdicion && (
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button 
                                    className="btn btn-perfil-editar"
                                    onClick={() => setModoEdicion(true)}
                                >
                                    Editar Perfil
                                </button>
                                <button
                                    className="btn btn-perfil-editar"
                                    onClick={() => setMostrarCambiarFoto(true)}
                                >
                                    Cambiar Foto
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* edición */}
                {modoEdicion && (
                    <div className="perfil-seccion-edicion">
                        <h3>Editar Información Personal</h3>

                        <div className="perfil-formulario">
                            <div className="form-grupo">
                                <label htmlFor="nombre">Nombre Completo</label>
                                <input
                                    type="text"
                                    id="nombre"
                                    name="nombre"
                                    value={datosEdicion.nombre}
                                    onChange={handleCambio}
                                    onBlur={handleBlur}
                                    className={`form-control ${touched.nombre && validar('nombre', datosEdicion.nombre) ? 'is-invalid' : ''}`}
                                />
                                {touched.nombre && validar('nombre', datosEdicion.nombre) && (
                                    <small className="invalid-feedback">Ingresa un nombre válido (mínimo 3 caracteres).</small>
                                )}
                            </div>

                            <div className="form-grupo">
                                <label htmlFor="correo">Email</label>
                                <input
                                    type="email"
                                    id="correo"
                                    name="correo"
                                    value={datosEdicion.correo}
                                    onChange={handleCambio}
                                    onBlur={handleBlur}
                                    className={`form-control ${touched.correo && validar('correo', datosEdicion.correo) ? 'is-invalid' : ''}`}
                                />
                                {touched.correo && validar('correo', datosEdicion.correo) && (
                                    <small className="invalid-feedback">Email inválido.</small>
                                )}
                            </div>

                            <div className="form-grupo">
                                <label htmlFor="telefono">Teléfono</label>
                                <input
                                    type="tel"
                                    id="telefono"
                                    name="telefono"
                                    value={datosEdicion.telefono}
                                    onChange={handleCambio}
                                    onBlur={handleBlur}
                                    className={`form-control ${touched.telefono && validar('telefono', datosEdicion.telefono) ? 'is-invalid' : ''}`}
                                />
                                {touched.telefono && validar('telefono', datosEdicion.telefono) && (
                                    <small className="invalid-feedback">Teléfono demasiado corto.</small>
                                )}
                            </div>

                            <div className="form-grupo">
                                <label htmlFor="cargo">Cargo</label>
                                <input
                                    type="text"
                                    id="cargo"
                                    name="cargo"
                                    value={datosEdicion.cargo}
                                    onChange={handleCambio}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-grupo">
                                <label htmlFor="pais">País</label>
                                <input
                                    type="text"
                                    id="pais"
                                    name="pais"
                                    value={datosEdicion.pais}
                                    onChange={handleCambio}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-acciones">
                                <button
                                    className="btn btn-perfil-guardar"
                                    onClick={handleGuardarDatos}
                                >
                                    Guardar Cambios
                                </button>
                                <button
                                    className="btn btn-perfil-cancelar"
                                    onClick={handleCancelarDatos}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="perfil-seccion-adicional">
                    <h3>Información de la Cuenta</h3>
                    <div className="perfil-grid-info">
                        <div className="info-card">
                            <span className="info-etiqueta">Organización</span>
                            <p className="info-valor">{usuario.organizacion}</p>
                        </div>
                        <div className="info-card">
                            <span className="info-etiqueta">Cargo o Puesto</span>
                            <p className="info-valor">{usuario.cargo}</p>
                        </div>
                        <div className="info-card">
                            <span className="info-etiqueta">Miembro desde</span>
                            <p className="info-valor">
                                {new Date(usuario.fechaRegistro).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tarjetas de Pago */}
                <div className="perfil-seccion-adicional" style={{ marginTop: "24px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                        <h3 style={{ margin: 0 }}>Tarjetas de Pago</h3>
                        <button 
                            className="btn btn-perfil-editar" 
                            style={{ padding: "6px 12px", fontSize: "0.9rem" }}
                            onClick={() => setMostrarAgregarTarjeta(true)}
                        >
                            + Agregar Tarjeta
                        </button>
                    </div>

                    {tarjetas.length === 0 ? (
                        <p style={{ color: "var(--color-secundario)", fontStyle: "italic" }}>No tienes tarjetas registradas.</p>
                    ) : (
                        <div className="perfil-grid-info" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
                            {tarjetas.map(t => (
                                <div key={t.id_tarjeta} className="info-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px" }}>
                                    <div>
                                        <span className="info-etiqueta" style={{ textTransform: "capitalize" }}>
                                            Tarjeta de {t.tipo_tarjeta}
                                        </span>
                                        <p className="info-valor" style={{ margin: "5px 0 0 0", fontSize: "1.1rem" }}>
                                            **** **** **** {t.ultimos_4_digitos}
                                        </p>
                                        <small style={{ color: "var(--color-secundario)", display: "block", marginTop: "4px" }}>
                                            Expira: {t.fecha_expiracion} | {t.nombre_titular}
                                        </small>
                                    </div>
                                    <button 
                                        type="button" 
                                        className="btn btn-detalle-secundario"
                                        style={{ color: "#dc3545", borderColor: "#dc3545", padding: "6px 10px", fontSize: "0.85rem" }}
                                        onClick={() => handleEliminarTarjeta(t.id_tarjeta)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* acciones */}
                <div className="perfil-seccion-acciones">
                    <h3>Acciones de Cuenta</h3>
                    <div className="acciones-grid">
                        <button
                            className="btn btn-accion"
                            onClick={() => setMostrarCambiarContrasena(true)}
                        >
                            Cambiar Contraseña
                        </button>

                        <button
                            className="btn btn-accion"
                            onClick={cerrarSesion}
                        >
                            Cerrar Sesión
                        </button>
                    </div>
                </div>
            </div>

            {/* modal foto*/}
            {mostrarCambiarFoto && (
                <div className="modal-flotante-fondo">
                    <div className="modal-flotante-card shadow">
                        <h4>Cambiar Fotografía de Perfil</h4>
                        <p className="text-muted">
                            Selecciona una nueva fotografía para tu perfil.
                            Formatos permitidos: JPG, PNG y JPEG.
                            Tamaño recomendado: 500x500 píxeles.
                        </p>

                        <div className="mb-3">
                            <label className="form-label">Seleccionar Imagen</label>
                            <input
                                type="file"
                                className="form-control"
                                accept=".jpg,.jpeg,.png"
                                onChange={handleFileChangeModal}
                            />
                            {fotoModalTemp && (
                                <div className="mt-3 text-center">
                                    <img 
                                        src={fotoModalTemp.result} 
                                        alt="Previsualización" 
                                        style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '8px' }} 
                                    />
                                    <small className="text-muted d-block mt-1">{fotoModalTemp.file.name}</small>
                                </div>
                            )}
                        </div>

                        <div className="modal-flotante-acciones">
                            <button
                                type="button"
                                className="btn btn-detalle-secundario"
                                onClick={cancelarNuevaFotoDesdeModal}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="btn btn-detalle-primario"
                                onClick={guardarNuevaFotoDesdeModal}
                                disabled={!fotoModalTemp}
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* modal contra */}
            {mostrarCambiarContrasena && (
                <div className="modal-flotante-fondo">
                    <div className="modal-flotante-card shadow">
                        <h4>Cambiar Contraseña</h4>
                        <p className="text-muted">
                            Ingresa tu contraseña actual y una nueva contraseña segura.
                            La nueva contraseña debe contener al menos 8 caracteres.
                        </p>

                        <div className="mb-3">
                            <label className="form-label">Contraseña Actual</label>
                            <input
                                type="password"
                                name="actual"
                                value={passwords.actual}
                                onChange={handlePasswordChange}
                                className={`form-control ${erroresPass.actual ? 'is-invalid' : ''}`}
                                placeholder="Ingresa tu contraseña actual"
                            />
                            {erroresPass.actual && (
                                <div className="invalid-feedback">Debes ingresar tu contraseña actual.</div>
                            )}
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Nueva Contraseña</label>
                            <input
                                type="password"
                                name="nueva"
                                value={passwords.nueva}
                                onChange={handlePasswordChange}
                                className={`form-control ${erroresPass.nueva ? 'is-invalid' : ''}`}
                                placeholder="Mínimo 8 caracteres"
                            />
                            {erroresPass.nueva && (
                                <div className="invalid-feedback">La contraseña debe contener al menos 8 caracteres.</div>
                            )}
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Confirmar Contraseña</label>
                            <input
                                type="password"
                                name="confirmar"
                                value={passwords.confirmar}
                                onChange={handlePasswordChange}
                                className={`form-control ${erroresPass.confirmar ? 'is-invalid' : ''}`}
                                placeholder="Confirma tu contraseña"
                            />
                            {erroresPass.confirmar && (
                                <div className="invalid-feedback">Las contraseñas no coinciden o el campo está vacío.</div>
                            )}
                        </div>

                        <div className="modal-flotante-acciones">
                            <button 
                                type="button" 
                                className="btn btn-detalle-secundario" 
                                onClick={cancelarNuevaContrasena}
                            >
                                Cancelar
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-detalle-primario"
                                onClick={guardarNuevaContrasena}
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Agregar Tarjeta */}
            {mostrarAgregarTarjeta && (
                <div className="modal-flotante-fondo">
                    <div className="modal-flotante-card shadow">
                        <h4>Registrar Nueva Tarjeta</h4>
                        <p className="text-muted">
                            Ingresa los datos de tu tarjeta de crédito o débito de forma segura.
                        </p>

                        {errorTarjeta && (
                            <div style={{ backgroundColor: "#f8d7da", color: "#721c24", padding: "10px", borderRadius: "4px", marginBottom: "15px", fontSize: "0.9rem" }}>
                                {errorTarjeta}
                            </div>
                        )}

                        <form onSubmit={handleAgregarTarjeta}>
                            <div className="mb-3">
                                <label className="form-label">Número de Tarjeta</label>
                                <input
                                    type="text"
                                    maxLength="19"
                                    placeholder="1234 5678 1234 5678"
                                    className="form-control"
                                    value={nuevaTarjeta.numero_tarjeta}
                                    onChange={e => setNuevaTarjeta({ ...nuevaTarjeta, numero_tarjeta: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Tipo de Tarjeta</label>
                                <select
                                    className="form-control"
                                    value={nuevaTarjeta.tipo_tarjeta}
                                    onChange={e => setNuevaTarjeta({ ...nuevaTarjeta, tipo_tarjeta: e.target.value })}
                                >
                                    <option value="credito">Crédito</option>
                                    <option value="debito">Débito</option>
                                </select>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Nombre del Titular (como aparece en la tarjeta)</label>
                                <input
                                    type="text"
                                    placeholder="Nombre Apellido"
                                    className="form-control"
                                    value={nuevaTarjeta.nombre_titular}
                                    onChange={e => setNuevaTarjeta({ ...nuevaTarjeta, nombre_titular: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Fecha de Expiración</label>
                                <input
                                    type="text"
                                    placeholder="MM/YYYY"
                                    maxLength="7"
                                    className="form-control"
                                    value={nuevaTarjeta.fecha_expiracion}
                                    onChange={e => setNuevaTarjeta({ ...nuevaTarjeta, fecha_expiracion: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="modal-flotante-acciones">
                                <button
                                    type="button"
                                    className="btn btn-detalle-secundario"
                                    onClick={() => {
                                        setMostrarAgregarTarjeta(false);
                                        setErrorTarjeta("");
                                    }}
                                >
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-detalle-primario">
                                    Registrar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            </>
            )}
        </UsuarioLayout>
    );
}

export default MiPerfil;