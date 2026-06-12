import React, { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3001';

const money = (value) => `Q. ${Number(value || 0).toFixed(2)}`;

const date = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString();
};

const PagosReportes = () => {
  const [reporteActivo, setReporteActivo] = useState('ingresos');
  const [ingresos, setIngresos] = useState([]);
  const [eventosRealizados, setEventosRealizados] = useState([]);
  const [cancelaciones, setCancelaciones] = useState([]);
  const [ocupacion, setOcupacion] = useState([]);
  const [logs, setLogs] = useState([]);
  const [graficoMensual, setGraficoMensual] = useState({
    labels: [],
    ingresos: [],
    reembolsos: [],
    neto: [],
  });
  const [cargando, setCargando] = useState(false);

  const token = localStorage.getItem('token');

  const resumen = useMemo(() => {
    const ingresosTotales = ingresos.reduce((total, row) => total + row.montoTotal, 0);
    const reembolsosTotales = ingresos.reduce((total, row) => total + row.montoReembolsado, 0);
    const transacciones = ingresos.reduce((total, row) => total + row.transacciones, 0);

    return {
      neto: ingresosTotales - reembolsosTotales,
      reembolsos: reembolsosTotales,
      transacciones,
    };
  }, [ingresos]);

  useEffect(() => {
    if (reporteActivo === 'ingresos') {
      cargarIngresos();
    } else if (reporteActivo === 'eventos') {
      cargarEventosRealizados();
    } else if (reporteActivo === 'cancelaciones') {
      cargarCancelaciones();
    } else if (reporteActivo === 'ocupacion') {
      cargarOcupacion();
    } else if (reporteActivo === 'logs') {
      cargarLogs();
    } else if (reporteActivo === 'grafico') {
      cargarGraficoMensual();
    }
  }, [reporteActivo]);

  const pedirDatos = async (endpoint) => {
    const respuesta = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!respuesta.ok) {
      const error = await respuesta.text();
      throw new Error(error || 'No se pudo conectar con el backend');
    }

    return respuesta.json();
  };

  const cargarIngresos = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/ingresos');
      const formateados = (data || []).map((item, index) => ({
        id: `${item.tipo_entrada || 'tipo'}-${item.metodo_pago || 'metodo'}-${index}`,
        tipoEntrada: item.tipo_entrada || '-',
        metodo: item.metodo_pago || '-',
        transacciones: Number(item.cantidad_transacciones || 0),
        montoTotal: Number(item.monto_total || 0),
        montoReembolsado: Number(item.monto_reembolsado || 0),
        neto: Number(item.monto_total || 0) - Number(item.monto_reembolsado || 0),
      }));

      setIngresos(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar ingresos',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarEventosRealizados = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/eventos-historial');
      const formateados = (data || []).map((item) => ({
        id: item.id_evento,
        nombre: item.nombre || '-',
        fechaInicio: date(item.fecha_inicio),
        fechaFin: date(item.fecha_fin),
        estado: item.estado_final || '-',
        asistentes: Number(item.numero_asistentes || 0),
        ingresos: Number(item.ingresos_totales || 0),
        reembolsos: Number(item.reembolsos_totales || 0),
      }));

      setEventosRealizados(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar eventos',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarCancelaciones = async () => {
    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/api/reembolsos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'No se pudo cargar cancelaciones');
      }

      const data = await res.json();
      const formateados = (data || []).map((r) => ({
        id: r.id_solicitud,
        usuario: r.usuario_nombre || r.usuario || `Ins. #${r.id_inscripcion}`,
        evento: r.evento_nombre || '-',
        fechaSol: date(r.fecha_solicitud),
        monto: money(r.monto_reembolso),
        estado: r.estado === 'pendiente' ? 'En Revision' : (r.estado === 'aprobado' || r.estado === 'aprobada' || r.estado === 'procesada' ? 'Aprobado' : r.estado),
      }));

      setCancelaciones(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar cancelaciones',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarOcupacion = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/ocupacion?top=10');
      const formateados = (data || []).map((item) => ({
        id: item.id_sesion,
        titulo: item.titulo || '-',
        capacidad: Number(item.cupo_maximo || 0),
        inscritos: Number(item.asistentes || 0),
        porcentaje: Number(item.porcentaje || 0),
      }));

      setOcupacion(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar ocupacion',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarLogs = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/audit-log');
      const formateados = (data || []).map((item) => {
        let usuario = '-';
        if (item.actor_email && typeof item.actor_email === 'object' && item.actor_email.Valid) {
          usuario = item.actor_email.String;
        } else if (typeof item.actor_email === 'string' && item.actor_email.trim() !== '') {
          usuario = item.actor_email;
        } else if (item.id_usuario && typeof item.id_usuario === 'object' && item.id_usuario.Valid) {
          usuario = `Usuario #${item.id_usuario.Int32}`;
        } else if (typeof item.id_usuario === 'number') {
          usuario = `Usuario #${item.id_usuario}`;
        }

        let ip = '-';
        if (item.ip && typeof item.ip === 'object' && item.ip.Valid) {
          ip = item.ip.String;
        } else if (typeof item.ip === 'string') {
          ip = item.ip;
        }

        return {
          id: item.id_log,
          fecha: date(item.fecha),
          usuario,
          accion: item.accion || '-',
          modulo: item.entidad_afectada || '-',
          descripcion: item.descripcion || '-',
          ip,
        };
      });

      setLogs(formateados);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar logs',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const crearFilasTabla = (filas, columnas) => {
    if (!filas.length) {
      return `<tr><td colspan="${columnas.length}">Sin datos</td></tr>`;
    }

    return filas.map((fila) => (
      `<tr>${columnas.map((columna) => `<td>${fila[columna.key] ?? '-'}</td>`).join('')}</tr>`
    )).join('');
  };

  const exportarPDF = async () => {
    setCargando(true);
    try {
      const [
        ingresosData,
        eventosData,
        cancelacionesData,
        ocupacionData,
        logsData,
        graficoData,
      ] = await Promise.all([
        pedirDatos('/api/reportes/ingresos'),
        pedirDatos('/api/reportes/eventos-historial'),
        pedirDatos('/api/reembolsos'),
        pedirDatos('/api/reportes/ocupacion?top=10'),
        pedirDatos('/api/reportes/audit-log'),
        pedirDatos('/api/reportes/dashboard/ingresos-mensual?ultimo_n_meses=6'),
      ]);

      const ingresosPDF = (ingresosData || []).map((item) => ({
        tipoEntrada: item.tipo_entrada || '-',
        metodo: item.metodo_pago || '-',
        transacciones: Number(item.cantidad_transacciones || 0),
        montoTotal: money(item.monto_total),
        reembolsado: money(item.monto_reembolsado),
        neto: money(Number(item.monto_total || 0) - Number(item.monto_reembolsado || 0)),
      }));

      const eventosPDF = (eventosData || []).map((item) => ({
        evento: item.nombre || '-',
        inicio: date(item.fecha_inicio),
        fin: date(item.fecha_fin),
        estado: item.estado_final || '-',
        asistentes: Number(item.numero_asistentes || 0),
        ingresos: money(item.ingresos_totales),
        reembolsos: money(item.reembolsos_totales),
      }));

      const cancelacionesPDF = (cancelacionesData || []).map((item) => ({
        usuario: item.usuario_nombre || item.usuario || `Ins. #${item.id_inscripcion}`,
        evento: item.evento_nombre || '-',
        fecha: date(item.fecha_solicitud),
        monto: money(item.monto_reembolso),
        estado: item.estado || '-',
      }));

      const ocupacionPDF = (ocupacionData || []).map((item) => ({
        sesion: item.titulo || '-',
        capacidad: Number(item.cupo_maximo || 0),
        inscritos: Number(item.asistentes || 0),
        porcentaje: `${Number(item.porcentaje || 0).toFixed(2)}%`,
      }));

      const logsPDF = (logsData || []).map((item) => {
        let usuario = '-';
        if (item.actor_email && typeof item.actor_email === 'object' && item.actor_email.Valid) {
          usuario = item.actor_email.String;
        } else if (typeof item.actor_email === 'string' && item.actor_email.trim() !== '') {
          usuario = item.actor_email;
        } else if (item.id_usuario && typeof item.id_usuario === 'object' && item.id_usuario.Valid) {
          usuario = `Usuario #${item.id_usuario.Int32}`;
        } else if (typeof item.id_usuario === 'number') {
          usuario = `Usuario #${item.id_usuario}`;
        }

        let ip = '-';
        if (item.ip && typeof item.ip === 'object' && item.ip.Valid) {
          ip = item.ip.String;
        } else if (typeof item.ip === 'string') {
          ip = item.ip;
        }

        return {
          fecha: date(item.fecha),
          usuario,
          accion: item.accion || '-',
          modulo: item.entidad_afectada || '-',
          detalle: item.descripcion || '-',
          ip,
        };
      });

      const graficoPDF = (graficoData.labels || []).map((label, index) => ({
        mes: label,
        ingresosValor: Number(graficoData.ingresos?.[index] || 0),
        reembolsosValor: Number(graficoData.reembolsos?.[index] || 0),
        netoValor: Number(graficoData.neto?.[index] || 0),
        ingresos: money(graficoData.ingresos?.[index]),
        reembolsos: money(graficoData.reembolsos?.[index]),
        neto: money(graficoData.neto?.[index]),
      }));
      const resumenPDF = ingresosPDF.reduce((acc, item) => ({
        neto: acc.neto + Number(String(item.neto).replace('Q. ', '') || 0),
        reembolsos: acc.reembolsos + Number(String(item.reembolsado).replace('Q. ', '') || 0),
        transacciones: acc.transacciones + Number(item.transacciones || 0),
      }), { neto: 0, reembolsos: 0, transacciones: 0 });
      const maxGraficoPDF = Math.max(
        1,
        ...graficoPDF.map((item) => item.ingresosValor),
        ...graficoPDF.map((item) => item.reembolsosValor),
        ...graficoPDF.map((item) => item.netoValor),
      );
      const anchoGrafico = Math.max(720, graficoPDF.length * 130);
      const altoGrafico = 300;
      const baseGrafico = 240;
      const altoMaximoBarras = 170;
      const graficaHTML = graficoPDF.length === 0
        ? '<p>Sin datos para graficar</p>'
        : `
          <svg class="chart-svg" viewBox="0 0 ${anchoGrafico} ${altoGrafico}" xmlns="http://www.w3.org/2000/svg">
            <line x1="50" y1="${baseGrafico}" x2="${anchoGrafico - 20}" y2="${baseGrafico}" stroke="#d7e2e8" stroke-width="2" />
            <line x1="50" y1="35" x2="50" y2="${baseGrafico}" stroke="#d7e2e8" stroke-width="2" />
            ${graficoPDF.map((item, index) => {
              const groupX = 80 + (index * 125);
              const barras = [
                { value: item.ingresosValor, label: item.ingresos, color: '#5f8595', x: groupX },
                { value: item.reembolsosValor, label: item.reembolsos, color: '#e36a6a', x: groupX + 32 },
                { value: item.netoValor, label: item.neto, color: '#2e7d32', x: groupX + 64 },
              ];

              return `
                ${barras.map((barra) => {
                  const altura = Math.max((barra.value / maxGraficoPDF) * altoMaximoBarras, barra.value > 0 ? 8 : 0);
                  const y = baseGrafico - altura;

                  return `
                    <rect x="${barra.x}" y="${y}" width="24" height="${altura}" rx="3" fill="${barra.color}" stroke="${barra.color}" />
                    ${barra.value > 0 ? `<text x="${barra.x + 12}" y="${y - 6}" text-anchor="middle" font-size="9" fill="#1f2933">${barra.label}</text>` : ''}
                  `;
                }).join('')}
                <text x="${groupX + 44}" y="${baseGrafico + 24}" text-anchor="middle" font-size="13" font-weight="700" fill="#1f2933">${item.mes}</text>
              `;
            }).join('')}
          </svg>
        `;

      const html = `
        <!doctype html>
        <html>
          <head>
            <title>Reportes EventCore</title>
            <style>
              body { font-family: Arial, sans-serif; color: #1f2933; margin: 28px; }
              h1 { color: #5f8595; margin-bottom: 4px; }
              h2 { color: #5f8595; border-bottom: 2px solid #d7e2e8; padding-bottom: 6px; margin-top: 28px; }
              p { color: #667085; margin-top: 0; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
              th { background: #d7e2e8; text-align: left; padding: 8px; }
              td { border-bottom: 1px solid #e5e7eb; padding: 8px; }
              .summary { display: flex; gap: 12px; margin: 18px 0; }
              .card { border: 1px solid #d7e2e8; padding: 12px; flex: 1; }
              .card strong { display: block; color: #5f8595; font-size: 18px; margin-top: 6px; }
              .chart { width: 100%; overflow-x: auto; border-bottom: 2px solid #d7e2e8; padding: 8px 0 12px; }
              .chart-svg { width: 100%; max-height: 320px; display: block; }
              .income { background: #5f8595; }
              .refund { background: #e36a6a; }
              .net { background: #2e7d32; }
              .legend { display: flex; gap: 18px; margin-top: 12px; }
              .legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; }
              .legend-box { width: 13px; height: 13px; display: inline-block; }
              * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
              @media print { button { display: none; } body { margin: 18px; } }
            </style>
          </head>
          <body>
            <h1>Reportes EventCore</h1>
            <p>Generado: ${new Date().toLocaleString()}</p>

            <div class="summary">
              <div class="card">Ingresos netos<strong>${money(resumenPDF.neto)}</strong></div>
              <div class="card">Reembolsos<strong>${money(resumenPDF.reembolsos)}</strong></div>
              <div class="card">Transacciones<strong>${resumenPDF.transacciones}</strong></div>
            </div>

            <h2>Detalle de Ingresos</h2>
            <table>
              <thead><tr><th>Tipo Entrada</th><th>Metodo</th><th>Transacciones</th><th>Monto Total</th><th>Reembolsado</th><th>Neto</th></tr></thead>
              <tbody>${crearFilasTabla(ingresosPDF, [
                { key: 'tipoEntrada' }, { key: 'metodo' }, { key: 'transacciones' },
                { key: 'montoTotal' }, { key: 'reembolsado' }, { key: 'neto' },
              ])}</tbody>
            </table>

            <h2>Eventos Realizados</h2>
            <table>
              <thead><tr><th>Evento</th><th>Inicio</th><th>Fin</th><th>Estado</th><th>Asistentes</th><th>Ingresos</th><th>Reembolsos</th></tr></thead>
              <tbody>${crearFilasTabla(eventosPDF, [
                { key: 'evento' }, { key: 'inicio' }, { key: 'fin' }, { key: 'estado' },
                { key: 'asistentes' }, { key: 'ingresos' }, { key: 'reembolsos' },
              ])}</tbody>
            </table>

            <h2>Cancelaciones</h2>
            <table>
              <thead><tr><th>Usuario</th><th>Evento</th><th>Fecha Solicitud</th><th>Monto</th><th>Estado</th></tr></thead>
              <tbody>${crearFilasTabla(cancelacionesPDF, [
                { key: 'usuario' }, { key: 'evento' }, { key: 'fecha' }, { key: 'monto' }, { key: 'estado' },
              ])}</tbody>
            </table>

            <h2>Porcentaje de Ocupacion</h2>
            <table>
              <thead><tr><th>Sesion</th><th>Capacidad</th><th>Inscritos</th><th>Ocupacion</th></tr></thead>
              <tbody>${crearFilasTabla(ocupacionPDF, [
                { key: 'sesion' }, { key: 'capacidad' }, { key: 'inscritos' }, { key: 'porcentaje' },
              ])}</tbody>
            </table>

            <h2>Log del Sistema</h2>
            <table>
              <thead><tr><th>Fecha</th><th>Usuario</th><th>Accion</th><th>Modulo</th><th>Detalle</th><th>IP</th></tr></thead>
              <tbody>${crearFilasTabla(logsPDF, [
                { key: 'fecha' }, { key: 'usuario' }, { key: 'accion' },
                { key: 'modulo' }, { key: 'detalle' }, { key: 'ip' },
              ])}</tbody>
            </table>

            <h2>Reporte Grafico: Ingresos, Reembolsos y Neto</h2>
            <div class="chart">
              ${graficaHTML}
            </div>
            <div class="legend">
              <div class="legend-item"><span class="legend-box income"></span>Ingresos</div>
              <div class="legend-item"><span class="legend-box refund"></span>Reembolsos</div>
              <div class="legend-item"><span class="legend-box net"></span>Neto</div>
            </div>
            <table>
              <thead><tr><th>Mes</th><th>Ingresos</th><th>Reembolsos</th><th>Neto</th></tr></thead>
              <tbody>${crearFilasTabla(graficoPDF, [
                { key: 'mes' }, { key: 'ingresos' }, { key: 'reembolsos' }, { key: 'neto' },
              ])}</tbody>
            </table>
          </body>
        </html>
      `;

      const iframeExistente = document.getElementById('reporte-pdf-frame');
      if (iframeExistente) {
        iframeExistente.remove();
      }

      const iframe = document.createElement('iframe');
      iframe.id = 'reporte-pdf-frame';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const documento = iframe.contentWindow.document;
      documento.open();
      documento.write(html);
      documento.close();

      iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => iframe.remove(), 1000);
      };
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al exportar PDF',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const cargarGraficoMensual = async () => {
    setCargando(true);
    try {
      const data = await pedirDatos('/api/reportes/dashboard/ingresos-mensual?ultimo_n_meses=6');
      setGraficoMensual({
        labels: data.labels || [],
        ingresos: data.ingresos || [],
        reembolsos: data.reembolsos || [],
        neto: data.neto || [],
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar reporte grafico',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    } finally {
      setCargando(false);
    }
  };

  const aprobarReembolso = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/reembolsos?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado: 'aprobada' }),
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'No se pudo aprobar el reembolso');
      }

      Swal.fire({
        icon: 'success',
        title: 'Reembolso aprobado',
        text: 'La solicitud fue actualizada correctamente.',
        confirmButtonColor: 'var(--color-primario)',
      });
      cargarCancelaciones();
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error al aprobar',
        text: error.message,
        confirmButtonColor: 'var(--color-primario)',
      });
    }
  };

  const tabStyle = (isActive) => ({
    padding: '10px 15px',
    cursor: 'pointer',
    backgroundColor: isActive ? 'var(--frosted-blue)' : 'transparent',
    color: isActive ? 'white' : 'var(--frosted-gray)',
    border: isActive ? 'none' : '1px solid var(--frosted-gray)',
    borderRadius: '5px',
    fontWeight: 'bold',
    transition: '0.3s',
  });

  const thStyle = { padding: '12px', borderBottom: '2px solid var(--frosted-gray)' };
  const tdStyle = { padding: '12px' };
  const maxGrafico = Math.max(
    1,
    ...graficoMensual.ingresos,
    ...graficoMensual.reembolsos,
    ...graficoMensual.neto,
  );

  return (
    <AdminLayout titulo="Reportes">
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px', backgroundColor: 'var(--frosted-blue)', color: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ margin: '0 0 10px 0', opacity: 0.9 }}>Ingresos Netos</h4>
          <h2 style={{ margin: 0, fontSize: '28px' }}>{money(resumen.neto)}</h2>
        </div>

        <div style={{ flex: 1, minWidth: '220px', backgroundColor: '#E36A6A', color: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ margin: '0 0 10px 0', opacity: 0.9 }}>Reembolsos</h4>
          <h2 style={{ margin: 0, fontSize: '28px' }}>{money(resumen.reembolsos)}</h2>
        </div>

        <div style={{ flex: 1, minWidth: '220px', backgroundColor: 'var(--frosted-white)', color: 'var(--text-dark)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', border: '1px solid #eee' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--frosted-gray)' }}>Transacciones</h4>
          <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--frosted-blue)' }}>{resumen.transacciones}</h2>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button style={tabStyle(reporteActivo === 'ingresos')} onClick={() => setReporteActivo('ingresos')}>Detalle de Ingresos</button>
          <button style={tabStyle(reporteActivo === 'eventos')} onClick={() => setReporteActivo('eventos')}>Eventos Realizados</button>
          <button style={tabStyle(reporteActivo === 'ocupacion')} onClick={() => setReporteActivo('ocupacion')}>% de Ocupacion</button>
          <button style={tabStyle(reporteActivo === 'cancelaciones')} onClick={() => setReporteActivo('cancelaciones')}>Cancelaciones</button>
          <button style={tabStyle(reporteActivo === 'logs')} onClick={() => setReporteActivo('logs')}>Log del Sistema</button>
          <button style={tabStyle(reporteActivo === 'grafico')} onClick={() => setReporteActivo('grafico')}>Reporte Grafico</button>
          <button onClick={exportarPDF} style={{ backgroundColor: 'var(--text-dark)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '10px' }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Exportar PDF
          </button>
        </div>

        {reporteActivo === 'ingresos' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Tipo Entrada</th>
                <th style={thStyle}>Metodo</th>
                <th style={thStyle}>Transacciones</th>
                <th style={thStyle}>Monto Total</th>
                <th style={thStyle}>Reembolsado</th>
                <th style={thStyle}>Neto</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="6">Cargando reporte...</td></tr>}
              {!cargando && ingresos.length === 0 && <tr><td style={tdStyle} colSpan="6">No hay ingresos para mostrar.</td></tr>}
              {!cargando && ingresos.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.tipoEntrada}</td>
                  <td style={tdStyle}>{row.metodo}</td>
                  <td style={tdStyle}>{row.transacciones}</td>
                  <td style={{ ...tdStyle, color: 'var(--frosted-blue)', fontWeight: 'bold' }}>{money(row.montoTotal)}</td>
                  <td style={{ ...tdStyle, color: '#E36A6A', fontWeight: 'bold' }}>{money(row.montoReembolsado)}</td>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{money(row.neto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'eventos' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Evento</th>
                <th style={thStyle}>Inicio</th>
                <th style={thStyle}>Fin</th>
                <th style={thStyle}>Estado Final</th>
                <th style={thStyle}>Asistentes</th>
                <th style={thStyle}>Ingresos</th>
                <th style={thStyle}>Reembolsos</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="7">Cargando historial...</td></tr>}
              {!cargando && eventosRealizados.length === 0 && <tr><td style={tdStyle} colSpan="7">No hay eventos realizados para mostrar.</td></tr>}
              {!cargando && eventosRealizados.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.nombre}</td>
                  <td style={tdStyle}>{row.fechaInicio}</td>
                  <td style={tdStyle}>{row.fechaFin}</td>
                  <td style={tdStyle}>
                    <span style={{ backgroundColor: '#d1ecf1', color: '#0c5460', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {row.estado}
                    </span>
                  </td>
                  <td style={tdStyle}>{row.asistentes} personas</td>
                  <td style={{ ...tdStyle, color: 'var(--frosted-blue)', fontWeight: 'bold' }}>{money(row.ingresos)}</td>
                  <td style={{ ...tdStyle, color: '#E36A6A', fontWeight: 'bold' }}>{money(row.reembolsos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'cancelaciones' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Usuario</th>
                <th style={thStyle}>Evento</th>
                <th style={thStyle}>Fecha Solicitud</th>
                <th style={thStyle}>Monto a Devolver</th>
                <th style={thStyle}>Estado</th>
                <th style={thStyle}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="6">Cargando cancelaciones...</td></tr>}
              {!cargando && cancelaciones.length === 0 && <tr><td style={tdStyle} colSpan="6">No hay cancelaciones para mostrar.</td></tr>}
              {!cargando && cancelaciones.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.usuario}</td>
                  <td style={tdStyle}>{row.evento}</td>
                  <td style={tdStyle}>{row.fechaSol}</td>
                  <td style={tdStyle}>{row.monto}</td>
                  <td style={tdStyle}>
                    <span style={{ backgroundColor: row.estado === 'Aprobado' ? '#d4edda' : '#fff3cd', color: row.estado === 'Aprobado' ? '#155724' : '#856404', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      {row.estado}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {row.estado === 'En Revision' && (
                      <button onClick={() => aprobarReembolso(row.id)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-blue)', border: 'none', color: 'white', borderRadius: '3px' }}>Aprobar y Enviar PDF</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'ocupacion' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Evento / Sesion</th>
                <th style={thStyle}>Capacidad Total</th>
                <th style={thStyle}>Inscritos</th>
                <th style={thStyle}>% Ocupacion</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="4">Cargando ocupacion...</td></tr>}
              {!cargando && ocupacion.length === 0 && <tr><td style={tdStyle} colSpan="4">No hay datos de ocupacion para mostrar.</td></tr>}
              {!cargando && ocupacion.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.titulo}</td>
                  <td style={tdStyle}>{row.capacidad}</td>
                  <td style={tdStyle}>{row.inscritos}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '120px', height: '10px', backgroundColor: '#eee', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(row.porcentaje, 100)}%`, height: '100%', backgroundColor: 'var(--frosted-blue)' }}></div>
                      </div>
                      <span style={{ fontWeight: 'bold' }}>{row.porcentaje.toFixed(2)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'logs' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                <th style={thStyle}>Fecha y Hora</th>
                <th style={thStyle}>Usuario</th>
                <th style={thStyle}>Accion Realizada</th>
                <th style={thStyle}>Modulo</th>
                <th style={thStyle}>Detalle</th>
                <th style={thStyle}>IP</th>
              </tr>
            </thead>
            <tbody>
              {cargando && <tr><td style={tdStyle} colSpan="6">Cargando logs...</td></tr>}
              {!cargando && logs.length === 0 && <tr><td style={tdStyle} colSpan="6">No hay logs para mostrar.</td></tr>}
              {!cargando && logs.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ ...tdStyle, color: 'var(--frosted-gray)' }}>{row.fecha}</td>
                  <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.usuario}</td>
                  <td style={tdStyle}>{row.accion}</td>
                  <td style={tdStyle}>{row.modulo}</td>
                  <td style={tdStyle}>{row.descripcion}</td>
                  <td style={tdStyle}>{row.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reporteActivo === 'grafico' && (
          <div style={{ padding: '20px', border: '1px solid #eee', borderRadius: '8px' }}>
            <h3 style={{ color: 'var(--frosted-blue)', textAlign: 'center', marginBottom: '30px' }}>Ingresos, Reembolsos y Neto por Mes</h3>

            {cargando && <p style={{ textAlign: 'center', color: 'var(--frosted-gray)' }}>Cargando reporte grafico...</p>}

            {!cargando && graficoMensual.labels.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--frosted-gray)', margin: 0 }}>No hay datos para mostrar.</p>
            )}

            {!cargando && graficoMensual.labels.length > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', minHeight: '280px', gap: '28px', padding: '20px 10px', borderBottom: '2px solid var(--frosted-gray)', overflowX: 'auto' }}>
                  {graficoMensual.labels.map((label, index) => {
                    const ingreso = Number(graficoMensual.ingresos[index] || 0);
                    const reembolso = Number(graficoMensual.reembolsos[index] || 0);
                    const neto = Number(graficoMensual.neto[index] || 0);
                    const ingresoAltura = Math.max((ingreso / maxGrafico) * 220, ingreso > 0 ? 8 : 0);
                    const reembolsoAltura = Math.max((reembolso / maxGrafico) * 220, reembolso > 0 ? 8 : 0);
                    const netoAltura = Math.max((neto / maxGrafico) * 220, neto > 0 ? 8 : 0);

                    return (
                      <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', minWidth: '120px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '235px' }}>
                          <div title={`Ingresos ${money(ingreso)}`} style={{ width: '28px', height: `${ingresoAltura}px`, backgroundColor: 'var(--frosted-blue)', borderRadius: '4px 4px 0 0' }}></div>
                          <div title={`Reembolsos ${money(reembolso)}`} style={{ width: '28px', height: `${reembolsoAltura}px`, backgroundColor: '#E36A6A', borderRadius: '4px 4px 0 0' }}></div>
                          <div title={`Neto ${money(neto)}`} style={{ width: '28px', height: `${netoAltura}px`, backgroundColor: '#2E7D32', borderRadius: '4px 4px 0 0' }}></div>
                        </div>
                        <span style={{ fontWeight: 'bold', color: 'var(--text-dark)' }}>{label}</span>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '15px', height: '15px', backgroundColor: 'var(--frosted-blue)' }}></div><span>Ingresos</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '15px', height: '15px', backgroundColor: '#E36A6A' }}></div><span>Reembolsos</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '15px', height: '15px', backgroundColor: '#2E7D32' }}></div><span>Neto</span></div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '25px' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--frosted-light)', textAlign: 'left' }}>
                      <th style={thStyle}>Mes</th>
                      <th style={thStyle}>Ingresos</th>
                      <th style={thStyle}>Reembolsos</th>
                      <th style={thStyle}>Neto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {graficoMensual.labels.map((label, index) => (
                      <tr key={`tabla-${label}`} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ ...tdStyle, fontWeight: 'bold' }}>{label}</td>
                        <td style={{ ...tdStyle, color: 'var(--frosted-blue)', fontWeight: 'bold' }}>{money(graficoMensual.ingresos[index])}</td>
                        <td style={{ ...tdStyle, color: '#E36A6A', fontWeight: 'bold' }}>{money(graficoMensual.reembolsos[index])}</td>
                        <td style={{ ...tdStyle, color: '#2E7D32', fontWeight: 'bold' }}>{money(graficoMensual.neto[index])}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default PagosReportes;
