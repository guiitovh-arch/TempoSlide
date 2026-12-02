// TempoSlide: sirve el frontend y convierte presentaciones (PPTX/PPT/ODP/KEY → PDF) con LibreOffice.
// Sin estado: el archivo se convierte en un directorio temporal y se borra al responder.
// Las presentaciones y ensayos viven en el navegador del usuario (IndexedDB, ver src/store.js).
import express from 'express';
import multer from 'multer';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const run = promisify(execFile);
const PORT = process.env.PORT || 3000;
const app = express();
const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 100 * 1024 * 1024 } });
const LO_PROFILE = `file://${path.join(os.tmpdir(), 'lo-profile')}`;
let queue = Promise.resolve(); // ponytail: LibreOffice no admite conversiones paralelas con un mismo perfil; cola global

app.post('/api/convert', upload.single('file'), async (req, res) => {
  const f = req.file;
  if (!f) return res.status(400).json({ error: 'Falta el archivo' });
  const ext = path.extname(f.originalname).toLowerCase();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ts-'));
  try {
    if (!['.pptx', '.ppt', '.odp', '.key', '.pps', '.ppsx'].includes(ext)) return res.status(400).json({ error: 'Formato no soportado. Usa PPTX, PPT, ODP, KEY o PDF.' });
    const src = path.join(dir, 'source' + ext);
    await fs.rename(f.path, src);
    const job = queue.then(() => run('soffice', ['--headless', `-env:UserInstallation=${LO_PROFILE}`, '--convert-to', 'pdf', '--outdir', dir, src], { timeout: 120_000 }));
    queue = job.catch(() => {});
    await job;
    res.type('application/pdf').send(await fs.readFile(path.join(dir, 'source.pdf')));
  } catch (e) {
    res.status(422).json({ error: 'No se pudo convertir la presentación. Prueba a exportarla a PDF.', detail: String(e.message).slice(0, 300) });
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(f.path, { force: true });
  }
});

// Generar presentación desde plantilla. Devolverá { title, slides: [{ title, html, notes }] }.
const TEMPLATES = JSON.parse(await fs.readFile(new URL('./src/templates/slides.json', import.meta.url), 'utf8'));
export function buildPrompt(t, { topic, audience, tone, minutes, slides, parts }) {
  const group = Array.isArray(parts) && parts.length ? [
    'Presentación en grupo. Aportes en orden (cada uno se convierte en una o más diapositivas; conserva lo que cada persona quiere contar y su tiempo, pero unifica tono y estilo para que parezca de un solo autor; marca cada diapositiva con su presentador):',
    ...parts.slice(0, 100).map((p, i) => `${i + 1}. [${String(p.presenter || 'Sin asignar').slice(0, 60)} · ${+p.seconds || 60} s] ${String(p.text || '').slice(0, 3000)}`),
  ] : [];
  return [
    `Plantilla: "${t.title_en}". Su brief original (solo como referencia de estilo, estructura y nivel; su tema de ejemplo NO es el tema real):`,
    t.prompt,
    '---',
    `Tema real: ${String(topic).slice(0, 4000)}`,
    `Audiencia: ${String(audience || 'general').slice(0, 300)}`,
    tone ? `Tono: ${String(tone).slice(0, 200)}` : '',
    `Duración: ${+minutes || 10} min · ${+slides || 10} diapositivas.`,
    ...group,
    'No hagas preguntas: si falta algo, asume lo razonable. Escribe todo en español.',
    'Usa el sistema visual de la plantilla (HTML adjunto). Devuelve solo JSON: {"title": string, "slides": [{"title": string, "html": string, "notes": string, "presenter"?: string}]}, donde notes es el guion del orador para el teleprompter, ajustado al tiempo de cada diapositiva.',
  ].filter(Boolean).join('\n');
}
app.post('/api/generate', express.json({ limit: '4mb' }), async (req, res) => {
  // Editor: cambios en una presentación editable (body: { mode: 'edit', instruction, doc, slide }).
  // ponytail: sin proveedor de IA; al añadirlo, pedir un doc nuevo con el mismo esquema (design.jsx) y validarlo.
  if (req.body?.mode === 'edit') return res.status(501).json({ error: 'El chat con IA aún no está activado. Mientras tanto, edita en la pestaña Contenido.' });
  const t = TEMPLATES.find((x) => x.id === req.body?.templateId);
  if (!t) return res.status(404).json({ error: 'Plantilla no encontrada' });
  if (!req.body.topic?.trim()) return res.status(400).json({ error: 'Falta el tema' });
  const prompt = buildPrompt(t, req.body);
  // ponytail: sin proveedor de IA todavía. Al añadirlo: enviar prompt + el HTML de public${t.template} y validar el JSON devuelto.
  if (!process.env.AI_API_KEY) return res.status(501).json({ error: 'La generación con IA aún no está activada.', prompt });
  res.status(501).json({ error: 'Proveedor de IA sin implementar.' });
});

// Plantillas de terceros (con scripts): origen opaco para que no puedan leer la sesión de TempoSlide.
app.use('/templates', (_req, res, next) => { res.set('Content-Security-Policy', 'sandbox allow-scripts allow-popups'); next(); });
app.get('/api/health', (_req, res) => res.json({ ok: true }));
// Config pública del cliente (la anon key de Supabase es pública; la seguridad la da RLS).
app.get('/api/config', (_req, res) => res.json({ supabaseUrl: process.env.SUPABASE_URL || null, supabaseAnonKey: process.env.SUPABASE_ANON_KEY || null }));
app.use(express.static('dist'));
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.resolve('dist/index.html')));

app.listen(PORT, () => console.log(`TempoSlide → http://localhost:${PORT}`));
