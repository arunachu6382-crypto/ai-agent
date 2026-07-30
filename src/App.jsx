import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PanelLeft } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ChatHeader from './components/ChatHeader';
import WelcomeScreen from './components/WelcomeScreen';
import ChatMessage from './components/ChatMessage';
import TypingIndicator from './components/TypingIndicator';
import ChatInput from './components/ChatInput';
import SettingsModal from './components/SettingsModal';
import ModelPickerModal from './components/ModelPickerModal';
import { generateAiResponse, fetchLiveModels } from './data/aiResponses';
import './App.css';

// ── Unique ID helper ──────────────────────────────────────────
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function App() {
  // ── Theme ─────────────────────────────────────────────────
  // Read from localStorage; default to dark (true)
  const [isThemeDark, setIsThemeDark] = useState(() => {
    try {
      const stored = localStorage.getItem('nexus_theme');
      // If nothing stored yet → dark
      if (stored === null) return true;
      return JSON.parse(stored);
    } catch {
      return true;
    }
  });

  // Sync theme to <html> element (NOT body — index.html inline script also targets html)
  useEffect(() => {
    const html = document.documentElement;
    if (isThemeDark) {
      html.classList.add('dark-theme');
      html.classList.remove('light-theme');
    } else {
      html.classList.add('light-theme');
      html.classList.remove('dark-theme');
    }
    localStorage.setItem('nexus_theme', JSON.stringify(isThemeDark));
  }, [isThemeDark]);

  // ── Sidebar ───────────────────────────────────────────────
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // ── API Keys (localStorage) ───────────────────────────────
  const [apiKeys, setApiKeys] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nexus_api_keys') ?? '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('nexus_api_keys', JSON.stringify(apiKeys));
  }, [apiKeys]);

  // ── Available Models ──────────────────────────────────────
  const [availableModels, setAvailableModels] = useState([]);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // ── Selected Model ────────────────────────────────────────
  // Default to empty string — never hard-code a model name
  const [selectedModel, setSelectedModel] = useState(() => {
    const stored = localStorage.getItem('nexus_selected_model');
    // Clear stale values from previous code versions (old "openai/gpt-4o-mini" default)
    const STALE_DEFAULTS = ['openai/gpt-4o-mini', 'openai/gpt-4o', 'gpt-4o-mini', 'gpt-4o'];
    if (!stored || STALE_DEFAULTS.includes(stored)) return '';
    return stored;
  });

  useEffect(() => {
    localStorage.setItem('nexus_selected_model', selectedModel);
  }, [selectedModel]);

  // ── Modals ────────────────────────────────────────────────
  const [isSettingsOpen, setIsSettingsOpen]       = useState(false);
  const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);

  // ── Conversations ─────────────────────────────────────────
  const [conversations, setConversations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nexus_conversations') ?? '[]');
    } catch {
      return [];
    }
  });

  const [currentConvId, setCurrentConvId] = useState(null);
  const [messages, setMessages]           = useState([]);
  const [isGenerating, setIsGenerating]   = useState(false);
  const [isStreaming, setIsStreaming]      = useState(false);
  const [input, setInput]                 = useState('');

  const messagesEndRef  = useRef(null);
  const streamTimerRef  = useRef(null);

  useEffect(() => {
    localStorage.setItem('nexus_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating, isStreaming]);

  // Cleanup streaming timer on unmount
  useEffect(() => () => clearInterval(streamTimerRef.current), []);

  // ── Fetch Models ──────────────────────────────────────────
  const handleFetchModels = useCallback(async () => {
    setIsFetchingModels(true);
    setFetchError('');
    try {
      // fetchLiveModels now returns { models: [...], errors: [...] }
      const { models, errors } = await fetchLiveModels(apiKeys);
      setAvailableModels(models ?? []);

      if (!models || models.length === 0) {
        const errMsg = errors?.length > 0
          ? `No models found. Errors:\n${errors.join('\n')}`
          : 'No models found. Check that at least one API key is entered correctly.';
        setFetchError(errMsg);
      } else {
        // Show any partial errors (e.g. NVIDIA key bad but OpenRouter worked)
        if (errors?.length > 0) {
          setFetchError(`Loaded ${models.length} models. Some providers had errors:\n${errors.join('\n')}`);
        }
        // Auto-select first model only if nothing is currently selected
        setSelectedModel((prev) => (prev ? prev : models[0].id));
      }
    } catch (err) {
      setFetchError(`Fetch failed: ${err.message}`);
      console.error('[NexusAI] handleFetchModels error:', err);
    } finally {
      setIsFetchingModels(false);
    }
  }, [apiKeys]);

  // ── Conversation helpers ──────────────────────────────────
  const handleSelectConv = useCallback((id) => {
    const conv = conversations.find((c) => c.id === id);
    if (conv) { setCurrentConvId(conv.id); setMessages(conv.messages ?? []); }
  }, [conversations]);

  const handleNewChat = useCallback(() => {
    clearInterval(streamTimerRef.current);
    setCurrentConvId(null);
    setMessages([]);
    setInput('');
    setIsGenerating(false);
    setIsStreaming(false);
  }, []);

  const handleDeleteConv = useCallback((id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (currentConvId === id) handleNewChat();
  }, [currentConvId, handleNewChat]);

  const handleClearChat = useCallback(() => {
    if (currentConvId) setConversations((prev) => prev.filter((c) => c.id !== currentConvId));
    handleNewChat();
  }, [currentConvId, handleNewChat]);

  const handleExportChat = useCallback(() => {
    if (messages.length === 0) return;
    const blob = new Blob([JSON.stringify(messages, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), {
      href: url,
      download: `nexus_chat_${Date.now()}.json`,
    });
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }, [messages]);

  // ── Send message ──────────────────────────────────────────
  const handleSend = useCallback(async (textOverride) => {
    const query = (typeof textOverride === 'string' ? textOverride : input).trim();
    if (!query || isGenerating || isStreaming) return;

    const userMsg = {
      id: uid(), sender: 'user', text: query, timestamp: new Date().toISOString(),
    };

    let convId = currentConvId;
    const prevMessages = messages;

    if (!convId) {
      convId = uid();
      const title = query.length > 30 ? query.slice(0, 30) + '…' : query;
      setCurrentConvId(convId);
      setConversations((prev) => [{ id: convId, title, messages: [userMsg] }, ...prev]);
    } else {
      setConversations((prev) =>
        prev.map((c) => c.id === convId ? { ...c, messages: [...(c.messages ?? []), userMsg] } : c)
      );
    }

    const newMessages = [...prevMessages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsGenerating(true);

    let fullText = '';
    try {
      fullText = await generateAiResponse(query, selectedModel, apiKeys);
    } catch (err) {
      fullText = `❌ **Error**: ${err.message || 'Failed to get response from AI provider.'}`;
    } finally {
      setIsGenerating(false);
    }

    setIsStreaming(true);

    // Typewriter streaming
    const aiMsgId = uid();
    let charIdx   = 0;

    setMessages((prev) => [
      ...prev,
      { id: aiMsgId, sender: 'ai', text: '', timestamp: new Date().toISOString() },
    ]);

    streamTimerRef.current = setInterval(() => {
      charIdx = Math.min(charIdx + 6, fullText.length);
      const chunk = fullText.slice(0, charIdx);

      setMessages((prev) => {
        const updated = prev.map((m) => (m.id === aiMsgId ? { ...m, text: chunk } : m));
        setConversations((prevConvs) =>
          prevConvs.map((c) => (c.id === convId ? { ...c, messages: updated } : c))
        );
        return updated;
      });

      if (charIdx >= fullText.length) {
        clearInterval(streamTimerRef.current);
        setIsStreaming(false);
      }
    }, 18);
  }, [input, isGenerating, isStreaming, currentConvId, messages, selectedModel, apiKeys]);

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="app-container">
      {/* ── Left Sidebar ── */}
      <Sidebar
        conversations={conversations}
        currentConvId={currentConvId}
        onSelectConv={handleSelectConv}
        onNewChat={handleNewChat}
        onDeleteConv={handleDeleteConv}
        isThemeDark={isThemeDark}
        onToggleTheme={() => setIsThemeDark((d) => !d)}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Mobile backdrop overlay to close sidebar on tap */}
      {isSidebarOpen && (
        <div
          className="sidebar-overlay active"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Floating reopen button — only when sidebar is collapsed */}
      {!isSidebarOpen && (
        <button
          className="sidebar-open-btn"
          onClick={() => setIsSidebarOpen(true)}
          title="Open sidebar"
          aria-label="Open sidebar"
        >
          <PanelLeft size={18} />
        </button>
      )}

      {/* ── Main Content ── */}
      <main className="chat-main">
        <ChatHeader
          onClearChat={handleClearChat}
          onExportChat={handleExportChat}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <div className="chat-body">
          {messages.length === 0 ? (
            <WelcomeScreen
              onOpenSettings={() => setIsSettingsOpen(true)}
              onSelectPrompt={handleSend}
            />
          ) : (
            <div className="messages-container">
              {messages.map((msg, idx) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  isLatestAi={idx === messages.length - 1 && msg.sender === 'ai'}
                  isTyping={isStreaming}
                />
              ))}
              {isGenerating && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <ChatInput
          input={input}
          setInput={setInput}
          onSend={handleSend}
          isGenerating={isGenerating || isStreaming}
          selectedModel={selectedModel}
          onOpenModelPicker={() => setIsModelPickerOpen(true)}
        />
      </main>

      {/* ── Modals ── */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKeys={apiKeys}
        setApiKeys={setApiKeys}
        onFetchModels={handleFetchModels}
        isFetching={isFetchingModels}
        fetchError={fetchError}
      />

      <ModelPickerModal
        isOpen={isModelPickerOpen}
        onClose={() => setIsModelPickerOpen(false)}
        models={availableModels}
        selectedModel={selectedModel}
        onSelectModel={(id) => { setSelectedModel(id); setIsModelPickerOpen(false); }}
      />
    </div>
  );
}
