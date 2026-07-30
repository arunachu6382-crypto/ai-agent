import React, { useState } from 'react';
import { Bot, User, Check, Copy } from 'lucide-react';

/**
 * Parses inline markdown formatting:
 * **bold**, *italic*, `inline code`
 */
function parseInlineMarkdown(text) {
  if (!text) return text;

  // Split into tokens by matching code, bold, and italic regex
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|(?:\b|_)\*[^*]+\*(?:\b|_))/g;
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // Inline code: `code`
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    // Bold text: **bold** or __bold__
    if (
      (part.startsWith('**') && part.endsWith('**') && part.length > 4) ||
      (part.startsWith('__') && part.endsWith('__') && part.length > 4)
    ) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }

    // Italic text: *italic*
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }

    return part;
  });
}

/**
 * Parses block markdown: Headings, Bullet Lists, Numbered Lists, Blockquotes, Paragraphs
 */
function parseBlockMarkdown(textBlock) {
  if (!textBlock) return null;

  const lines = textBlock.split('\n');
  const elements = [];
  let currentList = null; // { type: 'ul' | 'ol', items: [] }

  const flushList = () => {
    if (currentList) {
      const ListTag = currentList.type;
      elements.push(
        <ListTag key={`list-${elements.length}`} className="markdown-list">
          {currentList.items.map((item, i) => (
            <li key={i}>{parseInlineMarkdown(item)}</li>
          ))}
        </ListTag>
      );
      currentList = null;
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    // Empty line
    if (!trimmed) {
      flushList();
      return;
    }

    // Headings: # H1, ## H2, ### H3, #### H4
    if (trimmed.startsWith('# ')) {
      flushList();
      elements.push(
        <h1 key={idx} className="md-heading md-h1">
          {parseInlineMarkdown(trimmed.slice(2))}
        </h1>
      );
      return;
    }
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={idx} className="md-heading md-h2">
          {parseInlineMarkdown(trimmed.slice(3))}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={idx} className="md-heading md-h3">
          {parseInlineMarkdown(trimmed.slice(4))}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith('#### ')) {
      flushList();
      elements.push(
        <h4 key={idx} className="md-heading md-h4">
          {parseInlineMarkdown(trimmed.slice(5))}
        </h4>
      );
      return;
    }

    // Blockquote: > Quote
    if (trimmed.startsWith('> ')) {
      flushList();
      elements.push(
        <blockquote key={idx} className="md-blockquote">
          {parseInlineMarkdown(trimmed.slice(2))}
        </blockquote>
      );
      return;
    }

    // Bullet List Item: - Item or * Item
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)/);
    if (bulletMatch) {
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(bulletMatch[1]);
      return;
    }

    // Numbered List Item: 1. Item
    const numMatch = trimmed.match(/^\d+\.\s+(.+)/);
    if (numMatch) {
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(numMatch[1]);
      return;
    }

    // Regular paragraph line
    flushList();
    elements.push(
      <p key={idx} className="md-paragraph">
        {parseInlineMarkdown(line)}
      </p>
    );
  });

  flushList();
  return elements;
}

export default function ChatMessage({ message, isLatestAi, isTyping }) {
  const [copiedCodeIndex, setCopiedCodeIndex] = useState(null);

  const handleCopyCode = (codeText, index) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  // Helper to split text by fenced code blocks (```lang ... ```)
  const renderFormattedText = (content) => {
    if (!content) return null;

    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    let blockIndex = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          value: content.substring(lastIndex, match.index),
        });
      }

      const lang = match[1] || 'code';
      const code = match[2];

      parts.push({
        type: 'code',
        lang: lang,
        value: code,
        index: blockIndex++,
      });

      lastIndex = match.index + match[0].length;
    }

    // Remaining text after last code block
    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        value: content.substring(lastIndex),
      });
    }

    return parts.map((part, i) => {
      if (part.type === 'code') {
        return (
          <div key={i} className="code-block">
            <div className="code-header">
              <span className="code-lang">{part.lang}</span>
              <button
                type="button"
                className="copy-btn"
                onClick={() => handleCopyCode(part.value, part.index)}
                title="Copy code to clipboard"
              >
                {copiedCodeIndex === part.index ? (
                  <>
                    <Check size={14} color="#22c55e" />
                    <span style={{ color: '#22c55e', fontWeight: 600 }}>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>
            <pre className="code-content">
              <code>{part.value}</code>
            </pre>
          </div>
        );
      }

      return <React.Fragment key={i}>{parseBlockMarkdown(part.value)}</React.Fragment>;
    });
  };

  const isUser = message.sender === 'user';

  return (
    <div className={`message-item ${isUser ? 'user' : 'ai'}`}>
      <div className={`message-avatar ${isUser ? 'user' : 'ai'}`}>
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div className="message-bubble">
        {renderFormattedText(message.text)}
        {isLatestAi && isTyping && <span className="blinking-cursor" />}
      </div>
    </div>
  );
}
