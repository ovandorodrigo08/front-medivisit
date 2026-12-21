// ══════════════════════════════════════════
//  VALIDACIONES DE FORMULARIOS (pacientes y visitas)
//  Cargar DESPUÉS de script.js
// ══════════════════════════════════════════
(() => {
  const SOLO_NUMEROS = /\D/g;
  const SOLO_LETRAS  = /[^\p{L} '’-]/gu;
  const DIRECCION    = /[^\p{L}\p{N} .,°º\/#'-]/gu;
  const ALERGIAS     = /[^\p{L} ,.-]/gu;
  const NO_ALFANUM   = /[^\p{L}\p{N}]/gu;

  // quitar: lo que no se puede escribir | max: largo máximo
  // valido: condición para guardar      | error: mensaje si no se cumple
  const REGLAS = {
    dni: {
      quitar: SOLO_NUMEROS, max: 8, teclado: 'numeric',
      valido: v => /^\d{7,8}$/.test(v), error: 'Ingresá 7 u 8 números, sin puntos.'
    },
    nombre: {
      quitar: SOLO_LETRAS, max: 50,
      valido: v => v.trim().length >= 2, error: 'Ingresá al menos 2 letras.'
    },
    telefono: {
      quitar: SOLO_NUMEROS, max: 10, teclado: 'numeric',
      valido: v => /^\d{10}$/.test(v), error: 'Ingresá 10 números: característica sin 0 y número sin 15.'
    },
    email: {
      quitar: /\s/g, max: 80,
      valido: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), error: 'Email no válido. Ej: nombre@correo.com'
    },
    direccion: {
      quitar: DIRECCION, max: 100,
      valido: v => v.trim().length >= 4, error: 'La dirección es demasiado corta.'
    },
    habitacion: { quitar: SOLO_NUMEROS, max: 4, teclado: 'numeric' },
    cama:       { quitar: NO_ALFANUM, max: 2, mayuscula: true },
    alergias:   { quitar: ALERGIAS, max: 200 },
    nacimiento: {
      valido: v => v >= '1900-01-01' && v <= hoy(), error: 'La fecha no puede ser futura ni anterior a 1900.'
    },
    limite: {
      quitar: SOLO_NUMEROS, max: 3,
      valido: v => +v >= 1 && +v <= 180, error: 'Ingresá entre 1 y 180 minutos.'
    },
    texto: { max: 300 }
  };

  // id del campo → regla, agrupados por formulario
  const FORMULARIOS = {
    'modal-nuevo-paciente': {
      'paciente-nombre': 'nombre', 'paciente-documento': 'dni',
      'paciente-fecha-nacimiento': 'nacimiento', 'paciente-telefono': 'telefono',
      'paciente-email': 'email', 'paciente-direccion': 'direccion',
      'paciente-habitacion': 'habitacion', 'paciente-cama': 'cama',
      'paciente-alergias': 'alergias', 'paciente-notas': 'texto'
    },
    'modal-editar-paciente': {
      'editar-paciente-nombre': 'nombre', 'editar-paciente-documento': 'dni',
      'editar-paciente-fecha': 'nacimiento', 'editar-paciente-telefono': 'telefono',
      'editar-paciente-email': 'email', 'editar-paciente-direccion': 'direccion',
      'editar-paciente-habitacion': 'habitacion', 'editar-paciente-cama': 'cama',
      'editar-paciente-alergias': 'alergias', 'editar-paciente-notas': 'texto'
    },
    'modal-nueva-visita': {
      'visitante-nombre': 'nombre', 'visitante-apellido': 'nombre',
      'visitante-telefono': 'telefono', 'visitante-domicilio': 'direccion',
      'visita-dni': 'dni', 'visita-limite': 'limite',
      'visita-observaciones': 'texto'
    },
    'modal-editar-visita': {
      'editar-visita-nombre': 'nombre', 'editar-visita-apellido': 'nombre',
      'editar-visita-telefono': 'telefono', 'editar-visita-domicilio': 'direccion',
      'editar-visita-dni': 'dni', 'editar-visita-observaciones': 'texto'
    }
  };

  const CAMPOS = Object.assign({}, ...Object.values(FORMULARIOS));

  function hoy() {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function marcarError(input, mensaje) {
    const id = 'error-' + input.id;
    let aviso = document.getElementById(id);
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.id = id;
      aviso.style.cssText = 'font-size:12px; margin-top:4px; color:#ef4444;';
      input.parentElement.appendChild(aviso);
    }
    aviso.textContent = mensaje;
    aviso.style.display = mensaje ? 'block' : 'none';
    input.classList.toggle('field-required-error', !!mensaje);
  }

  function validarFormulario(modalId) {
    let primero = null;
    Object.entries(FORMULARIOS[modalId]).forEach(([id, tipo]) => {
      const input = document.getElementById(id);
      const regla = REGLAS[tipo];
      if (!input || !regla.valido) return;
      // Los campos vacíos los controla la validación de obligatorios
      const mal = input.value !== '' && !regla.valido(input.value);
      marcarError(input, mal ? regla.error : '');
      if (mal && !primero) primero = input;
    });
    if (primero) primero.focus();
    return !primero;
  }

  // Revisa un campo y lo pinta: verde si está bien, rojo con mensaje si no.
  // Mientras todavía se está escribiendo no se muestra el error.
  function revisar(input, terminado) {
    const regla = REGLAS[CAMPOS[input.id]];
    const lleno = input.value !== '';
    const ok = lleno && (!regla.valido || regla.valido(input.value));
    if (ok || !lleno) marcarError(input, '');
    else if (terminado) marcarError(input, regla.error);
    else marcarError(input, '');
    input.style.borderColor = ok && regla.valido ? '#16a34a' : '';
    contar(input);
  }

  // Contador "5/8" para DNI y teléfono
  function contar(input) {
    const tipo = CAMPOS[input.id];
    if (tipo !== 'dni' && tipo !== 'telefono') return;
    const id = 'contador-' + input.id;
    let contador = document.getElementById(id);
    if (!contador) {
      contador = document.createElement('div');
      contador.id = id;
      contador.style.cssText = 'font-size:11px; text-align:right; color:#6b7280;';
      input.insertAdjacentElement('afterend', contador);
    }
    contador.textContent = `${input.value.length}/${REGLAS[tipo].max}`;
  }

  // Al salir de un campo se muestra el error si quedó mal
  document.addEventListener('focusout', e => {
    if (CAMPOS[e.target.id]) revisar(e.target, true);
  });

  // Filtra mientras se escribe o se pega.
  // Se usa la fase de captura para limpiar antes de que actúe el autocompletado por DNI.
  document.addEventListener('input', e => {
    const input = e.target;
    const regla = REGLAS[CAMPOS[input.id]];
    if (!regla) return;

    if (regla.quitar && !e.isComposing && input.type !== 'number') {
      let valor = input.value.replace(regla.quitar, '');
      if (regla.max) valor = valor.slice(0, regla.max);
      if (regla.mayuscula) valor = valor.toUpperCase();
      if (valor !== input.value) input.value = valor;
    }
    revisar(input, false);
  }, true);

  // Atributos de ayuda en cada campo
  Object.entries(CAMPOS).forEach(([id, tipo]) => {
    const input = document.getElementById(id);
    const regla = REGLAS[tipo];
    if (!input) return;
    if (regla.max && input.type !== 'number') input.maxLength = regla.max;
    if (regla.teclado) input.inputMode = regla.teclado;
    if (tipo === 'nacimiento') { input.min = '1900-01-01'; input.max = hoy(); }
  });

  // No permitir e, +, -, punto ni coma en el límite de minutos
  const limite = document.getElementById('visita-limite');
  if (limite) {
    limite.addEventListener('keydown', e => {
      if (['e', 'E', '+', '-', '.', ','].includes(e.key)) e.preventDefault();
    });
  }

  // Antes de guardar se revisa el formato
  const conValidacion = (modalId, guardar) => async () => {
    if (validarFormulario(modalId)) await guardar();
  };
  guardarPaciente        = conValidacion('modal-nuevo-paciente',  guardarPaciente);
  guardarEdicionPaciente = conValidacion('modal-editar-paciente', guardarEdicionPaciente);
  guardarVisita          = conValidacion('modal-nueva-visita',    guardarVisita);
  guardarEdicionVisita   = conValidacion('modal-editar-visita',   guardarEdicionVisita);

  // Al abrir un formulario se borran los errores anteriores
  const abrir = openModal;
  openModal = id => {
    abrir(id);
    // Se espera a que el formulario termine de cargarse o limpiarse
    setTimeout(() => Object.keys(FORMULARIOS[id] || {}).forEach(campo => {
      const input = document.getElementById(campo);
      if (!input) return;
      input.style.borderColor = '';
      marcarError(input, '');
      contar(input);
    }), 0);
  };
})();
