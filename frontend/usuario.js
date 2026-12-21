// ══════════════════════════════════════════
//  BARRA SUPERIOR: quién inició sesión
//  Cargar DESPUÉS de script.js
// ══════════════════════════════════════════
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
    .barra-usuario { display:flex; justify-content:space-between; align-items:center; gap:12px;
      background:#fff; border:1px solid var(--border); border-radius:var(--radius-lg);
      box-shadow:var(--shadow); padding:12px 16px; margin-bottom:20px; }
    .barra-saludo { font-size:16px; font-weight:600; color:var(--text-primary); }
    .barra-fecha  { font-size:12px; color:var(--text-secondary); }
    .barra-perfil { display:flex; align-items:center; gap:10px; text-align:right; min-width:0; }
    .barra-nombre { font-size:14px; font-weight:600; color:var(--text-primary); }
    .barra-email  { font-size:12px; color:var(--text-secondary); overflow-wrap:anywhere; }
    .barra-avatar { width:40px; height:40px; flex-shrink:0; border-radius:50%; background:var(--blue);
      color:#fff; font-weight:600; display:flex; align-items:center; justify-content:center; }
    @media (max-width:600px) { .barra-usuario { flex-direction:column-reverse; align-items:flex-start; }
      .barra-perfil { flex-direction:row-reverse; text-align:left; } }
  `;
  document.head.appendChild(estilo);

  const barra = document.createElement('div');
  barra.className = 'barra-usuario';
  barra.style.display = 'none';
  barra.innerHTML = `
    <div>
      <div class="barra-saludo"></div>
      <div class="barra-fecha"></div>
    </div>
    <div class="barra-perfil">
      <div>
        <div class="barra-nombre"></div>
        <div class="barra-email"></div>
      </div>
      <div class="barra-avatar"></div>
    </div>`;
  document.querySelector('.main').prepend(barra);

  const poner = (clase, texto) => { barra.querySelector('.' + clase).textContent = texto; };

  auth.onAuthStateChanged(user => {
    if (!user || !user.emailVerified) {
      barra.style.display = 'none';
      return;
    }
    const nombre = user.displayName || user.email.split('@')[0];
    const hora = new Date().getHours();
    const saludo = hora >= 6 && hora < 13 ? 'Buenos días'
                 : hora >= 13 && hora < 20 ? 'Buenas tardes' : 'Buenas noches';
    const iniciales = nombre.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();

    poner('barra-saludo', `${saludo}, ${nombre.trim().split(/\s+/)[0]}`);
    poner('barra-fecha', new Date().toLocaleDateString('es-AR',
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    poner('barra-nombre', nombre);
    poner('barra-email', user.email);
    poner('barra-avatar', iniciales);
    barra.style.display = 'flex';
  });
})();
