import { useRef } from 'react';
// Presentaciones editables de TempoSlide: temas (3 colores + 2 fuentes + adorno) y diseños de diapositiva con campos.
// Una presentación editable guarda en decks.data.doc = { theme: { id, bg, ink, accent, display, body }, slides: [{ id, layout, f: {campo: valor} }] }.
// Las diapositivas se dibujan en HTML con unidades cqw (relativas al ancho): se ven igual en miniatura y en pantalla completa.

export const FONTS = {
  'Bricolage Grotesque': "'Bricolage Grotesque', system-ui, sans-serif",
  'Host Grotesk': "'Host Grotesk', system-ui, sans-serif",
  'Schibsted Grotesk': "'Schibsted Grotesk', system-ui, sans-serif",
  'Epilogue': "'Epilogue', system-ui, sans-serif",
  'Unbounded': "'Unbounded', system-ui, sans-serif",
  'Gloock': "'Gloock', Georgia, serif",
  'Young Serif': "'Young Serif', Georgia, serif",
  'Fraunces': "'Fraunces', Georgia, serif",
  'DM Serif Display': "'DM Serif Display', Georgia, serif",
  'Space Grotesk': "'Space Grotesk', system-ui, sans-serif",
  'Archivo Black': "'Archivo Black', system-ui, sans-serif",
  'Manrope': "'Manrope', system-ui, sans-serif",
  'Inter': "'Inter', system-ui, sans-serif",
  'Kalam': "'Kalam', cursive",
  'JetBrains Mono': "'JetBrains Mono', ui-monospace, monospace",
};

export const THEMES = [
  { id: 'granada', name: 'Granada', desc: 'Fondo claro y una franja que cae del rosa al rojo y al morado noche. Elegante y con carácter.', bg: '#ECE8E9', ink: '#111327', accent: '#E8384F', display: 'Host Grotesk', body: 'Host Grotesk', orn: 'band', light: true, grad: [['#DCD7D8', 0], ['#F44F62', 42], ['#382442', 63], ['#111327', 100]] },
  { id: 'atardecer', name: 'Atardecer', desc: 'Vino oscuro con una franja que se abre a coral y melocotón. Cálida y segura.', bg: '#552438', ink: '#F7E3CC', accent: '#EE8577', display: 'Host Grotesk', body: 'Host Grotesk', orn: 'band', light: true, grad: [['#552438', 0], ['#BE4155', 35], ['#EE8577', 59], ['#F3CFAC', 100]] },
  { id: 'cipres', name: 'Ciprés', desc: 'Papel natural y una franja de madera clara a tostada. Serena, para investigación y cultura.', bg: '#F4EDD6', ink: '#3A2C22', accent: '#9A7556', display: 'Gloock', body: 'Host Grotesk', orn: 'band', grad: [['#F1E9CE', 0], ['#D7BE94', 32], ['#AB8665', 62], ['#654E40', 100]] },
  { id: 'grafito', name: 'Grafito', desc: 'Carbón y una franja que se aclara hasta el gris piedra. Corporativa y precisa.', bg: '#222525', ink: '#ECEAE2', accent: '#A9B0AC', display: 'Host Grotesk', body: 'Host Grotesk', orn: 'band', light: true, grad: [['#222525', 0], ['#51595B', 39], ['#A2A8A4', 71], ['#E5E3D9', 100]] },
  { id: 'crepusculo', name: 'Crepúsculo', desc: 'Degradado de azul noche a arena con textura braille. Sobria y elegante, para cualquier charla profesional.', bg: '#28344F', ink: '#F4EFE8', accent: '#E3C48E', display: 'Host Grotesk', body: 'Host Grotesk', orn: 'braille', light: true },
  { id: 'tinta', name: 'Tinta', desc: 'Editorial y sobria: papel crema, serif grande y un rojo de imprenta.', bg: '#f4efe6', ink: '#1d1a17', accent: '#c8361f', display: 'Gloock', body: 'Host Grotesk', orn: 'rule' },
  { id: 'noche', name: 'Noche', desc: 'Fondo profundo y un acento menta. Para charlas técnicas y defensas.', bg: '#10172a', ink: '#eef2ff', accent: '#5eead4', display: 'Bricolage Grotesque', body: 'Host Grotesk', orn: 'grid' },
  { id: 'plano', name: 'Plano', desc: 'Blanco, limpio y directo. Funciona con cualquier tema.', bg: '#ffffff', ink: '#1f2937', accent: '#2563eb', display: 'Schibsted Grotesk', body: 'Inter', orn: 'none' },
  { id: 'neon', name: 'Neón', desc: 'Negro con magenta eléctrico y tipografía rotunda. Para lanzar algo.', bg: '#0b0b0f', ink: '#fafafa', accent: '#ff2e93', display: 'Unbounded', body: 'Host Grotesk', orn: 'glow' },
  { id: 'cuaderno', name: 'Cuaderno', desc: 'Como tus apuntes: cuadrícula suave y letra a mano. Ideal para clase.', bg: '#fbf8f1', ink: '#1e3a5f', accent: '#f97316', display: 'Kalam', body: 'Manrope', orn: 'paper' },
  { id: 'taller', name: 'Taller', desc: 'Tonos tierra y serif clásica. Cálida, para historias y proyectos.', bg: '#efe6d8', ink: '#3b2a1e', accent: '#6b7f3a', display: 'Young Serif', body: 'Epilogue', orn: 'blob' },
  { id: 'terminal', name: 'Terminal', desc: 'Verde sobre negro y monoespaciada. Para devs y demos.', bg: '#0a0f0a', ink: '#d1fae5', accent: '#22c55e', display: 'JetBrains Mono', body: 'JetBrains Mono', orn: 'grid' },
  { id: 'limon', name: 'Limón', desc: 'Amarillo intenso y negro. Imposible no mirarla.', bg: '#ffe14d', ink: '#111111', accent: '#111111', display: 'Archivo Black', body: 'Manrope', orn: 'dots', upper: true },
];
export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

// Tipos de campo: text (una línea), area (varias), list (un elemento por línea; «a | b» para dos partes), image.
export const LAYOUTS = {
  portada: { name: 'Portada', fields: [['eyebrow', 'Antetítulo', 'text'], ['title', 'Título', 'area'], ['sub', 'Subtítulo', 'area']] },
  seccion: { name: 'Sección', fields: [['num', 'Número', 'text'], ['title', 'Título', 'area']] },
  idea: { name: 'Idea clave', fields: [['eyebrow', 'Antetítulo', 'text'], ['title', 'Frase', 'area']] },
  puntos: { name: 'Puntos', fields: [['eyebrow', 'Antetítulo', 'text'], ['title', 'Título', 'area'], ['items', 'Puntos (uno por línea)', 'list']] },
  cifras: { name: 'Cifras', fields: [['eyebrow', 'Antetítulo', 'text'], ['title', 'Título', 'area'], ['items', 'Cifras (valor | etiqueta)', 'list']] },
  imagen: { name: 'Imagen y texto', fields: [['eyebrow', 'Antetítulo', 'text'], ['title', 'Título', 'area'], ['text', 'Texto', 'area'], ['img', 'Imagen', 'image']] },
  pasos: { name: 'Pasos', fields: [['eyebrow', 'Antetítulo', 'text'], ['title', 'Título', 'area'], ['items', 'Pasos (título | detalle)', 'list']] },
  comparar: { name: 'Comparar', fields: [['title', 'Título', 'area'], ['a', 'Columna A', 'text'], ['aItems', 'Puntos A', 'list'], ['b', 'Columna B', 'text'], ['bItems', 'Puntos B', 'list']] },
  cita: { name: 'Cita', fields: [['quote', 'Cita', 'area'], ['author', 'Autor', 'text']] },
  cierre: { name: 'Cierre', fields: [['title', 'Título', 'area'], ['text', 'Texto', 'area'], ['contact', 'Contacto', 'text']] },
};

const SAMPLE = {
  portada: { eyebrow: 'Presentación · 2026', title: 'Una idea que cabe en diez minutos', sub: 'Tu nombre · Tu equipo' },
  seccion: { num: '01', title: 'El problema' },
  idea: { eyebrow: 'Lo esencial', title: 'La gente recuerda una idea, no veinte diapositivas.' },
  puntos: { eyebrow: 'Contexto', title: 'Por qué importa', items: 'Nadie controla bien el tiempo al presentar\nLos ensayos se hacen a ojo\nEl público desconecta a los 10 minutos' },
  cifras: { eyebrow: 'En números', title: 'Lo que hemos medido', items: '68% | se pasa de tiempo\n3× | más ensayos con guía\n10 min | atención media' },
  imagen: { eyebrow: 'La propuesta', title: 'Ensaya con un plan', text: 'Cada diapositiva con su tiempo, su guion en el teleprompter y un ensayo que te dice dónde te alargas.', img: '' },
  pasos: { eyebrow: 'Cómo funciona', title: 'Tres pasos', items: 'Sube | tu presentación o créala aquí\nPlanifica | segundos por diapositiva\nEnsaya | con teleprompter y cronómetro' },
  comparar: { title: 'Antes y después', a: 'Sin plan', aItems: 'Te pasas de tiempo\nLees las diapositivas\nCortas el final', b: 'Con TempoSlide', bItems: 'Llegas justo\nHablas con guion\nCierras con fuerza' },
  cita: { quote: 'Si no puedes explicarlo de forma sencilla, no lo entiendes lo bastante bien.', author: 'Atribuida a Albert Einstein' },
  cierre: { title: 'Gracias', text: '¿Preguntas?', contact: 'tu@correo.com' },
};
const uid = () => Math.random().toString(36).slice(2, 10);
export const newSlide = (layout) => ({ id: uid(), layout, f: { ...SAMPLE[layout] } });
export const STARTER = ['portada', 'idea', 'puntos', 'cifras', 'imagen', 'pasos', 'comparar', 'cita', 'cierre'];
export const newDoc = (themeId) => { const { id, bg, ink, accent, display, body } = themeById(themeId); return { theme: { id, bg, ink, accent, display, body }, slides: STARTER.map(newSlide) }; };

const lines = (s) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean);
const two = (s) => { const [a, ...b] = s.split('|'); return [a.trim(), b.join('|').trim()]; };
const Br = ({ t }) => (t || '').split('\n').map((x, i) => <span key={i}>{i > 0 && <br />}{x}</span>);

// Texto de la diapositiva. Con `set` (editor) se edita haciendo clic encima; guarda al salir del campo.
function T({ as: Tag = 'span', v, set, ph, className = '' }) {
  if (!set) return v ? <Tag className={className}><Br t={v} /></Tag> : null;
  return (
    <Tag key={v} className={`${className} hs-ed`} data-ph={ph} contentEditable="plaintext-only" suppressContentEditableWarning spellCheck={false}
      onBlur={(e) => { const t = e.currentTarget.innerText.replace(/\n+$/, ''); if (t !== (v || '')) set(t); }}
      onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}>{v || ''}</Tag>
  );
}

// Imagen ajustable: en el editor se arrastra para encuadrarla (posición) y el zoom se elige en el panel.
function Img({ f, set }) {
  const ref = useRef(null);
  const [x0, y0] = (f.imgPos || '50 50').split(' ').map(Number);
  const zoom = f.imgZoom || 1;
  const style = { objectPosition: `${x0}% ${y0}%`, transform: `scale(${zoom})`, transformOrigin: `${x0}% ${y0}%` };
  if (!f.img) return <div className="hs-img" />;
  const drag = set && ((e) => {
    e.preventDefault();
    const el = ref.current, r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    let pos = [x0, y0];
    const move = (m) => {
      pos = [x0 - ((m.clientX - sx) / r.width) * 100 / zoom, y0 - ((m.clientY - sy) / r.height) * 100 / zoom].map((v) => Math.round(Math.min(100, Math.max(0, v))));
      el.style.objectPosition = `${pos[0]}% ${pos[1]}%`; el.style.transformOrigin = el.style.objectPosition;
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); set('imgPos', pos.join(' ')); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  return <div className="hs-img has-img"><img ref={ref} src={f.img} alt="" draggable={false} style={style} onPointerDown={drag || undefined} className={set ? 'hs-drag' : ''} title={set ? 'Arrastra para encuadrar' : undefined} /></div>;
}

function Body({ layout, f, set }) {
  const s = set && ((k) => (v) => set(k, v)); // editor: setter por campo
  const e = (k) => s && s(k);
  // Elemento de una lista («uno por línea»): editar, o vaciar para quitarlo. Intro dentro crea uno nuevo.
  const item = (k, i) => s && ((v) => { const L = lines(f[k]); if (v.trim()) L[i] = v; else L.splice(i, 1); set(k, L.join('\n')); });
  const part = (k, i, j) => s && ((v) => { const L = lines(f[k]); const p = two(L[i]); p[j] = v.replace(/\n/g, ' '); L[i] = p.join(' | '); set(k, L.join('\n')); });
  const E = <T className="hs-eyebrow" v={f.eyebrow} set={e('eyebrow')} ph="Antetítulo" />;
  const H = (cls = 'hs-title') => <T as="h2" className={cls} v={f.title} set={e('title')} ph="Título" />;
  const list = (k) => <ul className="hs-list">{lines(f[k]).map((x, i) => <T as="li" key={i} v={x} set={item(k, i)} />)}</ul>;
  switch (layout) {
    case 'portada': return <div className="hs-pad hs-end">{E}{H('hs-title hs-xl')}<T as="p" className="hs-sub" v={f.sub} set={e('sub')} ph="Subtítulo" /></div>;
    case 'seccion': return <div className="hs-pad hs-center"><T className="hs-num" v={f.num} set={e('num')} ph="01" />{H('hs-title hs-xl')}</div>;
    case 'idea': return <div className="hs-pad hs-center">{E}{H('hs-title hs-lg')}</div>;
    case 'puntos': return <div className="hs-pad">{E}{H()}{list('items')}</div>;
    case 'cifras': return <div className="hs-pad">{E}{H()}<div className="hs-stats">{lines(f.items).map((x, i) => { const [v, l] = two(x); return <div key={i}><T as="b" v={v} set={part('items', i, 0)} /><T v={l} set={part('items', i, 1)} /></div>; })}</div></div>;
    case 'imagen': return <div className="hs-split"><div className="hs-pad">{E}{H()}<T as="p" className="hs-text" v={f.text} set={e('text')} ph="Texto" /></div><Img f={f} set={set} /></div>;
    case 'pasos': return <div className="hs-pad">{E}{H()}<ol className="hs-steps">{lines(f.items).map((x, i) => { const [a, b] = two(x); return <li key={i}><i>{i + 1}</i><T as="b" v={a} set={part('items', i, 0)} /><T v={b} set={part('items', i, 1)} /></li>; })}</ol></div>;
    case 'comparar': return <div className="hs-pad">{H()}<div className="hs-cmp">{[['a', 'aItems'], ['b', 'bItems']].map(([h, it]) => <div key={h}><T as="h3" v={f[h]} set={e(h)} ph="Columna" />{list(it)}</div>)}</div></div>;
    case 'cita': return <div className="hs-pad hs-center"><blockquote className="hs-quote">“<T v={f.quote} set={e('quote')} ph="Cita" />”</blockquote><T className="hs-eyebrow" v={f.author} set={e('author')} ph="Autor" /></div>;
    case 'cierre': return <div className="hs-pad hs-center">{H('hs-title hs-xl')}<T as="p" className="hs-sub" v={f.text} set={e('text')} ph="Texto" /><T className="hs-eyebrow" v={f.contact} set={e('contact')} ph="Contacto" /></div>;
    default: return null;
  }
}

const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 140; };

// Estilo efectivo de una diapositiva: tema de la presentación + lo que esa diapositiva cambie (slide.theme).
export const slideTheme = (theme, slide) => { const ov = slide?.theme || {}; return { ...themeById(ov.id || theme?.id), ...theme, ...ov }; };

// Una diapositiva HTML 16:9. Con `onEdit(campo, valor)` sus textos se editan en el sitio.
export function HtmlSlide({ theme, slide, className = '', onEdit }) {
  const t = slideTheme(theme, slide);
  const base = themeById(t.id);
  const band = base.grad && slide?.layout !== 'imagen';
  const style = { '--hs-bg': t.bg, '--hs-ink': t.ink, '--hs-accent': t.accent, '--hs-display': FONTS[t.display] || t.display, '--hs-body': FONTS[t.body] || t.body };
  return (
    <div className={`hs hs-${base.orn}${base.upper ? ' hs-upper' : ''}${base.light ? ' hs-light' : ''}${band ? ' hs-banded' : ''} ${className}`} style={style}>
      {slide && <Body layout={slide.layout} f={slide.f || {}} set={onEdit} />}
      {band && (
        <i className="hs-strip" style={{ background: `linear-gradient(180deg, ${base.grad.map(([c, p]) => `${c} ${p}%`).join(', ')})` }}>
          {base.grad.slice(1, -1).map(([c, p]) => <small key={p} style={{ top: `${p}%`, color: dark(c) ? '#fff' : '#111' }}>{p}% —</small>)}
        </i>
      )}
    </div>
  );
}

// Imagen local → JPEG reducido como data URL (se guarda dentro de la presentación).
// ponytail: dentro del JSON de la presentación; pasar a un bucket de Storage si los decks con muchas fotos pesan demasiado.
export async function imageToDataUrl(file, max = 1280) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}
