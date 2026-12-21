// ══════════════════════════════════════════
//  CHATBOT DE AYUDA (MediVisit)
//  Cargar DESPUÉS de script.js
// ══════════════════════════════════════════
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
    .chat-boton { position:fixed; right:20px; bottom:20px; z-index:900; width:56px; height:56px;
      border:0; border-radius:50%; background:var(--blue); color:#fff; font-size:26px;
      cursor:pointer; box-shadow:var(--shadow-lg); display:none; }
    .chat-caja { position:fixed; right:20px; bottom:86px; z-index:900; width:320px; max-width:calc(100vw - 40px);
      height:420px; max-height:calc(100vh - 110px); background:#fff; border:1px solid var(--border);
      border-radius:var(--radius-lg); box-shadow:var(--shadow-lg); display:none; flex-direction:column; overflow:hidden; }
    .chat-titulo { background:var(--blue); color:#fff; padding:12px 16px; font-weight:600; }
    .chat-mensajes { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; }
    .chat-msg { max-width:85%; padding:8px 12px; border-radius:12px; font-size:13px; white-space:pre-line; }
    .chat-bot { background:#f3f4f6; color:var(--text-primary); align-self:flex-start; }
    .chat-yo  { background:var(--blue); color:#fff; align-self:flex-end; }
    .chat-form { display:flex; gap:8px; padding:10px; border-top:1px solid var(--border); }
    .chat-form input { flex:1; min-width:0; border:1px solid var(--border); border-radius:var(--radius-md); padding:8px 10px; }
    .chat-form button { border:0; border-radius:var(--radius-md); background:var(--blue); color:#fff; padding:8px 12px; cursor:pointer; }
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
      <input type="text" placeholder="Escribí tu consulta..." maxlength="120" autocomplete="off">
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

  const AYUDA = `Podés preguntarme:
• ¿Cómo registro un paciente?
• ¿Cómo registro una visita?
• ¿Cuántos visitantes se permiten?
• ¿Cuántos pacientes hay?
• ¿Cuántas visitas hay hoy?
• ¿Dónde está [nombre del paciente]?
• ¿Cómo saco el informe semanal?`;

  function responder(consulta) {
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
    if (t.includes('informe'))
      return 'Entrá a "Informe Semanal" en el menú. Elegí la semana y descargá el PDF.';
    if (t.includes('cuant') && t.includes('paciente') && !t.includes('visitante'))
      return `Hay ${pacientes.length} paciente(s) registrados.`;
    if (t.includes('hoy'))
      return `Hoy hay ${visitas.filter(v => v.fecha === hoy()).length} visita(s) registradas.`;
    if (t.includes('cuant') && (t.includes('visitante') || t.includes('permit')))
      return 'Se permiten 2 visitantes al mismo tiempo por paciente. Cuando termina una visita, se libera el lugar.';
    if (t.includes('cuant') && t.includes('visita'))
      return `Hay ${visitas.length} visita(s) registradas en total.`;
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

  caja.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const texto = entrada.value.trim();
    if (!texto) return;
    agregar(texto, 'chat-yo');
    entrada.value = '';
    agregar(responder(texto), 'chat-bot');
  });

  // Solo se muestra con la sesión iniciada; al salir se borra la conversación
  auth.onAuthStateChanged(user => {
    const activo = !!(user && user.emailVerified);
    boton.style.display = activo ? 'block' : 'none';
    caja.style.display = 'none';
    mensajes.replaceChildren();
    if (activo) agregar('¡Hola! Soy el asistente de MediVisit.\n' + AYUDA, 'chat-bot');
  });
})();
