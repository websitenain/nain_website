import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import AdminRoute from './components/AdminRoute';
import Nav from './components/Nav';
import Footer from './components/Footer';
import AgeGate from './components/AgeGate';
import Home from './pages/Home/Home';

// Home loads with the first bundle; the other pages load when they're first visited.
const MakingOf = lazy(() => import('./pages/MakingOf/MakingOf'));
const NainGin = lazy(() => import('./pages/NainGin/NainGin'));
const Bestellen = lazy(() => import('./pages/Bestellen/Bestellen'));
const PartnersEvents = lazy(() => import('./pages/PartnersEvents/PartnersEvents'));
const Contact = lazy(() => import('./pages/Contact/Contact'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));
const AdminLogin = lazy(() => import('./pages/AdminLogin/AdminLogin'));
const AdminSetPassword = lazy(() => import('./pages/AdminSetPassword/AdminSetPassword'));
const Admin = lazy(() => import('./pages/Admin/Admin'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">Naar de inhoud</a>
      <Nav />
      <main id="main" className="app-main">
        <Suspense fallback={<div className="page" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <AgeGate />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Suspense fallback={null}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/the-making-of" element={<MakingOf />} />
            <Route path="/nain-gin" element={<NainGin />} />
            <Route path="/bestellen" element={<Bestellen />} />
            <Route path="/partners-en-events" element={<PartnersEvents />} />
            {/* The old name of the page, for existing links. */}
            <Route path="/coming-up" element={<Navigate to="/partners-en-events" replace />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/wachtwoord" element={<AdminSetPassword />} />
          <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
