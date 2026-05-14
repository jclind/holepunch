import { BrowserRouter, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ReportDetail } from './components/ReportDetail';
import { Picker } from './designs/Picker';
import { DESIGNS, getDesign, recallDesign, rememberDesign } from './designs/registry';
import { SwitchDesignFab } from './designs/SwitchDesignFab';
import { useAuth } from './hooks/useAuth';
import { useReports } from './hooks/useReports';
import './App.css';

export default function App() {
  const { user, loading, error, signInWithGoogle, signOut } = useAuth();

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
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/d/picker" element={<Picker />} />
        {DESIGNS.map((d) => (
          <Route
            key={d.key}
            path={`/d/${d.key}`}
            element={<DesignMount uid={user.uid} designKey={d.key} />}
          />
        ))}
        <Route
          path="/reports/:id"
          element={<DetailWrapper uid={user.uid} signOut={signOut} signInWithGoogle={signInWithGoogle} isAnon={user.isAnonymous} />}
        />
        <Route path="*" element={<Navigate to="/d/picker" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function HomeRedirect() {
  const remembered = recallDesign();
  const target = getDesign(remembered)?.key ?? 'picker';
  return <Navigate to={`/d/${target}`} replace />;
}

function DesignMount({ uid, designKey }: { uid: string; designKey: string }) {
  const design = getDesign(designKey);
  if (!design) return <Navigate to="/d/picker" replace />;
  rememberDesign(design.key);
  const Component = design.Component;
  return <Component uid={uid} />;
}

function DetailWrapper({
  uid,
  signOut,
  signInWithGoogle,
  isAnon,
}: {
  uid: string;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  isAnon: boolean;
}) {
  const { reports } = useReports(uid);
  return (
    <div>
      <SwitchDesignFab />
      <header className="app-header">
        <BackToHome />
        <div className="account">
          {isAnon ? (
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
        <ReportDetailWithRouter uid={uid} reports={reports} />
      </main>
    </div>
  );
}

function BackToHome() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="brand"
      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      onClick={() => navigate('/')}
    >
      ← Holepunch
    </button>
  );
}

// Thin wrapper to expose useParams to the existing detail component.
function ReportDetailWithRouter({
  uid,
  reports,
}: {
  uid: string;
  reports: ReturnType<typeof useReports>['reports'];
}) {
  // ReportDetail itself reads useParams internally; this wrapper exists because the
  // older signature accepts (uid, reports). The id lookup happens inside.
  void useParams<{ id: string }>();
  return <ReportDetail uid={uid} reports={reports} />;
}
