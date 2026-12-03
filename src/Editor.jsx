// Editor de presentaciones creadas en TempoSlide (/app/editor/:id).
// Izquierda: miniaturas (arrastrar para ordenar) y «Añadir diapositiva». Centro: diapositivas apiladas.
// Derecha: Chat (IA) · Diseño (tema, 3 colores, 2 fuentes) · Contenido (campos de la diapositiva y su guion).
// Guarda solo, unos instantes después de cada cambio. Solo el propietario edita.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Plus, Copy, Trash2, ChevronUp, ChevronDown, X, Sparkles, Palette, Type, ImagePlus } from 'lucide-react';
import { getDeck, updateDeck } from './store.js';
import { forgetPdf } from './Slide.jsx';
import { HtmlSlide, THEMES, LAYOUTS, FONTS, newSlide, themeById, slideTheme, imageToDataUrl } from './design.jsx';

// Arrays por diapositiva que hay que reordenar junto a las diapositivas, con su valor por defecto.
const PER_SLIDE = { notes: '', plan: null, types: null, skipped: false, presenterOf: null };
const pickState = (d) => ({ title: d.title, doc: d.doc, ...Object.fromEntries(Object.keys(PER_SLIDE).map((k) => [k, d[k] || []])) });

function LayoutPicker({ theme, onPick, onClose }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
  return createPortal(
    <div className="modal-bg" onClick={onClose}>
      <div className="card layout-picker" role="dialog" aria-modal="true" aria-label="Añadir diapositiva" onClick={(e) => e.stopPropagation()}>
        <div className="row between"><h3>Añadir diapositiva</h3><button className="icon-btn" onClick={onClose} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="layout-grid">
          {Object.entries(LAYOUTS).map(([k, l]) => (
            <button key={k} onClick={() => onPick(k)}><HtmlSlide theme={theme} slide={newSlide(k)} /><span>{l.name}</span></button>
          ))}
        </div>
      </div>
    </div>, document.body);
}

function Field({ k, label, type, value, onChange }) {
  const file = useRef(null);
  if (type === 'image') return (
    <div className="ed-field">
      <span>{label}</span>
      {value && <img className="ed-img" src={value} alt="" />}
      <div className="row">
        <button type="button" className="btn ghost small" onClick={() => file.current.click()}><ImagePlus size={14} /> {value ? 'Cambiar' : 'Subir imagen'}</button>
        {value && <button type="button" className="btn ghost small danger" onClick={() => onChange('')}>Quitar</button>}
      </div>
      <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) onChange(await imageToDataUrl(f)); e.target.value = ''; }} />
    </div>
  );
  return (
    <label className="ed-field"><span>{label}</span>
      {type === 'text' ? <input className="text-input" value={value || ''} onChange={(e) => onChange(e.target.value)} />
        : <textarea className="text-input" rows={type === 'list' ? 4 : 2} value={value || ''} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

export default function Editor() {
  const { id } = useParams();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState('contenido');
  const [scope, setScope] = useState('slide'); // Diseño: cambia esta diapositiva o toda la presentación
  const [picker, setPicker] = useState(false);
  const [saved, setSaved] = useState('');
  const [chat, setChat] = useState({ text: '', msg: '', busy: false });
  const [drag, setDrag] = useState(null);
  const latest = useRef(null), timer = useRef(null), chain = useRef(Promise.resolve());
  const stack = useRef(null);

  useEffect(() => {
    getDeck(id).then((x) => {
      if (!x) return nav('/app');
      if (!x.doc || !x.isOwner) return nav(`/app/deck/${id}`, { replace: true });
      setD(pickState(x));
    });
  }, [id]);

  const flush = () => {
    clearTimeout(timer.current); timer.current = null;
    const next = latest.current; if (!next) return chain.current;
    latest.current = null;
    chain.current = chain.current.then(() => updateDeck(id, { ...next, slideCount: next.doc.slides.length }))
      .then(() => { forgetPdf(id); setSaved('Guardado ✓'); }, (e) => setSaved(e.message));
    return chain.current;
  };
  useEffect(() => () => { if (timer.current) flush(); }, []); // al salir, guardar lo pendiente
  const commit = (next) => {
    setD(next); setSaved('Guardando…');
    latest.current = next; clearTimeout(timer.current); timer.current = setTimeout(flush, 700);
  };

  if (!d) return <div className="app"><main className="wrap"><p className="muted">Cargando…</p></main></div>;
  const { doc } = d;
  const n = doc.slides.length;
  const cur = doc.slides[Math.min(sel, n - 1)];

  // Reordenar/añadir/borrar: `list` = [diapositiva, índice antiguo | null] en el nuevo orden.
  const restructure = (list, nextSel) => {
    const next = { ...d, doc: { ...doc, slides: list.map(([s]) => s) } };
    for (const [k, def] of Object.entries(PER_SLIDE)) next[k] = list.map(([, o]) => (o == null ? def : d[k][o] ?? def));
    commit(next); setSel(Math.max(0, Math.min(nextSel, list.length - 1)));
  };
  const indexed = doc.slides.map((s, i) => [s, i]);
  const add = (layout) => { const l = [...indexed]; l.splice(sel + 1, 0, [newSlide(layout), null]); restructure(l, sel + 1); setPicker(false); setTab('contenido'); };
  const dup = (i) => { const l = [...indexed]; l.splice(i + 1, 0, [{ ...doc.slides[i], id: newSlide('idea').id }, i]); restructure(l, i + 1); };
  const del = (i) => { if (n > 1) restructure(indexed.filter((_, j) => j !== i), i - (i === n - 1 ? 1 : 0)); };
  const move = (from, to) => { if (to < 0 || to >= n || from === to) return; const l = [...indexed]; const [x] = l.splice(from, 1); l.splice(to, 0, x); restructure(l, to); };
  const setFieldAt = (at, k, v) => commit({ ...d, doc: { ...doc, slides: doc.slides.map((s, i) => (i === at ? { ...s, f: { ...s.f, [k]: v } } : s)) } });
  const setField = (k, v) => setFieldAt(sel, k, v);
  const setLayout = (layout) => commit({ ...d, doc: { ...doc, slides: doc.slides.map((s, i) => (i === sel ? { ...s, layout } : s)) } });
  // Diseño por diapositiva (slide.theme) o para todas (doc.theme, y se quitan esos ajustes de cada diapositiva).
  const setTheme = (patch) => commit(scope === 'slide'
    ? { ...d, doc: { ...doc, slides: doc.slides.map((s, i) => (i === sel ? { ...s, theme: { ...s.theme, ...patch } } : s)) } }
    : { ...d, doc: { theme: { ...doc.theme, ...patch }, slides: doc.slides.map(({ theme, ...s }) => { const rest = Object.fromEntries(Object.entries(theme || {}).filter(([k]) => !(k in patch) && !('id' in patch))); return Object.keys(rest).length ? { ...s, theme: rest } : s; }) } });
  const pickTheme = (t) => setTheme({ id: t.id, bg: t.bg, ink: t.ink, accent: t.accent, display: t.display, body: t.body });
  const ownStyle = !!cur?.theme;
  const resetSlide = () => commit({ ...d, doc: { ...doc, slides: doc.slides.map(({ theme, ...s }, i) => (i === sel ? s : { ...s, ...(theme && { theme }) })) } });
  const eff = slideTheme(doc.theme, scope === 'slide' ? cur : null);
  const setNote = (v) => commit({ ...d, notes: Array.from({ length: n }, (_, i) => (i === sel ? v : d.notes[i] || '')) });
  const select = (i, scroll) => { setSel(i); if (scroll) stack.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const present = async () => { await flush(); nav(`/present/${id}?prompter=1`); };
  const ask = async (e) => {
    e.preventDefault();
    setChat({ ...chat, busy: true, msg: '' });
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'edit', instruction: chat.text, doc, slide: sel }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.error || `Error ${r.status}`);
      setChat({ text: '', msg: 'Hecho.', busy: false }); // ponytail: al conectar la API, aplicar out.doc con commit()
    } catch (err) { setChat((c) => ({ ...c, busy: false, msg: err.message })); }
  };

  return (
    <div className="editor">
      <header className="ed-top">
        <Link className="icon-btn" to={`/app/deck/${id}`} aria-label="Volver"><ArrowLeft size={16} /></Link>
        <input className="ed-title" value={d.title} onChange={(e) => commit({ ...d, title: e.target.value })} aria-label="Título" />
        <small className="muted ed-saved" aria-live="polite">{saved}</small>
        <button className="btn coral small" onClick={present}><Play size={14} /> Presentar</button>
      </header>

      <aside className="ed-thumbs">
        {doc.slides.map((s, i) => (
          <button key={s.id} className={`ed-thumb${i === sel ? ' on' : ''}${drag === i ? ' dragging' : ''}`} draggable
            onClick={() => select(i, true)} onDragStart={() => setDrag(i)} onDragEnd={() => setDrag(null)}
            onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag != null) move(drag, i); setDrag(null); }}
            aria-label={`Diapositiva ${i + 1}`}>
            <span className="ed-num">{i + 1}</span><span className="ed-mini"><HtmlSlide theme={doc.theme} slide={s} /></span>
          </button>
        ))}
        <button className="btn ghost small full" onClick={() => setPicker(true)}><Plus size={14} /> Añadir diapositiva</button>
      </aside>

      <main className="ed-stack" ref={stack}>
        {doc.slides.map((s, i) => (
          <div key={s.id} className={`ed-slide${i === sel ? ' on' : ''}`} onClick={() => { setSel(i); setTab('contenido'); }}>
            {i === sel && (
              <div className="ed-tools" onClick={(e) => e.stopPropagation()}>
                <span className="muted small">{i + 1}/{n} · {LAYOUTS[s.layout]?.name}</span>
                <button className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Subir"><ChevronUp size={15} /></button>
                <button className="icon-btn" onClick={() => move(i, i + 1)} disabled={i === n - 1} aria-label="Bajar"><ChevronDown size={15} /></button>
                <button className="icon-btn" onClick={() => dup(i)} aria-label="Duplicar"><Copy size={14} /></button>
                <button className="icon-btn" onClick={() => del(i)} disabled={n === 1} aria-label="Borrar"><Trash2 size={14} /></button>
              </div>
            )}
            <HtmlSlide theme={doc.theme} slide={s} onEdit={(k, v) => setFieldAt(i, k, v)} />
          </div>
        ))}
        <button className="ed-add" onClick={() => { setSel(n - 1); setPicker(true); }}><Plus size={16} /> Añadir diapositiva</button>
      </main>

      <aside className="ed-panel">
        <div className="seg">
          {[['chat', 'Chat'], ['diseno', 'Diseño'], ['contenido', 'Contenido']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>

        {tab === 'chat' && (
          <form className="ed-pane" onSubmit={ask}>
            <p className="muted small"><Sparkles size={14} /> Pide cambios con tus palabras: «haz la diapositiva {sel + 1} más corta», «añade una de cifras con estos datos»…</p>
            <textarea className="text-input" rows={5} required value={chat.text} onChange={(e) => setChat({ ...chat, text: e.target.value })} placeholder="¿Qué quieres cambiar?" />
            <button className="btn primary full" disabled={chat.busy}>{chat.busy ? 'Pensando…' : 'Enviar'}</button>
            {chat.msg && <p className="small">{chat.msg}</p>}
          </form>
        )}

        {tab === 'diseno' && (
          <div className="ed-pane">
            <div className="seg ed-scope">
              <button className={scope === 'slide' ? 'on' : ''} onClick={() => setScope('slide')}>Diapositiva {sel + 1}</button>
              <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>Todas</button>
            </div>
            {scope === 'slide' && ownStyle && <p className="small muted">Esta diapositiva tiene su propio estilo. <button className="link-btn" onClick={resetSlide}>Volver al de la presentación</button></p>}
            <h4>Tema</h4>
            <div className="ed-themes">
              {THEMES.map((t) => (
                <button key={t.id} className={eff.id === t.id ? 'on' : ''} onClick={() => pickTheme(t)} title={t.desc}>
                  <HtmlSlide theme={{ id: t.id }} slide={{ layout: 'idea', f: { title: 'Aa' } }} /><span>{t.name}</span>
                </button>
              ))}
            </div>
            <h4><Palette size={14} /> Colores</h4>
            <div className="ed-colors">
              {[['bg', 'Fondo'], ['ink', 'Texto'], ['accent', 'Acento']].map(([k, l]) => (
                <label key={k}><input type="color" value={eff[k]} onChange={(e) => setTheme({ [k]: e.target.value })} /><span>{l}</span></label>
              ))}
            </div>
            <h4><Type size={14} /> Fuentes</h4>
            {[['display', 'Títulos'], ['body', 'Texto']].map(([k, l]) => (
              <label key={k} className="ed-field"><span>{l}</span>
                <select className="text-input" value={eff[k]} onChange={(e) => setTheme({ [k]: e.target.value })} style={{ fontFamily: FONTS[eff[k]] }}>
                  {Object.keys(FONTS).map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </label>
            ))}
            <button className="link-btn small" onClick={() => pickTheme(themeById(eff.id))}>Restablecer colores del tema</button>
          </div>
        )}

        {tab === 'contenido' && cur && (
          <div className="ed-pane">
            <label className="ed-field"><span>Diseño de la diapositiva {sel + 1}</span>
              <select className="text-input" value={cur.layout} onChange={(e) => setLayout(e.target.value)}>
                {Object.entries(LAYOUTS).map(([k, l]) => <option key={k} value={k}>{l.name}</option>)}
              </select>
            </label>
            <p className="small muted">También puedes hacer clic en cualquier texto de la diapositiva y escribir encima.</p>
            {LAYOUTS[cur.layout].fields.map(([k, label, type]) => <Field key={`${cur.id}-${k}`} k={k} label={label} type={type} value={cur.f?.[k]} onChange={(v) => setField(k, v)} />)}
            {cur.layout === 'imagen' && cur.f?.img && (
              <label className="ed-field"><span>Zoom de la imagen · arrástrala en la diapositiva para encuadrarla</span>
                <input type="range" min="1" max="2.5" step="0.05" value={cur.f.imgZoom || 1} onChange={(e) => setField('imgZoom', +e.target.value)} />
              </label>
            )}
            <label className="ed-field ed-notes"><span>Guion para el teleprompter</span>
              <textarea className="text-input" rows={6} value={d.notes[sel] || ''} onChange={(e) => setNote(e.target.value)} placeholder="Lo que dirás en esta diapositiva…" />
            </label>
          </div>
        )}
      </aside>

      {picker && <LayoutPicker theme={doc.theme} onPick={add} onClose={() => setPicker(false)} />}
    </div>
  );
}
