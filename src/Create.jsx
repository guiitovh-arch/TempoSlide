// Crear presentación desde una plantilla: el usuario elige plantilla + escribe el encargo;
// el servidor arma el prompt final (plantilla.prompt + encargo) y lo pasa al proveedor de IA (/api/generate).
// Catálogo: src/templates/slides.json (80 plantillas de Open Design · Comunidad · Slides, licencia MIT).
//   title/description/category en español para la interfaz; *_en y prompt tal cual vienen de la fuente.
//   template/preview → archivos estáticos en public/templates/<id>/ (con su LICENSE cuando la trae).
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wand2, ExternalLink, Users } from 'lucide-react';
import { useAuth } from './supabase.js';
import { listDrafts, createDraft } from './store.js';
import { AppNav } from './Dashboard.jsx';
import TEMPLATES from './templates/slides.json';

export default function Create() {
  const auth = useAuth();
  const nav = useNavigate();
  const [drafts, setDrafts] = useState([]);
  useEffect(() => { if (auth.user) listDrafts().then(setDrafts).catch(() => {}); }, [auth.user?.id]);
  const [pick, setPick] = useState(null);
  const [cat, setCat] = useState('');
  const form = useRef(null);
  useEffect(() => { if (pick) form.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [pick]);
  const cats = [...new Set(TEMPLATES.map((t) => t.category))].sort((a, b) => a.localeCompare(b, 'es'));
  const shown = cat ? TEMPLATES.filter((t) => t.category === cat) : TEMPLATES;
  const [brief, setBrief] = useState({ topic: '', audience: '', minutes: 10, slides: 10 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setBrief({ ...brief, [k]: e.target.value });
  const group = async () => {
    if (!auth.user) return nav('/login');
    setBusy(true); setMsg('');
    try { nav(`/app/crear/${await createDraft({ title: brief.topic.trim().slice(0, 120) || pick.title, minutes: brief.minutes, templateId: pick.id, topic: brief.topic.trim(), audience: brief.audience.trim(), tone: '' })}`); }
    catch (err) { setMsg(err.message); setBusy(false); }
  };
  const generate = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateId: pick.id, ...brief }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.error || `Error ${r.status}`);
      setMsg('Generada.'); // ponytail: al conectar la API, convertir out.slides en deck (PDF + notas) con createDeck
    } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  };
  return (
    <div className="app">
      <AppNav />
      <main className="wrap">
        <span className="eyebrow">Crear presentación</span>
        <h1>Empieza desde una plantilla</h1>
        <p className="muted">Elige un estilo, cuéntanos de qué va tu charla y generamos las diapositivas con sus notas para el teleprompter. ¿Es un trabajo en grupo? Crea la presentación en grupo y cada uno añade su parte con el mismo estilo.</p>
        {drafts.length > 0 && (
          <div className="card drafts">
            <h3><Users size={16} /> Presentaciones en grupo en marcha</h3>
            <ul>{drafts.map((d) => <li key={d.id}><Link to={`/app/crear/${d.id}`}>{d.title}</Link> <small className="muted">{d.members.length} miembro{d.members.length === 1 ? '' : 's'} · {d._rows.length} aporte{d._rows.length === 1 ? '' : 's'}{d.isOwner ? ' · organizas tú' : ''}</small></li>)}</ul>
          </div>
        )}
        {TEMPLATES.length === 0 ? <p className="card muted">Aún no hay plantillas cargadas.</p> : (
          <>
          <div className="row tags tpl-cats">
            <button className={`tag ${!cat ? 'on' : ''}`} onClick={() => setCat('')}>Todas ({TEMPLATES.length})</button>
            {cats.map((c) => <button key={c} className={`tag ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="tpl-grid">
            {shown.map((t) => (
              <button key={t.id} className={`tpl card ${pick?.id === t.id ? 'on' : ''}`} onClick={() => setPick(t)} aria-pressed={pick?.id === t.id}>
                {t.preview ? <img src={t.preview} alt="" loading="lazy" /> : <span className="tpl-ph"><Wand2 size={22} /></span>}
                <b>{t.title}</b>
                {t.description && <small className="muted">{t.description}</small>}
              </button>
            ))}
          </div>
          </>
        )}
        {pick && (
          <form ref={form} className="card tpl-form" onSubmit={generate}>
            <div className="row between"><h3>{pick.title}</h3><a className="btn ghost small" href={pick.template} target="_blank" rel="noopener"><ExternalLink size={14} /> Ver plantilla</a></div>
            <small className="muted">Plantilla de {pick.author} vía Open Design · licencia MIT</small>
            <label>¿De qué trata tu presentación?<textarea className="text-input" rows={4} required value={brief.topic} onChange={set('topic')} placeholder="Ej.: Defensa de mi TFM sobre energías renovables en zonas rurales" /></label>
            <label>¿Para quién?<input className="text-input" value={brief.audience} onChange={set('audience')} placeholder="Tribunal académico, clientes, clase…" /></label>
            <div className="row">
              <label>Minutos<input className="text-input" type="number" min="1" max="120" value={brief.minutes} onChange={set('minutes')} /></label>
              <label>Diapositivas<input className="text-input" type="number" min="1" max="40" value={brief.slides} onChange={set('slides')} /></label>
            </div>
            <div className="row"><button className="btn primary" disabled={busy}><Wand2 size={16} /> {busy ? 'Un momento…' : 'Generar presentación'}</button>
              <button type="button" className="btn ghost" disabled={busy} onClick={group} title="Invita a tu grupo: cada uno añade sus diapositivas y todas salen con esta plantilla"><Users size={16} /> Crear en grupo</button>{msg && <span className="small">{msg}</span>}</div>
          </form>
        )}
      </main>
    </div>
  );
}
