import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ReportButton } from './components/ReportButton';
import { ReportDetail } from './components/ReportDetail';
import { ReportList } from './components/ReportList';
import { useAuth } from './hooks/useAuth';
import { useReports } from './hooks/useReports';
import './App.css';

export default function App() {
  const { user, loading, error, signInWithGoogle, signOut } = useAuth();
  const { reports } = useReports(user?.uid);

  if (loading) {
    return (
      <div className="screen center">
        <p className="muted">Signing in…</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="screen center">
        <p className="error">{error ?? 'Not signed in.'}</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <header className="app-header">
        <Link to="/" className="brand">
          Holepunch
        </Link>
        <div className="account">
          {user.isAnonymous ? (
            <button type="button" className="link" onClick={signInWithGoogle}>
              Sign in with Google
            </button>
          ) : (
            <button type="button" className="link" onClick={signOut}>
              Sign out
            </button>
          )}
        </div>
      </header>
      <main className="screen">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <ReportButton uid={user.uid} />
                <h2 className="list-heading">Recent reports</h2>
                <ReportList reports={reports} />
              </>
            }
          />
          <Route
            path="/reports/:id"
            element={<ReportDetail uid={user.uid} reports={reports} />}
          />
        </Routes>
      </main>
      <footer className="app-footer">
        <span>Holepunch · personal pothole reporter</span>
        <a
          href="https://github.com/jclind/holepunch/issues"
          target="_blank"
          rel="noreferrer"
        >
          Report an issue ↗
        </a>
      </footer>
    </BrowserRouter>
  );
}
