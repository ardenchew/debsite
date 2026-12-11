import type { ReactElement } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { EventsProvider } from './context/EventsProvider';
import { RsvpProvider } from './context/RsvpProvider';
import { UserProvider } from './context/UserProvider';
import { useUser } from './hooks/useUser';
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import './styles/index.css';

/** Signed-in guests only; everyone else goes to sign-in. */
function ProtectedRoute({ children }: { children: ReactElement }) {
  const { user } = useUser();
  return user ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  const { user } = useUser();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/home" replace /> : <SignIn />} />
      <Route
        path="/home"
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
        </RsvpProvider>
      </EventsProvider>
    </UserProvider>
  );
}

export default App;
