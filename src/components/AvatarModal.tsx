import { useEffect, useState, type FormEvent } from 'react';
import type { AvatarConfig, AvatarGender, AvatarOutfit } from '../world/types';

export const OUTFIT_OPTIONS: Array<{
  id: AvatarOutfit;
  label: string;
  subtitle: string;
  swatch: string;
  collar: string;
  featured?: boolean;
}> = [
  {
    id: 'neon_orange',
    label: 'Legate Neon Orange',
    subtitle: 'High-vis polo • Dark trim',
    swatch: '#FF5E00',
    collar: '#1B2026',
    featured: true,
  },
  {
    id: 'legate_red',
    label: 'Legate Red',
    subtitle: 'Classic team polo',
    swatch: '#E53935',
    collar: '#F5F7FA',
  },
  {
    id: 'white_polo',
    label: 'White Polo',
    subtitle: 'Crisp office fit',
    swatch: '#F5F7FA',
    collar: '#1B2026',
  },
  {
    id: 'black_tee',
    label: 'Black Tee',
    subtitle: 'Minimalist crew',
    swatch: '#1E2228',
    collar: '#F5F7FA',
  },
];

interface AvatarModalProps {
  initialConfig: AvatarConfig;
  isFirstVisit: boolean;
  onSave: (config: AvatarConfig) => void;
  onClose: () => void;
}

export function AvatarModal({
  initialConfig,
  isFirstVisit,
  onSave,
  onClose,
}: AvatarModalProps) {
  const [username, setUsername] = useState(initialConfig.username);
  const [gender, setGender] = useState<AvatarGender>(initialConfig.gender);
  const [outfit, setOutfit] = useState<AvatarOutfit>(initialConfig.outfit);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedOutfit =
    OUTFIT_OPTIONS.find((o) => o.id === outfit) ?? OUTFIT_OPTIONS[0];
  const previewName = username.trim() || 'Guest';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      username: previewName.slice(0, 18),
      gender,
      outfit,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="avatar-modal"
        className="avatar-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-modal-title"
      >
        <div className="modal-header">
          <div>
            <div className="zone-origin">
              {isFirstVisit ? 'LEGATE #09-32 • CASH FLOW RELAY' : 'LEGATE #09-32'}
            </div>
            <h2 id="avatar-modal-title" className="modal-title">
              {isFirstVisit ? 'Legate #09-32 • Cash Flow Relay' : 'Customize Avatar'}
            </h2>
          </div>
          <button
            type="button"
            className="hint-dismiss modal-close-btn"
            aria-label="Close customize modal"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {isFirstVisit && (
          <p className="welcome-tagline">
            From buying instant noodles at Giant to closing an invoice at #09-32.
          </p>
        )}

        {/* Live Badge Preview */}
        <div className="avatar-preview-card">
          <div className="avatar-preview-pill">
            <span
              className="avatar-preview-dot"
              style={{ backgroundColor: selectedOutfit.swatch }}
            />
            <span className="avatar-preview-name">{previewName}</span>
          </div>
          <div className="avatar-preview-meta">
            <span
              className="avatar-mini-figure"
              aria-hidden="true"
              style={{
                background: selectedOutfit.swatch,
                borderTopColor: selectedOutfit.collar,
              }}
            />
            <span>
              {gender === 'female' ? 'Female • Ponytail' : 'Male • Short hair'} ·{' '}
              {selectedOutfit.label}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field" htmlFor="input-username">
            <span className="form-label">Display Name</span>
            <input
              id="input-username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={18}
              placeholder="Guest"
              autoFocus
            />
          </label>

          <div className="form-field">
            <span className="form-label">Avatar Style</span>
            <div className="gender-grid">
              <button
                id="gender-male"
                type="button"
                className={`option-card ${gender === 'male' ? 'option-card-active' : ''}`}
                onClick={() => setGender('male')}
              >
                <span className="option-title">Male</span>
                <span className="option-sub">Short hair · Standard fit</span>
              </button>
              <button
                id="gender-female"
                type="button"
                className={`option-card ${gender === 'female' ? 'option-card-active' : ''}`}
                onClick={() => setGender('female')}
              >
                <span className="option-title">Female</span>
                <span className="option-sub">Ponytail · Slim fit</span>
              </button>
            </div>
          </div>

          <div className="form-field">
            <span className="form-label">Outfit</span>
            <div className="outfit-grid">
              {OUTFIT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  id={`outfit-${opt.id}`}
                  type="button"
                  className={`option-card outfit-card ${
                    outfit === opt.id ? 'option-card-active' : ''
                  }`}
                  onClick={() => setOutfit(opt.id)}
                >
                  <div className="outfit-card-top">
                    <span
                      className="outfit-swatch"
                      style={{
                        backgroundColor: opt.swatch,
                        boxShadow: `inset 0 5px 0 ${opt.collar}`,
                      }}
                    />
                    {opt.featured && <span className="featured-chip">Featured</span>}
                  </div>
                  <span className="option-title">{opt.label}</span>
                  <span className="option-sub">{opt.subtitle}</span>
                </button>
              ))}
            </div>
          </div>

          <button id="btn-save-avatar" type="submit" className="btn-primary-save">
            {isFirstVisit ? 'Start Cash Flow Relay →' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
