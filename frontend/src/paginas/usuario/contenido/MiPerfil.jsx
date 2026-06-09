import { useState } from "react";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import "../../../estilos/MiPerfil.css";
import { useNavigate } from "react-router-dom";

function MiPerfil() {
    const [usuario, setUsuario] = useState({
        id: 1,
        nombre: "María Fernanda Morales",
        correo: "mafer@ejemplo.com",
        telefono: "22224444",
        organizacion: "Universidad de San Carlos de Guatemala",
        cargo: "Estudiante",
        pais: "Guatemala",
        fotoPerfil: "https://cdn-icons-png.magnific.com/256/702/702003.png?semt=ais_white_label",
        fechaRegistro: "2026-01-15"
    });

    const navigate = useNavigate();
    const [modoEdicion, setModoEdicion] = useState(false);
    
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

        setUsuario(datosEdicion);
        setModoEdicion(false);
        console.log("Datos a enviar al backend:", datosEdicion);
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

    const guardarNuevaFotoDesdeModal = () => {
        if (!fotoModalTemp) return;

        setFotoPrevisualizacion(fotoModalTemp.result);
        setDatosEdicion({ ...datosEdicion, fotoPerfil: fotoModalTemp.result });
        
        console.log("Nueva foto de perfil guardada");
        setMostrarCambiarFoto(false);
        setFotoModalTemp(null);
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

        console.log("Contraseña actualizada con éxito");
        setMostrarCambiarContrasena(false);
        setPasswords({ actual: '', nueva: '', confirmar: '' }); // limpiar
    };

    const cancelarNuevaContrasena = () => {
        setMostrarCambiarContrasena(false);
        setErroresPass({});
        setPasswords({ actual: '', nueva: '', confirmar: '' });
    }

    return (
        <UsuarioLayout titulo="Mi Perfil">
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

        </UsuarioLayout>
    );
}

export default MiPerfil;