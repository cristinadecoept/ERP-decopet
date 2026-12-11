/* Listas, buscador y calendario con el estilo de Decopet.
   Los campos del formulario son los de siempre: se ven igual, se envían igual y el resto del código los usa igual.
   Lo único que cambia es lo que se abre al tocarlos: en vez de la lista o el calendario de Windows, uno del ERP.
   En el teléfono se dejan las listas y el calendario del teléfono (la rueda es más cómoda con el dedo), pero el buscador
   sí es el del ERP: la lista del teléfono no mostraba los clientes al escribir. Ahí sale debajo del campo, no flotando.
   Dónde se usa: en todo el ERP (ZONA). Las listas de selección múltiple no se tocan: esas se ven abiertas, no se despliegan. */
(function () {
  const ZONA = 'body';
  const FINO = matchMedia('(pointer:fine)').matches;   // computadora (ratón) o teléfono (dedo)

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá'];
  let abierto = null;   // solo un desplegable abierto a la vez

  function cerrar() {
    if (!abierto) return;
    abierto._dueno.setAttribute('aria-expanded', 'false');
    abierto.remove(); abierto = null;
  }
  function esDe(dueno) { return abierto && abierto._dueno === dueno; }
  document.addEventListener('mousedown', e => { if (abierto && !abierto.contains(e.target) && e.target !== abierto._dueno) cerrar(); }, true);
  // al abrir el teclado el teléfono mueve la página y cambia de tamaño: la lista de debajo del campo no se cierra por eso
  document.addEventListener('scroll', e => { if (abierto && !abierto._enLinea && !abierto.contains(e.target)) cerrar(); }, true);
  addEventListener('resize', () => { if (abierto && !abierto._enLinea) cerrar(); });

  // la caja flotante, pegada al campo: abajo si cabe, arriba si no
  function caja(dueno, clase) {
    cerrar();
    const p = document.createElement('div');
    p.className = 'ctl-pop ' + (clase || '');
    p._dueno = dueno; dueno.setAttribute('aria-expanded', 'true');
    // dentro de una ventana (dialog) va en la misma ventana: si no, queda detrás y no se puede tocar
    if (!FINO && dueno.dataset.ctl === 'combo') { p.classList.add('ctl-en-linea'); p._enLinea = true; dueno.after(p); }   // teléfono: debajo del campo
    else (dueno.closest("dialog[open]") || document.body).appendChild(p);
    abierto = p;
    return p;
  }
  function colocar(p) {
    if (p._enLinea) return;
    const r = p._dueno.getBoundingClientRect();
    p.style.minWidth = r.width + 'px'; p.style.maxHeight = '';
    const abajo = innerHeight - r.bottom - 12, arriba = r.top - 12, h = p.offsetHeight;
    // el calendario no debe quedar cortado: si no cabe ni abajo ni arriba, va al lado del campo, centrado en la pantalla
    if (p.classList.contains('ctl-cal') && h > abajo && h > arriba) {
      p.style.minWidth = '';
      const izq = r.left - p.offsetWidth - 8;
      p.style.left = (izq >= 8 ? izq : Math.min(r.right + 8, innerWidth - p.offsetWidth - 8)) + 'px';
      p.style.top = Math.max(8, Math.min(r.top + r.height / 2 - h / 2, innerHeight - h - 8)) + 'px';
      return;
    }
    if (h > abajo && arriba > abajo) { p.style.maxHeight = arriba + 'px'; p.style.top = Math.max(8, r.top - 6 - Math.min(h, arriba)) + 'px'; }
    else { p.style.maxHeight = abajo + 'px'; p.style.top = (r.bottom + 6) + 'px'; }
    p.style.left = Math.max(8, Math.min(r.left, innerWidth - p.offsetWidth - 8)) + 'px';
  }

  // ── lista de opciones (para los select y para el buscador)
  function lista(dueno, items, alElegir, actual, vacio, buscar) {
    const p = caja(dueno, 'ctl-lista'); p.setAttribute('role', 'listbox');
    if (buscar) {   // lista larga (zonas, productos…): un buscador arriba; se escribe y quedan solo las que coinciden
      const b = document.createElement('input');
      b.className = 'ctl-buscar'; b.placeholder = 'Buscar…'; b.setAttribute('autocomplete', 'off');
      b.addEventListener('input', () => {
        const q = plano(b.value.trim());
        p.querySelectorAll('.ctl-op').forEach(o => { o.hidden = !!q && !plano(o.textContent).includes(q); });
        const v = p.querySelector('.ctl-vacio-b'); if (v) v.hidden = !!p.querySelector('.ctl-op:not([hidden])');
        enfocar(p.querySelector('.ctl-op:not(.des):not([hidden])'));
      });
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mover(e.key === 'ArrowDown' ? 1 : -1); }
        else if (e.key === 'Enter') { e.preventDefault(); elegirFoco(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); dueno.focus(); }
        else if (e.key === 'Tab') cerrar();
      });
      p.appendChild(b);
      const v = document.createElement('div'); v.className = 'ctl-vacio ctl-vacio-b'; v.textContent = 'No aparece'; v.hidden = true; p.appendChild(v);
      setTimeout(() => b.focus(), 0);
    }
    items.forEach(it => {
      const o = document.createElement('div');
      o.className = 'ctl-op' + (it.valor === actual ? ' sel' : '') + (it.des ? ' des' : '');
      o.setAttribute('role', 'option');
      const t = document.createElement('span'); t.textContent = it.texto; o.appendChild(t);
      if (it.color) { const c = document.createElement('span'); c.className = 'pl-' + it.color; c.textContent = 'plato ' + it.color; c.style.marginLeft = '8px'; t.appendChild(c); }   // Slow Chow: el color se ve, no solo se lee
      if (it.sub) { const s = document.createElement('small'); s.textContent = it.sub; o.appendChild(s); }
      if (!it.des) o.addEventListener('mousedown', e => { e.preventDefault(); cerrar(); alElegir(it); });
      o.addEventListener('mousemove', () => enfocar(o));
      p.appendChild(o);
    });
    if (!items.length) { const v = document.createElement('div'); v.className = 'ctl-vacio'; v.textContent = vacio || 'Sin resultados'; p.appendChild(v); }
    colocar(p);
    enfocar(p.querySelector('.ctl-op.sel:not(.des)') || p.querySelector('.ctl-op:not(.des)'));
  }
  function enfocar(o) {
    if (!o || !abierto) return;
    abierto.querySelectorAll('.foco').forEach(x => x.classList.remove('foco'));
    o.classList.add('foco'); o.scrollIntoView({ block: 'nearest' });
  }
  function mover(d) {
    const ops = [...abierto.querySelectorAll('.ctl-op:not(.des):not([hidden])')];
    if (!ops.length) return;
    const i = ops.indexOf(abierto.querySelector('.ctl-op.foco'));
    enfocar(ops[Math.max(0, Math.min(ops.length - 1, i + d))]);
  }
  function elegirFoco() {
    const o = abierto && abierto.querySelector('.ctl-op.foco');
    if (!o) return false;
    o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    return true;
  }
  function avisar(campo) {   // los onchange/oninput del formulario se enteran como si lo hubiera elegido a mano
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // ── select: el campo queda igual; solo se cambia la lista que se abre
  function mejorarSelect(sel) {
    sel.dataset.ctl = '1';
    const abrir = () => {
      if (esDe(sel)) { cerrar(); return; }
      const ops = [...sel.options].filter(o => !o.hidden);
      lista(sel, ops.map(o => ({ valor: o.value, texto: (o.dataset.color ? o.textContent.replace(/\s*·\s*plato\s+\S+\s*$/, '') : o.textContent).trim() || '—', des: o.disabled, color: o.dataset.color })),
        it => { if (sel.value !== it.valor) { sel.value = it.valor; avisar(sel); } sel.focus(); }, sel.value, null, ops.length > 12);
    };
    sel.addEventListener('mousedown', e => { if (sel.disabled) return; e.preventDefault(); sel.focus(); abrir(); });
    sel.addEventListener('keydown', e => {
      const k = e.key;
      if (esDe(sel)) {
        if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); mover(k === 'ArrowDown' ? 1 : -1); }
        else if (k === 'Enter' || k === ' ') { e.preventDefault(); elegirFoco(); }
        else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); }   // solo cierra la lista, no el panel
        else if (k === 'Tab') cerrar();
      } else if (k === 'Enter' || k === ' ' || k === 'ArrowDown' || (k === 'ArrowUp' && e.altKey) || k === 'F4') { e.preventDefault(); abrir(); }
    });
    sel.addEventListener('blur', () => setTimeout(() => { if (esDe(sel) && document.hasFocus() && document.activeElement !== sel && !abierto.contains(document.activeElement)) cerrar(); }, 120));
  }

  // ── buscador (campos con lista de sugerencias): se busca por nombre sin importar tildes, o por teléfono
  const plano = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function mejorarCombo(inp) {
    const dl = document.getElementById(inp.getAttribute('list'));
    if (!dl) return;
    inp.dataset.ctl = 'combo'; inp.dataset.lista = dl.id;
    inp.removeAttribute('list');                    // sin esto el navegador abre su propia lista además de la nuestra
    inp.setAttribute('role', 'combobox'); inp.setAttribute('autocomplete', 'off');
    const buscar = () => {
      const q = plano(inp.value.trim()), partes = q.split(/\s+/).filter(Boolean), dig = inp.value.replace(/\D/g, '');
      const r = [];
      for (const o of document.getElementById(inp.dataset.lista).options) {
        if (o.disabled) continue;                   // p. ej. una ciudad de otro estado
        const sub = (o.textContent || '').trim(), t = plano(o.value);
        if (!partes.length || partes.every(p => t.includes(p)) || (dig.length >= 3 && sub.replace(/\D/g, '').includes(dig))) {
          r.push({ valor: o.value, texto: o.value, sub: sub && sub !== o.value ? sub : '' });
          if (r.length >= 50) break;
        }
      }
      return r;
    };
    const abrir = () => {
      // ya se eligió (el campo se escondió o coincide exacto con una opción): no hay nada que sugerir
      if (!inp.offsetParent || [...document.getElementById(inp.dataset.lista).options].some(o => o.value === inp.value)) { if (esDe(inp)) cerrar(); return; }
      lista(inp, buscar(), it => { inp.value = it.valor; avisar(inp); }, null, 'No aparece');
    };
    inp.addEventListener('input', e => { if (e.isTrusted) setTimeout(abrir, 0); });
    inp.addEventListener('focus', () => setTimeout(abrir, 0));
    inp.addEventListener('mousedown', () => { if (!esDe(inp)) setTimeout(abrir, 0); });
    const elegido = () => [...document.getElementById(inp.dataset.lista).options].some(o => o.value === inp.value);
    inp.addEventListener('keydown', e => {
      // Enter en un buscador nunca envía el formulario: elige lo resaltado o, si no hay lista, la vuelve a abrir.
      // (Antes, con la lista cerrada, enviaba la orden a medias y salía el aviso "Elige un cliente".)
      if (e.key === 'Enter' && !esDe(inp)) { e.preventDefault(); if (!elegido()) abrir(); return; }
      if (!esDe(inp)) { if (e.key === 'ArrowDown') { e.preventDefault(); abrir(); } return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mover(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Enter') { e.preventDefault(); elegirFoco(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); }   // solo la lista, no el panel
      else if (e.key === 'Tab') cerrar();
    });
    // Se cierra solo si el foco pasó a otro campo. Cambiar de ventana (ir a WhatsApp a ver el nombre) no la cierra.
    inp.addEventListener('blur', () => setTimeout(() => { if (esDe(inp) && document.hasFocus() && document.activeElement !== inp) cerrar(); }, 120));
  }

  // ── calendario: el campo de fecha queda igual (se puede escribir); al tocarlo se abre el del ERP
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const deIso = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  function mejorarFecha(inp) {
    inp.dataset.ctl = '1';
    const abrir = () => {
      if (esDe(inp)) { cerrar(); return; }
      const p = caja(inp, 'ctl-cal');
      let vista = deIso(inp.value) || new Date(); vista = new Date(vista.getFullYear(), vista.getMonth(), 1);
      const fuera = s => (inp.min && s < inp.min) || (inp.max && s > inp.max);
      const elegir = s => { if (fuera(s)) return; inp.value = s; avisar(inp); cerrar(); inp.focus(); };
      const pintar = () => {
        const hoy = iso(new Date()), ayer = iso(new Date(Date.now() - 864e5));
        const ini = new Date(vista.getFullYear(), vista.getMonth(), 1 - vista.getDay());
        let h = `<div class="ctl-cal-h"><button type="button" data-m="-1" aria-label="Mes anterior">‹</button><b>${MESES[vista.getMonth()]} ${vista.getFullYear()}</b><button type="button" data-m="1" aria-label="Mes siguiente">›</button></div><div class="ctl-cal-g">`;
        DIAS.forEach(d => h += `<span class="ctl-cal-d">${d}</span>`);
        for (let i = 0; i < 42; i++) {
          const d = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i), s = iso(d);
          const cl = [d.getMonth() !== vista.getMonth() ? 'otro' : '', s === hoy ? 'hoy' : '', s === inp.value ? 'sel' : ''].join(' ');
          h += `<button type="button" class="${cl}" data-f="${s}" ${fuera(s) ? 'disabled' : ''}>${d.getDate()}</button>`;
        }
        h += `</div><div class="ctl-cal-p">${fuera(hoy) ? '' : `<button type="button" data-f="${hoy}">Hoy</button>`}${fuera(ayer) ? '' : `<button type="button" data-f="${ayer}">Ayer</button>`}</div>`;
        p.innerHTML = h; colocar(p);
      };
      p.addEventListener('mousedown', e => {
        e.preventDefault();
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.m) { vista = new Date(vista.getFullYear(), vista.getMonth() + +b.dataset.m, 1); pintar(); }
        else if (b.dataset.f) elegir(b.dataset.f);
      });
      pintar();
    };
    inp.addEventListener('mousedown', e => { if (inp.disabled) return; e.preventDefault(); inp.focus(); abrir(); });
    // el iconito del calendario abre el de Windows con el clic (no con el mousedown): salían los dos a la vez
    inp.addEventListener('click', e => e.preventDefault());
    inp.addEventListener('keydown', e => {
      if (e.key === 'Escape' && esDe(inp)) { e.preventDefault(); e.stopPropagation(); cerrar(); }   // solo el calendario, no el panel
      else if ((e.key === 'ArrowDown' && e.altKey) || e.key === 'F4' || e.key === ' ') { e.preventDefault(); abrir(); }
    });
  }

  // ── se aplica solo a lo que está en ZONA, también a lo que aparece después (panel, otra forma de pago, mascotas…)
  let pendiente = false;
  function mejorar() {
    pendiente = false;
    if (FINO) document.querySelectorAll(`${ZONA} select:not([data-ctl]):not([multiple]):not([size])`).forEach(mejorarSelect);
    document.querySelectorAll(`${ZONA} input[list]:not([data-ctl])`).forEach(mejorarCombo);
    if (FINO) document.querySelectorAll(`${ZONA} input[type=date]:not([data-ctl])`).forEach(mejorarFecha);
  }
  new MutationObserver(() => { if (!pendiente) { pendiente = true; requestAnimationFrame(mejorar); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  mejorar();
})();

/* Estado + Ciudad (_lugar.html): al elegir el estado, la lista de Ciudad muestra solo las de ese estado;
   al elegir una ciudad de la lista, el Estado se pone solo. */
function lugarLista(inp) { return document.getElementById(inp.dataset.lista || inp.getAttribute('list')); }   // controles.js le quita el list
function lugarOpcion(inp) { const dl = lugarLista(inp); return dl && [...dl.options].find(o => o.value.toLowerCase() === inp.value.trim().toLowerCase()); }
function lugarEstado(sel) {
  const inp = sel.closest('.lugar').querySelector('input'), dl = lugarLista(inp), e = sel.value;
  if (dl) [...dl.options].forEach(o => { o.disabled = !!(e && o.dataset.e && o.dataset.e !== e); });
  const o = lugarOpcion(inp);
  if (o && o.disabled) inp.value = '';   // la ciudad que estaba no es de ese estado
}
function lugarCiudad(inp) {
  const o = lugarOpcion(inp);
  if (!o || !o.dataset.e) return;
  const sel = inp.closest('.lugar').querySelector('select');
  if (sel.value !== o.dataset.e) { sel.value = o.dataset.e; sel.dispatchEvent(new Event('change', { bubbles: true })); }
}

// El detalle de una caja (Cash flow, Cajas): se abre fijo sobre la pantalla. Así el panel que se desliza
// no lo corta ni salta para arriba al pasar el mouse (y la nota se cerraba sola).
function ubicarDetalleCaja(d) {
  const p = d.querySelector('.cf-det-pop');
  if (!p || !p.offsetWidth) return;
  const r = d.getBoundingClientRect(), m = 8;
  const x = Math.max(m, Math.min(r.left, innerWidth - p.offsetWidth - m));
  let y = r.bottom + 6;
  if (y + p.offsetHeight > innerHeight - m) y = Math.max(m, r.top - p.offsetHeight - 6);
  p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.right = 'auto';
}
['mouseover', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
  const d = e.target.closest && e.target.closest('.cf-det');
  if (d) { ubicarDetalleCaja(d); requestAnimationFrame(() => ubicarDetalleCaja(d)); }
}));
document.addEventListener('scroll', () => document.querySelectorAll('.cf-det:hover,.cf-det:focus-within').forEach(ubicarDetalleCaja), true);


// Un toque al taller por Telegram: 'Walter va llegando' (Inicio) o 'Luisa está afuera' (Operaciones). Sin recargar.
async function avTaller(b, datos){
  const t = b.innerHTML; b.disabled = true; b.textContent = 'Avisando…';
  try {
    const fd = new FormData(); for (const k in datos) fd.append(k, datos[k]);
    const j = await (await fetch('/avisos/taller', {method: 'POST', body: fd})).json();
    b.textContent = j.ok ? '✓ Le llegó a ' + j.enviados.join(' y ') : (j.error || 'No se pudo avisar');
  } catch (e) { b.textContent = 'No se pudo avisar'; }
  setTimeout(() => { b.innerHTML = t; b.disabled = false; }, 4000);
}

function confeti(){ /* papelitos de colores: Mi plata de Ingrid y un día que se vende más que ayer (Cristina, 12 dic) */
 if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const c=document.createElement('canvas'), x=c.getContext('2d'), W=c.width=innerWidth, H=c.height=innerHeight;
 c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9999'; document.body.append(c);
 const col=['#2f6b4f','#8fd3ab','#e07a3a','#f2c14e','#f58fb0','#5aa9e6'];
 const p=Array.from({length:160},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*16-6,g:.35+Math.random()*.2,
  w:6+Math.random()*6,h:8+Math.random()*8,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:col[Math.random()*col.length|0]}));
 const t0=performance.now();
 (function paso(t){ x.clearRect(0,0,W,H); const fin=t-t0>3200;
  p.forEach(q=>{q.vy+=q.g; q.vx*=.99; q.x+=q.vx; q.y+=q.vy; q.r+=q.vr; x.save(); x.translate(q.x,q.y); x.rotate(q.r);
   x.globalAlpha=Math.max(0,1-(t-t0)/3200); x.fillStyle=q.c; x.fillRect(-q.w/2,-q.h/2,q.w,q.h*Math.abs(Math.cos(q.r))); x.restore()});
  fin?c.remove():requestAnimationFrame(paso) })(t0) }
