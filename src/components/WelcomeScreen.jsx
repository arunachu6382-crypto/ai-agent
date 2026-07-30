import React from 'react';
import { Sparkles, Key, RefreshCw, Cpu, Container, Code2, GitBranch } from 'lucide-react';

const SUGGESTION_CARDS = [
  {
    icon: <Container size={18} />,
    title: 'Explain Docker Architecture',
    desc: 'Learn containerization concepts & multi-stage builds',
    prompt: 'Explain how Docker containerization works with an easy real-world analogy and multi-stage build example.',
  },
  {
    icon: <GitBranch size={18} />,
    title: 'GitHub Actions CI/CD Pipeline',
    desc: 'Automate Docker builds & Docker Hub push',
    prompt: 'Write a complete GitHub Actions YAML workflow for a Docker build & push pipeline.',
  },
  {
    icon: <Code2 size={18} />,
    title: 'Write Python Code',
    desc: 'Optimized algorithms with clean type hints',
    prompt: 'Write an optimized Python script to calculate Fibonacci numbers using dynamic programming with type annotations.',
  },
];

/**
 * WelcomeScreen — High-end workspace greeting with setup steps & prompt cards.
 */
export default function WelcomeScreen({ onOpenSettings, onSelectPrompt }) {
  return (
    <div className="welcome-container">
      {/* Badge */}
      <div className="welcome-badge">
        <Sparkles size={14} className="badge-sparkle" />
        <span>Multi-Model AI Workspace</span>
      </div>

      {/* Headline */}
      <h1 className="welcome-title">
        How can Nexus<span className="gradient-text">AI</span> help you today?
      </h1>
      <p className="welcome-subtitle">
        Select a prompt below or type your request to start chatting with your chosen AI model.
      </p>

      {/* Suggestion Cards Grid */}
      <div className="welcome-suggestions-grid">
        {SUGGESTION_CARDS.map((card, idx) => (
          <div
            key={idx}
            className="welcome-card"
            onClick={() => onSelectPrompt && onSelectPrompt(card.prompt)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onSelectPrompt) onSelectPrompt(card.prompt);
            }}
          >
            <div className="card-icon-box">{card.icon}</div>
            <div className="card-content">
              <div className="card-title">{card.title}</div>
              <div className="card-desc">{card.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Setup Steps Guide */}
      <div className="welcome-setup-section">
        <div className="setup-title">Quick Setup Guide</div>
        <div className="setup-steps-list">
          <div className="setup-step-item" onClick={onOpenSettings} role="button" tabIndex={0}>
            <div className="step-number">1</div>
            <Key size={15} className="step-icon" />
            <span>
              Open <strong>⚙️ Settings</strong> &amp; add your API key
            </span>
          </div>

          <div className="setup-step-item">
            <div className="step-number">2</div>
            <RefreshCw size={15} className="step-icon" />
            <span>
              Click <strong>Fetch Models</strong> to load live models
            </span>
          </div>

          <div className="setup-step-item">
            <div className="step-number">3</div>
            <Cpu size={15} className="step-icon" />
            <span>
              Select a model from the <strong>input bar</strong> &amp; prompt
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
