import React from 'react';
import { Settings, Trash2, Download } from 'lucide-react';

/**
 * ChatHeader — Premium top bar.
 * Contains:
 * - Settings (⚙️), Clear Chat (🗑️), and Export Chat (📥) actions
 */
export default function ChatHeader({
  onClearChat,
  onExportChat,
  onOpenSettings,
}) {
  return (
    <header className="chat-header">
      {/* ── Left side ── */}
      <div className="header-left" />

      {/* ── Right side: Action Triggers ── */}
      <div className="header-right">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          title="API Keys & Settings"
          aria-label="API Keys & Settings"
        >
          <Settings size={18} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onClearChat}
          title="Clear Conversation"
          aria-label="Clear Conversation"
        >
          <Trash2 size={18} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onExportChat}
          title="Export JSON Chat Log"
          aria-label="Export Chat Log"
        >
          <Download size={18} />
        </button>
      </div>
    </header>
  );
}
