import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './Landing.jsx';
import Dashboard from './Dashboard.jsx';
import Deck from './Deck.jsx';
import Present from './Present.jsx';
import Audience from './Audience.jsx';
import Login from './Login.jsx';
import { Privacy, Terms } from './Legal.jsx';
import Account, { NotFound } from './Account.jsx';
import { Rehearsals, Timer, Plans } from './Pages.jsx';
import Universities from './Universities.jsx';
import Analyzer from './Analyzer.jsx';
import Library from './Library.jsx';
import Create from './Create.jsx';
import Draft from './Draft.jsx';
import Editor from './Editor.jsx';
import { Events, EventDetail, SpeakersPage, PostersPage } from './Org.jsx';
import Organizer from './Organizer.jsx';
import { JoinPage } from './Group.jsx';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './supabase.js';
import './styles.css';

// La app exige cuenta (para saber quién la usa). Sin Supabase configurado (autoalojado) sigue el modo invitado.
function RequireAuth({ children }) {
  const auth = useAuth();
  const loc = useLocation();
  if (!auth.ready) return null;
  if (auth.enabled && !auth.user) {
    try { sessionStorage.setItem('ts-next', loc.pathname + loc.search); } catch {}
    return <Navigate to="/login" replace />;
  }
  return children;
}
const guard = (el) => <RequireAuth>{el}</RequireAuth>;

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={guard(<Dashboard />)} />
      <Route path="/app/cuenta" element={guard(<Account />)} />
      <Route path="/app/ensayos" element={guard(<Rehearsals />)} />
      <Route path="/app/analizador" element={guard(<Analyzer />)} />
      <Route path="/app/presentaciones" element={guard(<Library />)} />
      <Route path="/app/crear" element={guard(<Create />)} />
      <Route path="/app/crear/:id" element={guard(<Draft />)} />
      <Route path="/app/editor/:id" element={guard(<Editor />)} />
      <Route path="/app/eventos" element={guard(<Events />)} />
      <Route path="/app/eventos/:id" element={guard(<EventDetail />)} />
      <Route path="/app/organizador" element={guard(<Organizer />)} />
      <Route path="/app/ponentes" element={guard(<SpeakersPage />)} />
      <Route path="/app/posters" element={guard(<PostersPage />)} />
      <Route path="/app/temporizador" element={guard(<Timer />)} />
      <Route path="/app/planes" element={guard(<Plans />)} />
      <Route path="/login" element={<Login />} />
      <Route path="/unirse/:token" element={<JoinPage />} />
      <Route path="/universidades" element={<Universities />} />
      <Route path="/privacidad" element={<Privacy />} />
      <Route path="/terminos" element={<Terms />} />
      <Route path="/app/deck/:id" element={guard(<Deck />)} />
      <Route path="/present/:id" element={guard(<Present />)} />
      <Route path="/audience/:id" element={guard(<Audience />)} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);
