import type { ReactElement } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { ADMIN_PATH, GIFTS_PATH, HOME_PATH, RSVP_PATH, SCHEDULE_PATH } from './config/nav';
import { EventsProvider } from './context/EventsProvider';
import { RsvpProvider } from './context/RsvpProvider';
import { UserProvider } from './context/UserProvider';
import { useUser } from './hooks/useUser';
import Admin from './pages/Admin';
import Gifts from './pages/Gifts';
import Home from './pages/Home';
import Rsvp from './pages/Rsvp';
import Schedule from './pages/Schedule';
import SignIn from './pages/SignIn';
import ThemePreview from './pages/ThemePreview';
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
  const guestPage = (page: ReactElement) => <ProtectedRoute>{page}</ProtectedRoute>;
  return (
    <Routes>
      {/* Sign-in sends signed-in guests to Home itself, after its exit fade on a fresh sign-in. */}
      <Route path="/" element={<SignIn />} />
      <Route path={HOME_PATH} element={guestPage(<Home />)} />
      <Route path={SCHEDULE_PATH} element={guestPage(<Schedule />)} />
      <Route path={RSVP_PATH} element={guestPage(<Rsvp />)} />
      <Route path={GIFTS_PATH} element={guestPage(<Gifts />)} />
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
        </RsvpProvider>
      </EventsProvider>
    </UserProvider>
  );
}

export default App;
