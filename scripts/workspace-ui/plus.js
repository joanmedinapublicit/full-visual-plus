// Plus in the workspace: Ajustes (one switch per feature) and a page for each feature that has something to show.
// Every page reads /api/plus and writes through it; long work starts in the background and this page polls its status.
import {fullVisualResearchPrompt} from './full-visual.js';

const PAGES = [
  ['', 'Plus', null],
  ['vista-previa', 'Vista previa', 'livePreview'],
  ['render', 'Render', 'renderQueue'],
  ['ganchos', 'Ganchos', 'hookMetrics'],
  ['ideas', 'Ideas', 'ideaBank'],
  ['movil', 'Móvil', 'mobileAccess'],
  ['ajustes', 'Ajustes', null],
];

export const isPlusRoute = path => path === '/plus' || path.startsWith('/plus/');

export function plusView(path, {esc}) {
  const page = path.replace(/^\/plus\/?/, '').split('/')[0];
  const known = PAGES.find(([id]) => id === page);
  return {kind: 'plus', plusPage: known ? page : 'missing', html: `<div class="plus" id="plus-root" data-plus-page="${esc(known ? page : 'missing')}"><div class="plus-loading" aria-busy="true"><div class="skeleton title"></div><div class="skeleton"></div><div class="skeleton"></div></div></div>`};
}

export function mountPlus(stage, ctx) {
  const root = stage.querySelector('#plus-root');
  if (!root) return {destroy() {}};
  const {esc, copy, toast, href} = ctx;
  const page = root.dataset.plusPage;
  let data = null, timer = null, busy = false, error = '', dead = false;

  const call = async (method, url, body) => {
    const r = await fetch(url, {method, headers: {'Content-Type': 'application/json', 'X-Keyframes-Write': 'plus'}, body: body ? JSON.stringify(body) : undefined});
    const value = await r.json().catch(() => ({error: 'Respuesta no válida.'}));
    if (!r.ok) throw Error(value.error || 'No se pudo guardar.');
    return value;
  };
  const load = async () => {
    try { const r = await fetch('/api/plus', {cache: 'no-store'}); const v = await r.json(); if (!r.ok) throw Error(v.error); data = v; error = ''; }
    catch (e) { error = e.message || 'No se pudo leer Plus.'; }
    if (!dead) paint();
  };
  const act = async (method, url, body, done) => {
    if (busy) return; busy = true; error = '';
    root.setAttribute('aria-busy', 'true');
    try { data = await call(method, url, body); if (done) toast(done); }
    catch (e) { error = e.message; }
    finally { busy = false; root.removeAttribute('aria-busy'); if (!dead) paint(); }
  };
  const on = id => data?.features.find(f => f.id === id)?.on;
  const running = () => Boolean(data && (data.queue?.state === 'running' || data.ideas?.last?.state === 'running' || data.reels?.some(r => r.draft?.state === 'running') || data.mobile?.tunnel === 'starting'));
  const schedule = () => { clearTimeout(timer); timer = setTimeout(async () => { if (dead) return; const typing = root.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName); if (!typing) await load(); schedule(); }, running() ? 2000 : 8000); };

  const link = (text, path, kind = '') => `<a class="btn ${kind}" href="${esc(href(path))}" data-route="${esc(path)}">${esc(text)}</a>`;
  const btn = (text, action, kind = '', extra = '') => `<button class="btn ${kind}" data-plus-action="${esc(action)}" ${extra}>${esc(text)}</button>`;
  const bar = p => `<div class="plus-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Number(p) || 0}"><i style="width:${Math.max(2, Number(p) || 0)}%"></i></div>`;
  const tabs = () => `<nav class="os-tabs plus-tabs" aria-label="Plus">${PAGES.filter(([, , f]) => !f || on(f)).map(([id, name]) => `<a href="${esc(href('/plus' + (id ? '/' + id : '')))}" data-route="${esc('/plus' + (id ? '/' + id : ''))}" ${id === page ? 'aria-current="page"' : ''}>${esc(name)}</a>`).join('')}</nav>`;
  const head = (title, sub) => `<div class="page-heading"><div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div>`;
  const alert = () => error ? `<p class="inline-alert plus-alert" role="alert">${esc(error)}</p>` : '';
  const off = (id, text) => `<div class="empty-state"><h2>${esc(text)}</h2><p>Esta función está desactivada.</p>${link('Ir a Ajustes', '/plus/ajustes', 'primary')}</div>`;
  const when = v => { const d = new Date(v); return Number.isNaN(+d) ? '' : d.toLocaleString('es-ES', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}); };
  const n = v => v === null || v === undefined ? '—' : Number(v).toLocaleString('es-ES', {maximumFractionDigits: 2, useGrouping: 'always'});

  function hub() {
    const cards = PAGES.filter(([id, , f]) => id && id !== 'ajustes' && f).map(([id, name, f]) => {
      const feat = data.features.find(x => x.id === f);
      return `<a class="plus-card ${feat.on ? '' : 'is-off'}" href="${esc(href('/plus/' + (feat.on ? id : 'ajustes')))}" data-route="${esc('/plus/' + (feat.on ? id : 'ajustes'))}"><strong>${esc(name)}</strong><span>${esc(feat.what)}</span><em>${feat.on ? 'Abrir' : 'Desactivada · Ajustes'}</em></a>`;
    }).join('');
    const count = data.features.filter(f => f.on).length;
    return `${head('Plus', `${count} de ${data.features.length} funciones activas. Cada una se apaga en Ajustes.`)}${tabs()}${alert()}<div class="plus-cards">${cards}<a class="plus-card" href="${esc(href('/plus/ajustes'))}" data-route="/plus/ajustes"><strong>Ajustes</strong><span>Activa o desactiva cada función por separado.</span><em>Abrir</em></a></div>
      <section class="plus-section"><div class="section-title">Activas sin página propia</div><ul class="plus-list">${data.features.filter(f => f.on && !PAGES.some(([, , p]) => p === f.id)).map(f => `<li><strong>${esc(f.name)}</strong><span>${esc(f.what)}</span></li>`).join('') || '<li><span>Ninguna.</span></li>'}</ul></section>`;
  }

  function settings() {
    let group = '';
    const rows = data.features.map(f => {
      const title = f.group !== group ? `<div class="section-title plus-group">${esc(group = f.group)}</div>` : '';
      const blocked = f.saved && !f.on ? `<span class="plus-blocked">Necesita: ${esc(f.blocked.map(b => data.features.find(x => x.id === b)?.name).join(', '))}</span>` : '';
      return `${title}<label class="plus-switch-row"><span class="plus-switch-copy"><strong>${esc(f.name)}</strong><span>${esc(f.what)}</span>${blocked}</span><input type="checkbox" role="switch" data-plus-feature="${esc(f.id)}" ${f.saved ? 'checked' : ''} aria-label="${esc(f.name)}"><i class="plus-switch" aria-hidden="true"></i></label>`;
    }).join('');
    return `${head('Ajustes', 'Cada función se activa o desactiva por separado. Lo apagado no se usa, ni en el workspace ni en el chat.')}${tabs()}${alert()}<div class="plus-switches">${rows}</div><p class="tiny plus-foot">Se guarda en workspace/library/plus/features.json. El agente lo lee antes de usar cada función.</p>`;
  }

  function previewPage() {
    if (!on('livePreview')) return off('livePreview', 'Vista previa');
    const s = data.studio;
    const studio = `<section class="plus-panel"><div><strong>Remotion Studio</strong><p class="tiny">Todos tus reels con recarga en vivo: cambias una escena y la ves al momento. En el ordenador.</p></div>${s ? `<div class="button-row"><a class="btn primary" href="${esc(s.url)}" target="_blank" rel="noopener">Abrir Studio</a>${btn('Parar', 'stop-studio', 'ghost small-btn')}</div>` : btn('Arrancar Studio', 'studio', 'primary')}</section>`;
    const rows = data.reels.map(r => {
      const d = r.draft;
      const status = d?.state === 'running' ? `<div class="plus-job"><span class="tiny">Borrador ${n(d.progress)} %</span>${bar(d.progress)}</div>`
        : d?.state === 'done' ? `<video class="plus-video" src="/media/${esc(d.file)}?v=${esc(d.finishedAt)}" controls playsinline preload="metadata"></video>`
        : d?.state === 'failed' ? `<p class="inline-alert">${esc(d.error || 'El borrador falló.')}</p>` : '';
      return `<article class="plus-reel"><div class="plus-reel-head"><div><strong>${esc(r.slug)}</strong><span class="tiny">${r.seconds ? `${n(Math.round(r.seconds))} s` : ''}${r.mock ? ' · sin voz (tiempos simulados)' : ''}${r.templates ? ' · plantillas' : ''}</span></div>${d?.state === 'running' ? '' : btn(d?.state === 'done' ? 'Rehacer borrador' : 'Borrador rápido', 'draft:' + r.slug, 'small-btn')}</div>${status}</article>`;
    }).join('');
    return `${head('Vista previa', 'Mira un reel antes del render final. El borrador sale a media resolución en menos de un minuto y se ve también en el móvil.')}${tabs()}${alert()}${studio}<div class="section-title">Tus reels</div><div class="plus-reels">${rows || '<p class="muted">Todavía no hay reels alineados.</p>'}</div>`;
  }

  function renderPage() {
    if (!on('renderQueue')) return off('renderQueue', 'Render en paralelo');
    const q = data.queue;
    const jobs = q ? `<section class="plus-panel plus-queue"><div><strong>${q.state === 'running' ? 'Renderizando' : q.state === 'done' ? 'Listo y comprobado' : 'No terminó'}</strong><p class="tiny">${esc(q.project || '')} · ${when(q.startedAt)}${q.cloud ? ' · en la nube' : ''}${q.tests?.ran ? (q.tests.ok ? ' · tests del motor: bien' : ' · tests del motor: fallan') : ''}</p>${q.error ? `<p class="inline-alert">${esc(q.error)}</p>` : ''}</div><ul class="plus-list">${(q.jobs || []).map(j => `<li><strong>${esc(j.slug)}</strong><span>${esc({waiting: 'En cola', rendering: 'Renderizando', rendered: 'Comprobando', ready: 'Listo', failed: 'Falló'}[j.state] || j.state)}${j.error ? ` · ${esc(j.error)}` : ''}${j.check?.length ? ` · ${esc(j.check.join(' / '))}` : ''}</span>${j.state === 'rendering' ? bar(j.progress) : ''}${j.out ? `<code class="tiny">${esc(j.out)}</code>` : ''}</li>`).join('')}</ul></section>` : '';
    const cloud = data.cloud ? `<section class="plus-panel"><div><strong>Nube (AWS Lambda)</strong><p class="tiny">${data.cloud.ready ? `Lista, región ${esc(data.cloud.region)}.` : esc('Falta: ' + data.cloud.missing.join('; '))}</p></div></section>` : '';
    const projects = data.projects.map(p => `<article class="plus-reel"><div class="plus-reel-head"><div><strong>${esc(p.id)}</strong><span class="tiny">${esc(p.openings.join(', '))}</span></div>${btn(`Renderizar ${p.openings.length === 1 ? 'el reel' : `las ${p.openings.length} aperturas`}`, 'queue:' + p.id, 'small-btn', q?.state === 'running' ? 'disabled' : '')}</div></article>`).join('');
    return `${head('Render en paralelo', 'Las aperturas de un reel se renderizan a la vez y cada una pasa sus comprobaciones antes de darse por lista.')}${tabs()}${alert()}${jobs}${cloud}<div class="section-title">Proyectos con reels alineados</div><div class="plus-reels">${projects || '<p class="muted">Aún no hay ningún proyecto con la voz alineada.</p>'}</div>`;
  }

  function hooksPage() {
    if (!on('hookMetrics')) return off('hookMetrics', 'Métricas de ganchos');
    const h = data.hooks, s = h.stats;
    const moveOptions = v => Object.entries(h.moves).map(([id, name]) => `<option value="${esc(id)}" ${id === v ? 'selected' : ''}>${esc(name)}</option>`).join('');
    const table = s.moves.length ? `<div class="plus-table-wrap"><table class="plus-table"><thead><tr><th>Tipo de gancho</th><th>Publicados</th><th>Visualizaciones</th><th>Frente a tu mediana</th><th>Retención 3 s</th></tr></thead><tbody>${s.moves.map(m => `<tr><td>${esc(m.name)}</td><td>${m.posted}</td><td>${n(m.views)}</td><td>${m.lift === null ? '—' : n(m.lift) + 'x'}</td><td>${m.hold3s === null ? '—' : n(m.hold3s) + ' %'}</td></tr>`).join('')}</tbody></table></div>${s.posted < 6 ? '<p class="tiny">Con menos de 6 ganchos publicados es una pista, no una regla.</p>' : ''}` : '<p class="muted">Cuando apuntes las cifras de tus ganchos publicados, aquí verás qué tipo te funciona mejor.</p>';
    const done = new Set(h.hooks.map(x => x.project));
    const register = data.projects.filter(p => !done.has(p.id));
    const cards = h.hooks.slice().reverse().map(x => `<form class="plus-hook" data-plus-hook="${esc(x.id)}"><div class="plus-hook-head"><strong>Gancho ${x.n} · ${esc(x.project)}</strong>${x.video ? `<a class="tiny" href="/media/${esc(x.video)}" target="_blank" rel="noopener">Ver vídeo</a>` : ''}</div><p class="plus-hook-text">${esc(x.text)}</p>
      <div class="plus-hook-grid"><label class="field"><span>Tipo</span><select name="move">${moveOptions(x.move)}</select></label><label class="field"><span>Publicado</span><input type="date" name="posted" value="${esc(x.posted || '')}"></label>${Object.entries(h.metrics).map(([k, name]) => `<label class="field"><span>${esc(name)}</span><input type="number" min="0" step="any" inputmode="decimal" name="m:${esc(k)}" value="${x.metrics?.[k] ?? ''}"></label>`).join('')}</div>
      <div class="button-row"><button class="btn small-btn primary" type="submit">Guardar cifras</button></div></form>`).join('');
    return `${head('Métricas de ganchos', 'Apunta lo que hizo cada gancho publicado. El siguiente guion da más peso a los tipos de gancho que mejor te funcionan.')}${tabs()}${alert()}<section class="plus-section">${table}</section>
      ${register.length ? `<section class="plus-panel"><div><strong>Registrar un vídeo</strong><p class="tiny">Crea una ficha por cada gancho del vídeo.</p></div><form class="plus-inline" data-plus-register><select name="project" aria-label="Proyecto">${register.map(p => `<option>${esc(p.id)}</option>`).join('')}</select><button class="btn small-btn" type="submit">Registrar</button></form></section>` : ''}
      <div class="plus-hooks">${cards || '<p class="muted">Todavía no hay ganchos registrados. El agente los registra al entregar cada vídeo, o regístralo aquí.</p>'}</div>`;
  }

  function ideasPage() {
    if (!on('ideaBank')) return off('ideaBank', 'Banco de ideas');
    const i = data.ideas, last = i.last;
    const state = last?.state === 'running' ? `Buscando ideas desde ${when(last.startedAt)}… tarda unos minutos.` : last?.state === 'done' ? `Última búsqueda: ${when(last.finishedAt)}, ${last.count} ideas.` : last?.state === 'failed' ? `La última búsqueda falló: ${last.error}` : 'Aún no se ha buscado ninguna.';
    const cards = i.latest.map((idea, k) => `<article class="plus-idea"><div class="plus-idea-head"><span class="plus-rank">${k + 1}</span><strong>${esc(idea.title)}</strong></div>${idea.lane ? `<span class="tiny">${esc(idea.lane)}</span>` : ''}<p>${esc(idea.story)}</p>${idea.draw ? `<p class="tiny">Se dibuja: ${esc(idea.draw)}</p>` : ''}<div class="plus-sources">${idea.sources.map(u => `<a class="tiny" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(new URL(u).hostname)}</a>`).join('')}</div>${btn('Copiar prompt de investigación', 'idea:' + k, 'small-btn')}</article>`).join('');
    return `${head('Banco de ideas', i.scheduled ? 'Cada lunes a las 9:00 tu agente busca 30 ideas con fuentes. El Mac tiene que estar encendido.' : 'La búsqueda semanal no está programada en este Mac.')}${tabs()}${alert()}<section class="plus-panel"><div><strong>${esc(state)}</strong><p class="tiny">Cada búsqueda gasta uso de Claude.</p></div>${last?.state === 'running' ? '' : btn('Buscar ahora', 'ideas-run', 'primary')}</section>
      ${i.files.length ? `<div class="section-title">${esc(i.files[0].split('/').pop())}</div>` : ''}<div class="plus-ideas">${cards || '<p class="muted">Las ideas aparecerán aquí.</p>'}</div>
      ${i.files.length > 1 ? `<div class="section-title">Semanas anteriores</div><ul class="plus-list">${i.files.slice(1).map(f => `<li><a href="${esc(href('/files?file=' + encodeURIComponent(f)))}" data-route="${esc('/files?file=' + encodeURIComponent(f))}">${esc(f.split('/').pop())}</a></li>`).join('')}</ul>` : ''}`;
  }

  function mobilePage() {
    if (!on('mobileAccess')) return off('mobileAccess', 'Acceso desde el móvil');
    const m = data.mobile;
    if (!m.on) return `${head('Móvil', 'Arrancando el acceso…')}${tabs()}${alert()}`;
    const lan = m.lan ? `<section class="plus-panel plus-qr"><div class="plus-qr-code">${m.qr}</div><div><strong>En casa, con la misma wifi</strong><p class="tiny">Escanea el código con la cámara del móvil. Ese enlace es privado: quien lo tenga entra en tu workspace.</p><div class="button-row">${btn('Copiar enlace', 'copy-lan', 'small-btn')}${btn('Cambiar el enlace', 'new-link', 'ghost small-btn')}</div></div></section>` : '<p class="inline-alert">Este Mac no tiene red local ahora mismo.</p>';
    const tunnel = m.tunnel ? (m.tunnel === 'starting' ? `<section class="plus-panel"><div><strong>Abriendo el enlace de fuera de casa…</strong></div></section>` : `<section class="plus-panel plus-qr"><div class="plus-qr-code">${m.qrTunnel}</div><div><strong>Fuera de casa</strong><p class="tiny">Enlace temporal por Cloudflare. Funciona mientras el Mac y el workspace estén encendidos.</p><div class="button-row">${btn('Copiar enlace', 'copy-tunnel', 'small-btn')}${btn('Cerrar', 'stop-tunnel', 'ghost small-btn')}</div></div></section>`)
      : `<section class="plus-panel"><div><strong>Fuera de casa</strong><p class="tiny">Abre un enlace temporal por Cloudflare, protegido por el mismo código privado.</p></div>${btn('Abrir enlace', 'tunnel', 'small-btn')}</section>`;
    return `${head('Móvil', 'Tu workspace en el móvil: ver borradores y vídeos, apuntar cifras, copiar prompts. Renderizar y crear siguen en el Mac.')}${tabs()}${alert()}${lan}${tunnel}<p class="tiny plus-foot">Para hablar con el agente desde el móvil, usa la app de Claude: esta sesión del Mac se puede seguir desde allí.</p>`;
  }

  function paint() {
    if (!data) { if (error) root.innerHTML = `${alert()}${btn('Reintentar', 'reload', 'primary')}`; return; }
    const html = page === '' ? hub() : page === 'ajustes' ? settings() : page === 'vista-previa' ? previewPage() : page === 'render' ? renderPage() : page === 'ganchos' ? hooksPage() : page === 'ideas' ? ideasPage() : page === 'movil' ? mobilePage() : `${head('Esta página no existe')}${tabs()}`;
    const y = scrollY;
    const playing = Array.from(root.querySelectorAll('video')).filter(v => !v.paused);
    if (playing.length) { const keep = new Map(playing.map(v => [v.getAttribute('src'), v])); root.innerHTML = html; root.querySelectorAll('video').forEach(v => { const old = keep.get(v.getAttribute('src')); if (old) v.replaceWith(old); }); }
    else root.innerHTML = html;
    scrollTo(0, y);
    const title = root.querySelector('h1')?.textContent || 'Plus';
    const crumb = document.querySelector('#crumb');
    if (crumb) crumb.textContent = 'Plus';
    document.title = `${title} / Keyframes`;
  }

  async function onClick(e) {
    const a = e.target.closest('[data-plus-action]');
    if (!a || !root.contains(a)) return;
    e.preventDefault();
    const [cmd, arg] = a.dataset.plusAction.split(/:(.*)/s);
    if (cmd === 'reload') return load();
    if (cmd === 'studio') return act('POST', '/api/plus/preview', {action: 'studio'}, 'Studio en marcha.');
    if (cmd === 'stop-studio') return act('POST', '/api/plus/preview', {action: 'stop-studio'});
    if (cmd === 'draft') return act('POST', '/api/plus/preview', {slug: arg}, 'Borrador en marcha.');
    if (cmd === 'queue') return act('POST', '/api/plus/queue', {project: arg}, 'Render en marcha.');
    if (cmd === 'ideas-run') return act('POST', '/api/plus/ideas', {action: 'run'}, 'Buscando ideas.');
    if (cmd === 'tunnel') return act('POST', '/api/plus/mobile', {action: 'tunnel'});
    if (cmd === 'stop-tunnel') return act('POST', '/api/plus/mobile', {action: 'stop-tunnel'});
    if (cmd === 'new-link') return act('POST', '/api/plus/mobile', {action: 'new-link'}, 'El enlace anterior ya no sirve.');
    if (cmd === 'copy-lan') return copy(data.mobile.lan, 'Enlace copiado.', {literal: true});
    if (cmd === 'copy-tunnel') return copy(data.mobile.tunnel, 'Enlace copiado.', {literal: true});
    if (cmd === 'idea') {
      const idea = data.ideas.latest[Number(arg)];
      const notes = [idea.story, idea.draw ? `Qué se dibuja: ${idea.draw}` : '', ...idea.sources].filter(Boolean).join('\n');
      return copy(fullVisualResearchPrompt({fvSubject: idea.title, fvNotes: notes}));
    }
  }
  async function onChange(e) {
    const el = e.target;
    if (!el.dataset.plusFeature) return;
    el.disabled = true;
    await act('PUT', '/api/plus/features', {id: el.dataset.plusFeature, on: el.checked}, el.checked ? 'Activada.' : 'Desactivada.');
  }
  async function onSubmit(e) {
    const form = e.target;
    if (form.dataset.plusRegister !== undefined) { e.preventDefault(); return act('POST', '/api/plus/hooks', {project: form.project.value}, 'Ganchos registrados.'); }
    if (!form.dataset.plusHook) return;
    e.preventDefault();
    const metrics = {};
    for (const input of form.querySelectorAll('input[name^="m:"]')) metrics[input.name.slice(2)] = input.value === '' ? null : Number(input.value);
    return act('PUT', '/api/plus/hooks', {id: form.dataset.plusHook, move: form.move.value, posted: form.posted.value, metrics}, 'Cifras guardadas.');
  }
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('submit', onSubmit);
  load().then(schedule);
  return {destroy() { dead = true; clearTimeout(timer); root.removeEventListener('click', onClick); root.removeEventListener('change', onChange); root.removeEventListener('submit', onSubmit); }};
}
