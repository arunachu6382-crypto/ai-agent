import React, { useState } from 'react';
import { X, Search, Cpu, Check, Edit3, Sparkles } from 'lucide-react';

/**
 * ModelPickerModal — Modern model selection modal.
 * Features:
 * - Search filter
 * - Provider category tabs
 * - Active model indicator
 * - Custom model ID input fallback
 */
export default function ModelPickerModal({
  isOpen,
  onClose,
  models = [],
  selectedModel,
  onSelectModel,
}) {
  const [search, setSearch] = useState('');
  const [customModelId, setCustomModelId] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  if (!isOpen) return null;

  const filtered = models.filter((m) => {
    const matchesTab = activeTab === 'All' || m.provider === activeTab;
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleApplyCustomModel = () => {
    if (customModelId.trim()) {
      onSelectModel(customModelId.trim());
      onClose();
    }
  };

  const providers = ['All', 'NVIDIA NIM', 'OpenRouter', 'Google Gemini', 'OpenAI'];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Select AI Model"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-container model-picker-modal">
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header-title">
            <div className="modal-icon-badge">
              <Cpu size={20} className="gradient-text" />
            </div>
            <div>
              <h3>Select AI Model</h3>
              <p className="modal-subtitle">
                {models.length} Available AI Models Loaded
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="modal-search-wrapper">
          <Search size={16} className="modal-search-icon" />
          <input
            type="text"
            className="modal-search-input"
            placeholder="Search models (e.g. llama-3, deepseek, gemini, gpt-4)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearch('')}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="modal-tabs-row">
          {providers.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`modal-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Models Scrollable Container */}
        <div className="models-list-scroll">
          {filtered.length === 0 ? (
            <div className="models-empty-state">
              <Sparkles size={24} className="empty-icon" />
              <p>No matching models found.</p>
              <span>Try another search query or enter a custom model ID below.</span>
            </div>
          ) : (
            filtered.map((m) => {
              const isSelected = m.id === selectedModel;
              return (
                <div
                  key={m.id}
                  className={`model-card-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectModel(m.id);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onSelectModel(m.id);
                      onClose();
                    }
                  }}
                >
                  <div className="model-info">
                    <div className="model-name-row">
                      <span className="model-title">{m.name}</span>
                      <span className="provider-tag">{m.provider}</span>
                    </div>
                    <div className="model-id-code">ID: {m.id}</div>
                  </div>
                  {isSelected && (
                    <div className="selected-check">
                      <Check size={16} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Custom Model Entry Footer */}
        <div className="modal-custom-footer">
          <div className="custom-input-wrapper">
            <Edit3 size={15} className="custom-icon" />
            <input
              type="text"
              className="custom-model-input"
              placeholder="Or enter custom model ID (e.g. nvidia/meta/llama-3.3-70b-instruct)..."
              value={customModelId}
              onChange={(e) => setCustomModelId(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="custom-apply-btn"
            onClick={handleApplyCustomModel}
            disabled={!customModelId.trim()}
          >
            Apply Model
          </button>
        </div>
      </div>
    </div>
  );
}
