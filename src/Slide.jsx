import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { getPdf, getDeck } from './store.js';
import { HtmlSlide } from './design.jsx';

pdfjs.GlobalWorkerOptions.workerSrc = worker;
const cache = new Map();
export const loadPdf = (id) => {
  // Presentación creada en TempoSlide (sin PDF): un «doc» virtual con las diapositivas HTML.
  if (!cache.has(id)) cache.set(id, getDeck(id).then(async (d) => d?.doc ? { html: true, numPages: d.doc.slides.length, ...d.doc }
    : pdfjs.getDocument({ data: new Uint8Array(await (await getPdf(id)).arrayBuffer()) }).promise));
  return cache.get(id);
};

export const forgetPdf = (id) => cache.delete(id);

export function usePdf(id) {
  const [doc, setDoc] = useState(null);
  useEffect(() => { setDoc(null); if (id) loadPdf(id).then(setDoc).catch(() => {}); }, [id]);
  return doc;
}

// Renderiza la página `page` (0-based) ajustada al ancho del contenedor.
export default function Slide({ doc, page, className = '', black = false }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const [ratio, setRatio] = useState(9 / 16);

  useEffect(() => {
    if (!doc || doc.html || page < 0 || page >= doc.numPages) return;
    let task, cancelled = false;
    const draw = async () => {
      const p = await doc.getPage(page + 1);
      if (cancelled) return;
      const v1 = p.getViewport({ scale: 1 });
      setRatio(v1.height / v1.width);
      if (cancelled || !wrap.current || !canvas.current) return;
      const w = wrap.current.clientWidth || 800;
      const dpr = window.devicePixelRatio || 1;
      const vp = p.getViewport({ scale: (w / v1.width) * dpr });
      const c = canvas.current;
      c.width = vp.width; c.height = vp.height;
      task?.cancel();
      task = p.render({ canvas: c, viewport: vp });
      task.promise.catch(() => {});
    };
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(wrap.current);
    return () => { cancelled = true; ro.disconnect(); task?.cancel(); };
  }, [doc, page]);

  if (doc?.html) return (
    <div ref={wrap} className={`slide ${className}`} style={{ aspectRatio: '16/9', '--ar': 16 / 9 }}>
      {page < doc.numPages ? <div style={{ opacity: black ? 0 : 1, transition: 'opacity .25s' }}><HtmlSlide theme={doc.theme} slide={doc.slides[page]} /></div> : <div className="slide-empty">Fin</div>}
    </div>
  );
  return (
    <div ref={wrap} className={`slide ${className}`} style={{ aspectRatio: `${1 / ratio}`, "--ar": 1 / ratio }}>
      {doc && page < doc.numPages ? <canvas ref={canvas} style={{ opacity: black ? 0 : 1 }} /> : <div className="slide-empty">{doc ? 'Fin' : ''}</div>}
    </div>
  );
}
