// Crear en grupo (/app/crear/:id): el organizador fija plantilla, tema y tono; cada miembro aporta sus diapositivas
// (escribiendo o dictando) y su tiempo. Al generar, todas salen con la misma plantilla y cada una asignada a su autor,
// así el ensayo por presentador y el global funcionan sin más.
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Mic, Share2, Trash2, Pencil, Wand2, ExternalLink, ChevronLeft } from 'lucide-react';
import { AppNav } from './Dashboard.jsx';
import { ShareModal, Chip } from './Group.jsx';
import { useAuth, userName } from './supabase.js';
import { getDeck, updateDeck, subscribeDeck, addPart, updatePart, deletePart, deleteDeck } from './store.js';
import { fmt } from './lib.js';
import TEMPLATES from './templates/slides.json';

// Dictado con la Web Speech API del navegador (Chrome, Edge, Safari). null si no está disponible.
function useDictation(onText) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => () => rec.current?.stop(), []);
  if (!SR) return null;
  const toggle = () => {
    if (on) return rec.current?.stop();
    const r = new SR();
    r.lang = 'es-ES'; r.continuous = true;
    r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim()); };
    r.onend = r.onerror = () => setOn(false);
    r.start(); rec.current = r; setOn(true);
  };
  return { on, toggle };
}

function PartForm({ initial = '', seconds = 60, submit, onCancel, label }) {
  const [text, setText] = useState(initial);
  const [sec, setSec] = useState(seconds);
  const [busy, setBusy] = useState(false);
  const dict = useDictation((chunk) => setText((t) => (t ? `${t} ${chunk}` : chunk)));
  return (
    <form className="part-form" onSubmit={async (e) => { e.preventDefault(); if (!text.trim()) return; setBusy(true); try { await submit({ notes: text.trim(), seconds: Math.min(600, Math.max(5, +sec || 60)) }); if (!initial) setText(''); } finally { setBusy(false); } }}>
      <textarea className="text-input" rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={3000}
        placeholder="Qué quieres contar en esta diapositiva: la idea, los datos, un ejemplo… Escríbelo como lo dirías." aria-label="Contenido de la diapositiva" />
      <div className="row">
        {dict && <button type="button" className={`btn ghost small ${dict.on ? 'rec' : ''}`} onClick={dict.toggle} aria-pressed={dict.on}><Mic size={14} /> {dict.on ? 'Escuchando… (parar)' : 'Dictar'}</button>}
        <label className="inline small">Tiempo <input type="number" min="5" max="600" value={sec} onChange={(e) => setSec(e.target.value)} aria-label="Segundos" /> s</label>
        <button className="btn primary small" disabled={busy || !text.trim()}>{busy ? 'Guardando…' : label}</button>
        {onCancel && <button type="button" className="btn ghost small" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}

function Brief({ deck, onSave }) {
  const d = deck.draft;
  const field = (k, label, props = {}) => (
    <label>{label}{deck.isOwner
      ? <input className="text-input" defaultValue={d[k] || ''} onBlur={(e) => e.target.value !== (d[k] || '') && onSave({ draft: { ...d, [k]: e.target.value.trim() } })} {...props} />
      : <span className="brief-val">{d[k] || '—'}</span>}</label>
  );
  return (
    <section className="card brief">
      <h3>El encargo</h3>
      <p className="muted small">{deck.isOwner ? 'Lo que defines aquí lo comparte todo el grupo: así todas las diapositivas salen con el mismo tono.' : 'Lo define quien organiza la presentación.'}</p>
      {field('topic', 'Tema', { maxLength: 500 })}
      {field('audience', 'Audiencia', { maxLength: 200, placeholder: 'Tribunal, clase, clientes…' })}
      {field('tone', 'Tono', { maxLength: 200, placeholder: 'Formal y cercano, divulgativo, inspirador…' })}
      <label>Duración total{deck.isOwner
        ? <span className="inline"><input type="number" min="1" max="240" defaultValue={deck.targetMinutes} onBlur={(e) => +e.target.value !== deck.targetMinutes && onSave({ targetMinutes: Math.max(1, +e.target.value || 10) })} /> min</span>
        : <span className="brief-val">{deck.targetMinutes} min</span>}</label>
    </section>
  );
}

export default function Draft() {
  const { id } = useParams();
  const auth = useAuth();
  const nav = useNavigate();
  const [deck, setDeck] = useState(null);
  const [share, setShare] = useState(false);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const reload = () => getDeck(id).then((d) => (!d ? nav('/app/crear') : !d.draft ? nav(`/app/deck/${id}`, { replace: true }) : setDeck(d))).catch((e) => setErr(e.message));
  useEffect(() => { if (auth.user) reload(); }, [id, auth.user?.id]);
  useEffect(() => { let off = () => {}; subscribeDeck(id, () => reload()).then((f) => { off = f; }); return () => off(); }, [id]);
  if (auth.ready && !auth.user) return <Navigate to="/login" replace />;
  if (!deck) return <div className="app"><AppNav /><main className="wrap">{err ? <p className="err">{err}</p> : <p className="muted">Cargando…</p>}</main></div>;

  const me = auth.user.id;
  const run = async (fn) => { setErr(''); try { await fn(); await reload(); } catch (e) { setErr(e.message); } };
  const t = TEMPLATES.find((x) => x.id === deck.draft.templateId);
  const parts = [...deck._rows].sort((a, b) => a - b).map((idx) => ({ idx, text: deck.notes[idx], sec: deck.plan[idx] || 0, pid: deck.presenterOf[idx] }));
  const mine = (p) => deck.isOwner || deck.presenters.find((x) => x.id === p.pid)?.user_id === me;
  const total = parts.reduce((a, p) => a + p.sec, 0), target = deck.targetMinutes * 60;
  const people = deck.presenters.map((pr) => ({ ...pr, n: parts.filter((p) => p.pid === pr.id).length, sec: parts.filter((p) => p.pid === pr.id).reduce((a, p) => a + p.sec, 0) })).filter((p) => p.n);
  const generate = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        templateId: deck.draft.templateId, topic: deck.draft.topic, audience: deck.draft.audience, tone: deck.draft.tone, minutes: deck.targetMinutes, slides: parts.length,
        parts: parts.map((p) => ({ presenter: deck.presenters.find((x) => x.id === p.pid)?.name || 'Sin asignar', text: p.text, seconds: p.sec })),
      }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.error || `Error ${r.status}`);
      // ponytail: al conectar la API, out.slides → PDF + notas en la misma presentación, presenterOf por aporte, y quitar data.draft.
      setMsg('Generada.');
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="app">
      <AppNav />
      <main className="wrap draft">
        <Link to="/app/crear" className="link-btn small"><ChevronLeft size={14} /> Crear presentación</Link>
        <div className="row between">
          <div>
            <span className="eyebrow">Presentación en grupo · borrador</span>
            {deck.isOwner
              ? <input className="draft-title" defaultValue={deck.title} maxLength={120} aria-label="Título" onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== deck.title && run(() => updateDeck(id, { title: e.target.value.trim() }))} />
              : <h1>{deck.title}</h1>}
          </div>
          <button className="btn ghost" onClick={() => setShare(true)}><Share2 size={15} /> {deck.isOwner ? 'Invitar al grupo' : `Grupo (${deck.members.length})`}</button>
        </div>

        <div className="draft-grid">
          <div className="draft-col">
            {t && (
              <section className="card draft-tpl">
                <img src={t.preview} alt="" />
                <div>
                  <small className="muted">Plantilla común</small>
                  <b>{t.title}</b>
                  {deck.isOwner && (
                    <select value={t.id} onChange={(e) => run(() => updateDeck(id, { draft: { ...deck.draft, templateId: e.target.value } }))} aria-label="Cambiar plantilla">
                      {TEMPLATES.map((x) => <option key={x.id} value={x.id}>{x.category} · {x.title}</option>)}
                    </select>
                  )}
                  <a className="link-btn small" href={t.template} target="_blank" rel="noopener"><ExternalLink size={12} /> Ver plantilla</a>
                </div>
              </section>
            )}
            <Brief deck={deck} onSave={(patch) => run(() => updateDeck(id, patch))} />
            <section className="card">
              <h3>Reparto</h3>
              <div className="kpi-line">
                <span>{fmt(total * 1000)} de {fmt(target * 1000)} · {parts.length} diapositiva{parts.length === 1 ? '' : 's'}</span>
                <span className="bar"><i style={{ width: `${Math.min(100, (total / target) * 100)}%`, background: total > target ? '#c43c32' : 'var(--plum)' }} /></span>
              </div>
              {total > target && <p className="err small">Os pasáis por {fmt((total - target) * 1000)}. Recortad algún aporte.</p>}
              <ul className="p-summary">{people.map((p) => <li key={p.id}><Chip deck={deck} id={p.id} /><span className="muted small">{p.n} diap. · {fmt(p.sec * 1000)}</span></li>)}</ul>
              {deck.isOwner && (
                <>
                  <button className="btn primary" disabled={busy || !parts.length || !deck.draft.topic} onClick={generate}><Wand2 size={16} /> {busy ? 'Generando…' : 'Generar presentación'}</button>
                  {!deck.draft.topic && <p className="muted small">Escribe el tema para poder generar.</p>}
                  {msg && <p className="small">{msg}</p>}
                  <button className="link-btn small danger" onClick={() => confirm('¿Borrar este borrador y todos los aportes?') && run(async () => { await deleteDeck(id); nav('/app/crear'); })}>Borrar borrador</button>
                </>
              )}
            </section>
          </div>

          <div className="draft-col">
            <section className="card">
              <h3>Añade tu diapositiva</h3>
              <p className="muted small">Cuenta tu parte con tus palabras. Al generar, se convierte en diapositivas con la plantilla común y en tu guion para el teleprompter.</p>
              <PartForm label="Añadir" submit={(v) => run(() => addPart(deck, me, userName(auth.user), v))} />
            </section>
            <section className="parts">
              {parts.length === 0 && <p className="card muted">Todavía no hay aportes. {deck.isOwner && 'Invita al grupo para que cada uno añada su parte.'}</p>}
              {parts.map((p, n) => (
                <article key={p.idx} className="card part">
                  <div className="row between">
                    <span className="row"><b className="part-n">{n + 1}</b><Chip deck={deck} id={p.pid} /></span>
                    <span className="row small muted">{fmt(p.sec * 1000)}
                      {mine(p) && editing !== p.idx && <>
                        <button className="icon-btn" aria-label="Editar aporte" onClick={() => setEditing(p.idx)}><Pencil size={13} /></button>
                        <button className="icon-btn" aria-label="Borrar aporte" onClick={() => confirm('¿Borrar este aporte?') && run(() => deletePart(id, p.idx))}><Trash2 size={13} /></button>
                      </>}
                    </span>
                  </div>
                  {editing === p.idx
                    ? <PartForm initial={p.text} seconds={p.sec} label="Guardar" onCancel={() => setEditing(null)} submit={(v) => run(async () => { await updatePart(id, p.idx, { notes: v.notes, plan_seconds: v.seconds }); setEditing(null); })} />
                    : <p className="part-text">{p.text}</p>}
                </article>
              ))}
            </section>
          </div>
        </div>
        {err && <p className="err">{err}</p>}
      </main>
      {share && <ShareModal deck={deck} onClose={() => setShare(false)} onChanged={reload} />}
    </div>
  );
}
