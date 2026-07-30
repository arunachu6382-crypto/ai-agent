import React from 'react';
import { X, Key, RefreshCw, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

const FIELD_DEFS = [
  { label: '🟢 NVIDIA NIM API Key',    key: 'VITE_NVIDIA_API_KEY',     placeholder: 'nvapi-...' },
  { label: '⚡ Google Gemini API Key', key: 'VITE_GEMINI_API_KEY',     placeholder: 'AIzaSy...' },
  { label: '🔮 OpenRouter API Key',    key: 'VITE_OPENROUTER_API_KEY', placeholder: 'sk-or-...' },
  { label: '⚡ OpenAI API Key',        key: 'VITE_OPENAI_API_KEY',     placeholder: 'sk-...' },
];

/**
 * SettingsModal — Manage API keys & trigger model loading.
 */
export default function SettingsModal({
  isOpen,
  onClose,
  apiKeys = {},
  setApiKeys,
  onFetchModels,
  isFetching,
  fetchError,
}) {
  const [showKeys, setShowKeys] = React.useState({});

  if (!isOpen) return null;

  const handleChange = (key, value) => {
    setApiKeys((prev) => ({ ...prev, [key]: value }));
  };

  const toggleShowKey = (key) => {
    setShowKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="API Keys & Settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-container settings-modal">
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header-title">
            <div className="modal-icon-badge">
              <Key size={18} className="gradient-text" />
            </div>
            <div>
              <h3>API Keys &amp; Settings</h3>
              <p className="modal-subtitle">Configure provider keys to load live AI models</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <p className="settings-desc">
          Enter your API key(s) below. Click <strong>Fetch Models</strong> to load available models into your model picker.
        </p>

        {/* API Key Inputs */}
        <div className="settings-fields-list">
          {FIELD_DEFS.map(({ label, key, placeholder }) => {
            const hasValue = Boolean(apiKeys[key]);
            const isVisible = Boolean(showKeys[key]);
            return (
              <div key={key} className="key-field-group">
                <div className="key-field-label">
                  <label htmlFor={`key-${key}`}>{label}</label>
                  {hasValue && <span className="key-set-badge">Configured</span>}
                </div>
                <div className="key-input-row">
                  <input
                    id={`key-${key}`}
                    type={isVisible ? 'text' : 'password'}
                    placeholder={placeholder}
                    value={apiKeys[key] ?? ''}
                    onChange={(e) => handleChange(key, e.target.value)}
                    autoComplete="off"
                    className={`key-text-input ${hasValue ? 'filled' : ''}`}
                  />
                  <button
                    type="button"
                    className="key-toggle-btn"
                    onClick={() => toggleShowKey(key)}
                    title={isVisible ? 'Hide Key' : 'Show Key'}
                  >
                    {isVisible ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Error Notification Banner */}
        {fetchError && (
          <div className="error-notification-banner">
            <AlertCircle size={16} className="error-banner-icon" />
            <div className="error-banner-text">{fetchError}</div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="settings-actions-footer">
          <button
            type="button"
            className="fetch-models-btn"
            onClick={onFetchModels}
            disabled={isFetching}
          >
            <RefreshCw
              size={16}
              className={isFetching ? 'spin-animation' : ''}
            />
            <span>{isFetching ? 'Fetching Models…' : 'Fetch Models'}</span>
          </button>

          <button
            type="button"
            className="save-close-btn"
            onClick={onClose}
          >
            <CheckCircle size={15} />
            <span>Save &amp; Close</span>
          </button>
        </div>
      </div>
    </div>
  );
}
