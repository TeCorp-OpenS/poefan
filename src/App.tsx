import { useEffect } from 'react';
import { HashRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { Layout, ScrollToTop } from './components/Layout';
import { Home } from './pages/Home';
import { PatchNotes } from './pages/PatchNotes';
import { PatchNoteDetail } from './pages/PatchNoteDetail';
import { Tips } from './pages/Tips';
import { Builds } from './pages/Builds';
import { About } from './pages/About';
import { NotFound } from './pages/NotFound';
import { LanguageProvider, useI18n } from './i18n';

/** Compatibilidade: `#/minigame` (e `#/en/minigame`) leva à home já na arena. */
function MinigameRedirect() {
  const navigate = useNavigate();
  const { lp } = useI18n();
  useEffect(() => {
    navigate(lp('/'), { replace: true, state: { scrollTo: 'minigame' } });
  }, [lp, navigate]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <LanguageProvider>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            {/* Rotas em português (padrão) */}
            <Route index element={<Home />} />
            <Route path="minigame" element={<MinigameRedirect />} />
            <Route path="patch-notes" element={<PatchNotes />} />
            <Route path="patch-notes/:slug" element={<PatchNoteDetail />} />
            <Route path="dicas" element={<Tips />} />
            <Route path="builds" element={<Builds />} />
            <Route path="sobre" element={<About />} />

            {/* Rotas em inglês: mesmos componentes, URLs localizadas */}
            <Route path="en">
              <Route index element={<Home />} />
              <Route path="minigame" element={<MinigameRedirect />} />
              <Route path="patch-notes" element={<PatchNotes />} />
              <Route path="patch-notes/:slug" element={<PatchNoteDetail />} />
              <Route path="tips" element={<Tips />} />
              <Route path="builds" element={<Builds />} />
              <Route path="about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </LanguageProvider>
    </HashRouter>
  );
}
