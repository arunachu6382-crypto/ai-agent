import React from 'react';
import { Bot } from 'lucide-react';

/**
 * TypingIndicator — ChatGPT/Claude style minimal loading UI.
 * Sleek avatar + 3 animated bouncing dots inside a clean bubble.
 */
export default function TypingIndicator() {
  return (
    <div className="message-item ai typing-item">
      <div className="message-avatar ai">
        <Bot size={18} />
      </div>
      <div className="message-bubble typing-bubble">
        <div className="typing-dots-wrapper">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </div>
  );
}
