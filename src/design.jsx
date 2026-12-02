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

function Body({ layout, f }) {
  const E = f.eyebrow ? <div className="hs-eyebrow">{f.eyebrow}</div> : null;
  const T = (cls = 'hs-title') => <h2 className={cls}><Br t={f.title} /></h2>;
  switch (layout) {
    case 'portada': return <div className="hs-pad hs-end">{E}{T('hs-title hs-xl')}{f.sub && <p className="hs-sub"><Br t={f.sub} /></p>}</div>;
    case 'seccion': return <div className="hs-pad hs-center"><div className="hs-num">{f.num}</div>{T('hs-title hs-xl')}</div>;
    case 'idea': return <div className="hs-pad hs-center">{E}{T('hs-title hs-lg')}</div>;
    case 'puntos': return <div className="hs-pad">{E}{T()}<ul className="hs-list">{lines(f.items).map((x, i) => <li key={i}>{x}</li>)}</ul></div>;
    case 'cifras': return <div className="hs-pad">{E}{T()}<div className="hs-stats">{lines(f.items).map((x, i) => { const [v, l] = two(x); return <div key={i}><b>{v}</b><span>{l}</span></div>; })}</div></div>;
    case 'imagen': return <div className="hs-split"><div className="hs-pad">{E}{T()}{f.text && <p className="hs-text"><Br t={f.text} /></p>}</div><div className="hs-img" style={f.img ? { backgroundImage: `url("${f.img}")` } : undefined} /></div>;
    case 'pasos': return <div className="hs-pad">{E}{T()}<ol className="hs-steps">{lines(f.items).map((x, i) => { const [a, b] = two(x); return <li key={i}><i>{i + 1}</i><b>{a}</b><span>{b}</span></li>; })}</ol></div>;
    case 'comparar': return <div className="hs-pad">{T()}<div className="hs-cmp">{[[f.a, f.aItems], [f.b, f.bItems]].map(([h, it], i) => <div key={i}><h3>{h}</h3><ul className="hs-list">{lines(it).map((x, j) => <li key={j}>{x}</li>)}</ul></div>)}</div></div>;
    case 'cita': return <div className="hs-pad hs-center"><blockquote className="hs-quote">“<Br t={f.quote} />”</blockquote>{f.author && <div className="hs-eyebrow">— {f.author}</div>}</div>;
    case 'cierre': return <div className="hs-pad hs-center">{T('hs-title hs-xl')}{f.text && <p className="hs-sub"><Br t={f.text} /></p>}{f.contact && <div className="hs-eyebrow">{f.contact}</div>}</div>;
    default: return null;
  }
}

// Una diapositiva HTML 16:9. `theme` = tokens guardados (pueden sobrescribir colores/fuentes del tema base).
export function HtmlSlide({ theme, slide, className = '' }) {
  const base = themeById(theme?.id);
  const t = { ...base, ...theme };
  const style = { '--hs-bg': t.bg, '--hs-ink': t.ink, '--hs-accent': t.accent, '--hs-display': FONTS[t.display] || t.display, '--hs-body': FONTS[t.body] || t.body };
  return (
    <div className={`hs hs-${base.orn}${base.upper ? ' hs-upper' : ''}${base.light ? ' hs-light' : ''} ${className}`} style={style}>
      {slide && <Body layout={slide.layout} f={slide.f || {}} />}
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
