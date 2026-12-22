// ══════════════════════════════════════════
//  CHATBOT DE AYUDA (MediVisit)
//  Cargar DESPUÉS de script.js
// ══════════════════════════════════════════
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
    .chat-boton { position:fixed; right:20px; bottom:20px; z-index:10000; width:56px; height:56px;
      border:0; border-radius:50%; background:#3b82f6; color:#fff; font-size:26px;
      cursor:pointer; box-shadow:0 10px 25px rgba(0,0,0,0.25); display:block; }
    .chat-caja { position:fixed; right:20px; bottom:86px; z-index:10000; width:320px; max-width:calc(100vw - 40px);
      height:420px; max-height:calc(100vh - 110px); background:#fff; border:1px solid var(--border);
      border-radius:var(--radius-lg); box-shadow:var(--shadow-lg); display:none; flex-direction:column; overflow:hidden; }
    .chat-titulo { background:#3b82f6; color:#fff; padding:12px 16px; font-weight:600; }
    .chat-mensajes { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; }
    .chat-msg { max-width:85%; padding:8px 12px; border-radius:12px; font-size:13px; white-space:pre-line; }
    .chat-bot { background:#f3f4f6; color:#111827; align-self:flex-start; }
    .chat-yo  { background:#3b82f6; color:#fff; align-self:flex-end; }
    .chat-form { display:flex; gap:8px; padding:10px; border-top:1px solid #e5e7eb; }
    .chat-form input { flex:1; min-width:0; border:1px solid #e5e7eb; border-radius:8px; padding:8px 10px; }
    .chat-form button { border:0; border-radius:8px; background:#3b82f6; color:#fff; padding:8px 12px; cursor:pointer; }
  `;
  document.head.appendChild(estilo);

  const boton = document.createElement('button');
  boton.className = 'chat-boton';
  boton.title = 'Asistente MediVisit';
  boton.textContent = '💬';

  const caja = document.createElement('div');
  caja.className = 'chat-caja';
  caja.innerHTML = `
    <div class="chat-titulo">Asistente MediVisit</div>
    <div class="chat-mensajes"></div>
    <form class="chat-form">
      <input type="text" placeholder="Escribí tu consulta..." maxlength="300" autocomplete="off">
      <button type="submit">Enviar</button>
    </form>`;
  document.body.append(boton, caja);

  const mensajes = caja.querySelector('.chat-mensajes');
  const entrada  = caja.querySelector('input');

  function agregar(texto, quien) {
    const m = document.createElement('div');
    m.className = 'chat-msg ' + quien;
    m.textContent = texto;
    mensajes.appendChild(m);
    mensajes.scrollTop = mensajes.scrollHeight;
  }

  // Minúsculas y sin tildes, para comparar
  const limpiar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,]/g, '').trim();

  function hoy() {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  let sesionIniciada = false;

  const AYUDA_LOGIN = `Puedo ayudarte con:
• ¿Cómo creo una cuenta?
• ¿Cómo inicio sesión?
• No me llegó el correo de verificación
• Olvidé mi contraseña
• ¿Para qué sirve MediVisit?`;

  const AYUDA = `Podés preguntarme:
• ¿Cómo registro un paciente?
• ¿Cómo registro una visita?
• ¿Cuántos visitantes se permiten?
• ¿Cuántos pacientes hay?
• ¿Cuántas visitas hay hoy?
• ¿Dónde está [nombre del paciente]?
• ¿Cómo saco el informe semanal?`;

  // Preguntas sobre datos: se responden en el navegador, sin enviarlas a la IA
  function responderDatos(consulta) {
    if (!sesionIniciada) return null; // sin sesión no se muestran datos
    const t = limpiar(consulta);

    if (t.startsWith('donde esta')) {
      const buscado = t.replace('donde esta', '').trim();
      if (buscado.length < 3) return 'Decime el nombre del paciente. Ej: ¿Dónde está María López?';
      const hallados = pacientes.filter(p => limpiar(p.nombre).includes(buscado));
      if (!hallados.length) return 'No encontré un paciente con ese nombre.';
      return hallados.slice(0, 5)
        .map(p => `${p.nombre}: habitación ${p.habitacion || 'sin asignar'}, cama ${p.cama || 'sin asignar'}.`)
        .join('\n');
    }
    if (t.includes('cuant') && t.includes('hoy') && t.includes('visit'))
      return `Hoy hay ${visitas.filter(v => v.fecha === hoy()).length} visita(s) registradas.`;
    if (/cuant[oa]s (pacientes|visitas) (hay|tengo|estan)/.test(t)) {
      return t.includes('pacientes')
        ? `Hay ${pacientes.length} paciente(s) registrados.`
        : `Hay ${visitas.length} visita(s) registradas en total.`;
    }
    return null;
  }

  // Respuestas fijas: se usan si la IA no está disponible
  function responderFijo(consulta) {
    const t = limpiar(consulta);

    if (!sesionIniciada) {
      if (t.includes('cuenta') || t.includes('registr') || t.includes('crear'))
        return 'Tocá "Crear cuenta", completá nombre, email y contraseña (mínimo 6 caracteres) y revisá tu correo para verificar la cuenta.';
      if (t.includes('correo') || t.includes('verific') || t.includes('llego'))
        return 'Revisá también la carpeta de spam. En la pantalla "Revisá tu correo" podés tocar "Reenviar correo".';
      if (t.includes('contrasena') || t.includes('clave') || t.includes('olvide'))
        return 'Por ahora la página no tiene recuperación de contraseña. Consultá al administrador del sistema.';
      if (t.includes('sesion') || t.includes('ingresar') || t.includes('entrar'))
        return 'Escribí tu email y contraseña y tocá "Iniciar sesión". Si es tu primera vez, creá una cuenta y verificá tu correo.';
      if (t.includes('medivisit') || t.includes('sirve'))
        return 'MediVisit es el sistema del Hospital Luis A. Güemes para registrar pacientes y controlar sus visitas.';
      if (/\b(hola|buenas|buenos)\b/.test(t)) return '¡Hola! ' + AYUDA_LOGIN;
      if (t.includes('gracias')) return '¡De nada!';
      return 'No entendí la consulta.\n' + AYUDA_LOGIN;
    }
    if (t.includes('informe'))
      return 'Entrá a "Informe Semanal" en el menú. Elegí la semana y descargá el PDF.';
    if (t.includes('cuant') && (t.includes('visitante') || t.includes('permit')))
      return 'Se permiten 2 visitantes al mismo tiempo por paciente. Cuando termina una visita, se libera el lugar.';
    if (t.includes('paciente'))
      return 'Entrá a "Pacientes", tocá "Nuevo Paciente", completá los datos con * y presioná Guardar.';
    if (t.includes('visita'))
      return 'Entrá a "Control de Visitas" y creá una nueva. Elegí el paciente, escribí el DNI (si ya vino antes se completa solo) y presioná Guardar.';
    if (/\b(hola|buenas|buenos)\b/.test(t)) return '¡Hola! ' + AYUDA;
    if (t.includes('gracias')) return '¡De nada!';
    return 'No entendí la consulta.\n' + AYUDA;
  }

  boton.addEventListener('click', () => {
    const abrir = caja.style.display !== 'flex';
    caja.style.display = abrir ? 'flex' : 'none';
    if (abrir) entrada.focus();
  });

  let historial = []; // solo lo conversado con la IA

  async function responderIA(pregunta) {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pregunta, historial })
    });
    if (!res.ok) throw new Error('sin IA');
    const { respuesta } = await res.json();
    historial.push({ rol: 'yo', texto: pregunta }, { rol: 'bot', texto: respuesta });
    historial = historial.slice(-6);
    return respuesta;
  }

  caja.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const texto = entrada.value.trim();
    if (!texto) return;
    agregar(texto, 'chat-yo');
    entrada.value = '';

    const local = responderDatos(texto);
    if (local) return agregar(local, 'chat-bot');

    const enviar = caja.querySelector('form button');
    enviar.disabled = true;
    agregar('Escribiendo...', 'chat-bot');
    const espera = mensajes.lastChild;
    try {
      espera.textContent = await responderIA(texto);
    } catch (err) {
      espera.textContent = responderFijo(texto);
    }
    enviar.disabled = false;
    mensajes.scrollTop = mensajes.scrollHeight;
  });

  // Visible siempre; al cambiar el estado de la sesión se reinicia la conversación
  auth.onAuthStateChanged(user => {
    sesionIniciada = !!(user && user.emailVerified);
    caja.style.display = 'none';
    mensajes.replaceChildren();
    historial = [];
    agregar(sesionIniciada
      ? '¡Hola! Soy el asistente de MediVisit.\n' + AYUDA
      : '¡Hola! Soy el asistente de MediVisit. Todavía no iniciaste sesión.\n' + AYUDA_LOGIN, 'chat-bot');
  });
})();
