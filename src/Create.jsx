// Crear presentación desde una plantilla. Galería ordenada (3 columnas, filtro en desplegable) y, al elegir una,
// un pop-up con la plantilla en vivo a la izquierda y el encargo a la derecha.
// Catálogo: src/templates/slides.json (plantillas de Open Design · Comunidad · Slides, licencia MIT).
//   title/description/category en español para la interfaz; *_en y prompt tal cual vienen de la fuente.
//   template/preview → archivos estáticos en public/templates/<id>/ (con su LICENSE cuando la trae).
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Wand2, ExternalLink, Users, X, Search, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { AppNav } from './Dashboard.jsx';
import { useAuth } from './supabase.js';
import { listDrafts, createDraft, createDocDeck } from './store.js';
import { HtmlSlide, THEMES, STARTER, newSlide, newDoc } from './design.jsx';
import TEMPLATES from './templates/slides.json';

const CATS = [...new Set(TEMPLATES.map((t) => t.category))].sort((a, b) => a.localeCompare(b, 'es'));
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function useModal(onClose) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, []);
}

// Tema propio de TempoSlide: carrusel con sus diapositivas de ejemplo y «Usar plantilla» → editor.
const SAMPLES = STARTER.map(newSlide);
function ThemeModal({ t, onClose }) {
  const nav = useNavigate();
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useModal(onClose);
  const go = (i) => { const el = track.current?.children[i]; el && track.current.scrollTo({ left: el.offsetLeft - (track.current.clientWidth - el.clientWidth) / 2, behavior: 'smooth' }); };
  const onScroll = (e) => { const el = e.currentTarget; setAt(Math.round(el.scrollLeft / (el.children[0]?.clientWidth + 16 || 1))); };
  const use = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    try { nav(`/app/editor/${(await createDocDeck({ title: title.trim().slice(0, 120) || 'Presentación sin título', doc: newDoc(t.id) })).id}`); }
    catch (err) { setMsg(err.message); setBusy(false); }
  };
  return createPortal(
    <div className="modal-bg tpl-modal-bg" onClick={onClose}>
      <div className="tpl-modal" role="dialog" aria-modal="true" aria-label={t.name} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn tpl-close" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        <div className="tpl-stage theme-stage">
          <div className="carousel" ref={track} onScroll={onScroll}>
            {SAMPLES.map((s) => <div key={s.id}><HtmlSlide theme={{ id: t.id }} slide={s} /></div>)}
          </div>
          <div className="carousel-nav">
            <button className="icon-btn" onClick={() => go(Math.max(0, at - 1))} aria-label="Anterior"><ChevronLeft size={16} /></button>
            <span className="carousel-dots">{SAMPLES.map((s, i) => <button key={s.id} className={i === at ? 'on' : ''} onClick={() => go(i)} aria-label={`Diapositiva ${i + 1}`} />)}</span>
            <button className="icon-btn" onClick={() => go(Math.min(SAMPLES.length - 1, at + 1))} aria-label="Siguiente"><ChevronRight size={16} /></button>
          </div>
        </div>
        <form className="tpl-side" onSubmit={use}>
          <span className="eyebrow">TempoSlide · editable</span>
          <h2>{t.name}</h2>
          <p className="muted">{t.desc}</p>
          <p className="small muted">{SAMPLES.length} diapositivas de ejemplo. Cambias textos, imágenes, colores y fuentes en el editor, y escribes el guion de cada una para el teleprompter.</p>
          <label>Título de tu presentación<input className="text-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej.: Defensa del TFM" autoFocus /></label>
          <button className="btn primary full" disabled={busy}><Pencil size={16} /> {busy ? 'Creando…' : 'Usar plantilla'}</button>
          {msg && <p className="small err">{msg}</p>}
        </form>
      </div>
    </div>, document.body);
}

function TemplateModal({ t, onClose }) {
  const auth = useAuth();
  const nav = useNavigate();
  const [brief, setBrief] = useState({ topic: '', audience: '', minutes: 10, slides: 10 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setBrief({ ...brief, [k]: e.target.value });
  useModal(onClose);
  const generate = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateId: t.id, ...brief }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.error || `Error ${r.status}`);
      setMsg('Generada.'); // ponytail: al conectar la API, convertir out.slides en deck (PDF + notas) con createDeck
    } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  };
  const group = async () => {
    setBusy(true); setMsg('');
    try { nav(`/app/crear/${await createDraft({ title: brief.topic.trim().slice(0, 120) || t.title, minutes: brief.minutes, templateId: t.id, topic: brief.topic.trim(), audience: brief.audience.trim(), tone: '' })}`); }
    catch (err) { setMsg(err.message); setBusy(false); }
  };
  return createPortal(
    <div className="modal-bg tpl-modal-bg" onClick={onClose}>
      <div className="tpl-modal" role="dialog" aria-modal="true" aria-label={t.title} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn tpl-close" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        <div className="tpl-stage">
          {/* La plantilla en vivo: se navega con las flechas o haciendo clic dentro. Aislada (sandbox) del resto de la app. */}
          <iframe src={t.template} title={`Vista previa: ${t.title}`} sandbox="allow-scripts" loading="lazy" />
          <a className="btn glass small tpl-full" href={t.template} target="_blank" rel="noopener"><ExternalLink size={13} /> Pantalla completa</a>
        </div>
        <form className="tpl-side" onSubmit={generate}>
          <span className="eyebrow">{t.category}</span>
          <h2>{t.title}</h2>
          <p className="muted">{t.description}</p>
          <label>¿De qué trata tu presentación?<textarea className="text-input" rows={3} required value={brief.topic} onChange={set('topic')} placeholder="Ej.: Defensa de mi TFM sobre energías renovables en zonas rurales" autoFocus /></label>
          <label>¿Para quién?<input className="text-input" value={brief.audience} onChange={set('audience')} placeholder="Tribunal, clientes, clase…" /></label>
          <div className="tpl-nums">
            <label>Minutos<input className="text-input" type="number" min="1" max="120" value={brief.minutes} onChange={set('minutes')} /></label>
            <label>Diapositivas<input className="text-input" type="number" min="1" max="40" value={brief.slides} onChange={set('slides')} /></label>
          </div>
          <button className="btn primary full" disabled={busy}><Wand2 size={16} /> {busy ? 'Un momento…' : 'Generar presentación'}</button>
          <button type="button" className="btn ghost full" disabled={busy || !auth.user} onClick={group}><Users size={16} /> Crear en grupo</button>
          <small className="muted">En grupo: invitas a tu equipo y cada uno añade sus diapositivas con esta misma plantilla.</small>
          {msg && <p className="small">{msg}</p>}
          <small className="muted tpl-credit">Plantilla de {t.author} vía Open Design · licencia MIT</small>
        </form>
      </div>
    </div>, document.body);
}

export default function Create() {
  const auth = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [theme, setTheme] = useState(null);
  const [tab, setTab] = useState('todas');
  useEffect(() => { if (auth.user) listDrafts().then(setDrafts).catch(() => {}); }, [auth.user?.id]);
  const themes = tab === 'comunidad' || cat ? [] : THEMES.filter((t) => !q || norm(`${t.name} ${t.desc}`).includes(norm(q)));
  const shown = tab === 'tempo' ? [] : TEMPLATES.filter((t) => (!cat || t.category === cat) && (!q || norm(`${t.title} ${t.description} ${t.category}`).includes(norm(q))));
  return (
    <div className="app">
      <AppNav />
      <main className="wrap create">
        <div className="create-head">
          <div>
            <span className="eyebrow">Crear presentación</span>
            <h1>Elige una plantilla</h1>
            <p className="muted">Cuéntanos de qué va tu charla y la generamos con su guion para el teleprompter. Solo o en grupo.</p>
          </div>
        </div>
        {drafts.length > 0 && (
          <div className="card drafts">
            <h3><Users size={16} /> En grupo, en marcha</h3>
            <ul>{drafts.map((d) => <li key={d.id}><Link to={`/app/crear/${d.id}`}>{d.title}</Link> <small className="muted">{d.members.length} miembro{d.members.length === 1 ? '' : 's'} · {d._rows.length} aporte{d._rows.length === 1 ? '' : 's'}{d.isOwner ? ' · organizas tú' : ''}</small></li>)}</ul>
          </div>
        )}
        <div className="create-bar">
          <div className="seg">
            {[['todas', 'Todas'], ['tempo', 'Editables'], ['comunidad', 'Comunidad']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <div className="create-filters">
            <label className="search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" aria-label="Buscar plantilla" /></label>
            {tab !== 'tempo' && <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría">
              <option value="">Todas las categorías ({TEMPLATES.length})</option>
              {CATS.map((c) => <option key={c} value={c}>{c} ({TEMPLATES.filter((t) => t.category === c).length})</option>)}
            </select>}
          </div>
        </div>
        {themes.length + shown.length === 0 ? <p className="card muted">No hay plantillas con esa búsqueda.</p> : (
          <div className="tpl-grid">
            {themes.map((t) => (
              <button key={t.id} className="tpl" onClick={() => setTheme(t)}>
                <HtmlSlide theme={{ id: t.id }} slide={SAMPLES[0]} />
                <span className="tpl-meta"><b>{t.name}</b><small>TempoSlide · editable</small></span>
              </button>
            ))}
            {shown.map((t) => (
              <button key={t.id} className="tpl" onClick={() => setOpen(t)}>
                <img src={t.preview} alt="" loading="lazy" />
                <span className="tpl-meta"><b>{t.title}</b><small>{t.category}</small></span>
              </button>
            ))}
          </div>
        )}
      </main>
      {open && <TemplateModal t={open} onClose={() => setOpen(null)} />}
      {theme && <ThemeModal t={theme} onClose={() => setTheme(null)} />}
    </div>
  );
}
