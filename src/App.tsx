import type { ReactElement } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { ADMIN_PATH, HOME_PATH } from './config/nav';
import { EventsProvider } from './context/EventsProvider';
import { RsvpProvider } from './context/RsvpProvider';
import { UserProvider } from './context/UserProvider';
import { useUser } from './hooks/useUser';
import Admin from './pages/Admin';
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import ThemePreview from './pages/ThemePreview';
import { ThemePreviewBanner } from './components/ThemePreviewBanner';
import './styles/index.css';

/** Signed-in guests only; everyone else goes to sign-in. */
function ProtectedRoute({ children }: { children: ReactElement }) {
  const { user } = useUser();
  return user ? children : <Navigate to="/" replace />;
}

/** Admin sessions only (signed in with the admin password); the API enforces this too. */
function AdminRoute({ children }: { children: ReactElement }) {
  const { user } = useUser();
  if (!user) return <Navigate to="/" replace />;
  if (!user.isAdmin) return <Navigate to={HOME_PATH} replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Sign-in sends signed-in guests to Home itself, after its exit fade on a fresh sign-in. */}
      <Route path="/" element={<SignIn />} />
      <Route
        path={ADMIN_PATH}
        element={
          <AdminRoute>
            <Admin />
          </AdminRoute>
        }
      />
      {/* Temporary theme comparison, not in the menu: remove once a theme is chosen. */}
      <Route path="/theme" element={<ThemePreview />} />
      {/*
        The one scrolling page: #/home, #/schedule and #/gifts scroll it to that section, and
        #/rsvp opens the RSVP modal over it. One route, so moving between them keeps the page
        mounted; Home sends any other path to sign-in.
      */}
      <Route
        path="/:section"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <UserProvider>
      <EventsProvider>
        <RsvpProvider>
          {/* Hash URLs (/#/home), so GitHub Pages never 404s on a refreshed or shared link. */}
          <HashRouter>
            <AppRoutes />
          </HashRouter>
          <ThemePreviewBanner />
        </RsvpProvider>
      </EventsProvider>
    </UserProvider>
  );
}

export default App;
