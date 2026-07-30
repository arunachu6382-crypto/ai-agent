import React, { useRef, useEffect } from 'react';
import { Send, Cpu, ChevronDown } from 'lucide-react';

/**
 * ChatInput — Floating message panel.
 * Features:
 * - Floating glass design with rounded corners
 * - Model selector pill
 * - Auto-growing textarea
 * - Enter to send, Shift+Enter for new line
 * - Character count & disabled state during loading
 */
export default function ChatInput({
  input,
  setInput,
  onSend,
  isGenerating,
  selectedModel,
  onOpenModelPicker,
}) {
  const textareaRef = useRef(null);

  // Helper to format clean display name for toolbar pill
  const getCleanModelName = (modelId) => {
    if (!modelId) return 'Select AI Model';
    if (modelId.includes('llama-3.1-70b')) return '🟢 Llama 3.1 70B';
    if (modelId.includes('llama-3.3-70b')) return '🟢 Llama 3.3 70B';
    if (modelId.includes('mixtral')) return '🟢 Mixtral 8x22B';
    if (modelId.includes('gemini-1.5-flash')) return '⚡ Gemini 1.5 Flash';
    if (modelId.includes('gemini-1.5-pro')) return '✨ Gemini 1.5 Pro';
    if (modelId.includes('deepseek')) return '🧠 DeepSeek R1';
    if (modelId.includes('claude')) return '🚀 Claude 3.5 Sonnet';
    if (modelId.includes('gpt-4o-mini')) return '⚡ GPT-4o Mini';
    if (modelId.includes('gpt-4o')) return '⚡ GPT-4o';

    const parts = modelId.split('/');
    const last = parts[parts.length - 1];
    return last.length > 22 ? last.substring(0, 22) + '…' : last;
  };

  // Auto-resize textarea height as content grows
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isGenerating) {
        onSend();
      }
    }
  };

  return (
    <footer className="chat-input-area">
      <div className="input-wrapper glass-panel">
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message NexusAI... (Press Enter to send, Shift + Enter for new line)"
          rows={1}
          maxLength={4000}
          aria-label="Message Input"
        />

        {/* ── Toolbar: Controls & Model Picker ── */}
        <div className="input-actions-bar">
          <div className="toolbar-left">
            {/* Model Selector Pill */}
            <button
              type="button"
              className="model-selector-pill"
              onClick={onOpenModelPicker}
              title="Select AI Model"
              aria-label="Select AI Model"
            >
              <Cpu size={14} className="pill-icon" />
              <span className="pill-text">{getCleanModelName(selectedModel)}</span>
              <ChevronDown size={12} className="pill-arrow" />
            </button>
          </div>

          <div className="toolbar-right">
            <span className="char-count-text">{input.length}/4000</span>
            <button
              type="button"
              className="send-btn"
              onClick={onSend}
              disabled={!input.trim() || isGenerating}
              title="Send Message"
              aria-label="Send Message"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="disclaimer-footer">
        NexusAI v1.0 • Multi-Model AI Assistant
      </div>
    </footer>
  );
}
