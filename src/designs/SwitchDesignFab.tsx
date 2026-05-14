import { useNavigate } from 'react-router-dom';

export function SwitchDesignFab() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="switch-design-fab"
      title="Switch design"
      aria-label="Switch design"
      onClick={() => navigate('/d/picker')}
    >
      ✕
    </button>
  );
}
