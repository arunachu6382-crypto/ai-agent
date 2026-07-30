import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  MessageSquare,
  Trash2,
  User,
  Sun,
  Moon,
  PanelLeftClose,
  Search,
} from 'lucide-react';

/**
 * Sidebar — Left navigation panel.
 * Features:
 * - Brand section with toggle
 * - New Chat action
 * - Real-time conversation search filter
 * - History list with active indicator & delete trigger
 * - Pinned user profile footer & theme toggle
 */
export default function Sidebar({
  conversations = [],
  currentConvId,
  onSelectConv,
  onNewChat,
  onDeleteConv,
  isThemeDark,
  onToggleTheme,
  isOpen,
  onClose,
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredConversations = conversations.filter((c) =>
    (c.title || 'New Conversation').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <aside className={`sidebar ${!isOpen ? 'collapsed' : ''}`}>
      {/* ── Header: Logo + Collapse Button ── */}
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={18} />
          </div>
          <span className="brand-name">
            Nexus<span className="gradient-text">AI</span>
          </span>
        </div>

        <button
          className="sidebar-toggle-btn"
          onClick={onClose}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
        >
          <PanelLeftClose size={17} />
        </button>
      </div>

      {/* ── Action: New Chat ── */}
      <button className="new-chat-btn" onClick={onNewChat}>
        <Plus size={18} />
        <span>New Chat</span>
      </button>

      {/* ── Search Filter ── */}
      {conversations.length > 3 && (
        <div className="sidebar-search-container">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            className="sidebar-search-input"
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      {/* ── Conversation History ── */}
      <div className="sidebar-section-title">
        <span>History</span>
        {conversations.length > 0 && (
          <span className="history-count">{conversations.length}</span>
        )}
      </div>

      <div className="history-list">
        {filteredConversations.length === 0 ? (
          <p className="history-empty">
            {searchTerm ? 'No matching chats found' : 'No saved conversations'}
          </p>
        ) : (
          filteredConversations.map((conv) => {
            const isActive = conv.id === currentConvId;
            return (
              <div
                key={conv.id}
                className={`history-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelectConv(conv.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSelectConv(conv.id);
                }}
              >
                <div className="history-item-left">
                  <MessageSquare size={15} className="conv-icon" />
                  <span className="history-title">
                    {conv.title || 'New Conversation'}
                  </span>
                </div>
                <button
                  type="button"
                  className="delete-history-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConv(conv.id);
                  }}
                  title="Delete conversation"
                  aria-label="Delete conversation"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* ── Footer: Profile & Theme Toggle ── */}
      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">
            <User size={16} />
          </div>
          <div className="user-info">
            <span className="user-name">Docker Student</span>
            <span className="user-status">
              <span className="status-indicator-dot" /> CI/CD Enabled
            </span>
          </div>
        </div>

        <button
          type="button"
          className="icon-btn theme-toggle-btn"
          onClick={onToggleTheme}
          title={isThemeDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {isThemeDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </aside>
  );
}
