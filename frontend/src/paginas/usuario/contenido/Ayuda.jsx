import UsuarioLayout from "../../../componentes/UsuarioLayout";
import "../../../estilos/Ayuda.css";

import iconoAyuda from "../../../assets/iconos/ayudaG.png";
import iconoCorreo from "../../../assets/iconos/correo.png";

function AyudaSoporte() {
    const correoSoporte = "eventcoreg3@gmail.com";

    const abrirCorreo = () => {
        // abrir gmail
        const urlGmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${correoSoporte}`;
        
        // para abrir en una nueva pestaña del navegador
        window.open(urlGmail, '_blank');
    };

    return (
        <UsuarioLayout titulo="Centro de Ayuda">
            
            <div className="ayuda-contenedor-principal">
                
                <div className="ayuda-tarjeta">
                    
                    <img 
                        src={iconoAyuda} 
                        alt="Centro de Ayuda" 
                        className="ayuda-icono-principal"
                    />
                    
                    <h2 className="ayuda-titulo">
                        ¡Estamos aquí para ayudarte!
                    </h2>
                    
                    <p className="ayuda-texto">
                        Si tienes algún problema, dudas sobre tu cuenta o simplemente necesitas orientación, escríbenos. Nuestro equipo técnico lo revisará lo antes posible.
                    </p>
                    
              
                    <div className="ayuda-caja-contacto" onClick={abrirCorreo}>
                        <img 
                            src={iconoCorreo} 
                            alt="Correo" 
                            className="ayuda-icono-correo"
                        />
                        <span className="ayuda-etiqueta-correo">
                            Escríbenos directamente a:
                        </span>
                        <span className="ayuda-enlace-correo">
                            {correoSoporte}
                        </span>
                    </div>

                </div>

            </div>

        </UsuarioLayout>
    );
}

export default AyudaSoporte;