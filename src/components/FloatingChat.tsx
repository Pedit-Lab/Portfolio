import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Send, Loader2, Bot, ArrowUpRight } from 'lucide-react';
import { sendChatMessage, type ChatMessage, type ChatAction } from '../services/chatService';
import { useQuickNavigation } from '../hooks/useQuickNavigation';
import './FloatingChat.css';

const botSleep = '/visuals/bot-sleep.webp';
const botAwake = '/visuals/bot-awake.webp';
const bot1 = '/visuals/bot1.webp';
const bot2 = '/visuals/bot2.webp';

// Parse markdown formatting into safe React nodes without dangerouslySetInnerHTML
const renderInlineFormatting = (text: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      nodes.push(<strong key={match.index}>{match[1]}</strong>);
    } else if (match[2] !== undefined) {
      nodes.push(<em key={match.index}>{match[2]}</em>);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
};

const renderFormattedMessage = (text: string): React.ReactNode => {
  if (!text) return null;
  const lines = text.split(/\r?\n/);

  return lines.map((line, index) => {
    const bulletMatch = /^\s*[*-]\s+(.*)$/.exec(line);
    if (bulletMatch) {
      return (
        <div
          key={index}
          className="chat-bullet-line"
          style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: '3px 0', paddingLeft: '4px' }}
        >
          <span
            className="chat-bullet-dot"
            aria-hidden="true"
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '9999px',
              background: 'currentColor',
              opacity: 0.7,
              flexShrink: 0,
              alignSelf: 'center',
            }}
          />
          <span>{renderInlineFormatting(bulletMatch[1])}</span>
        </div>
      );
    }

    return (
      <React.Fragment key={index}>
        {index > 0 && <br />}
        {renderInlineFormatting(line)}
      </React.Fragment>
    );
  });
};

export const FloatingChat = ({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (open: boolean) => void }) => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [blinkOpen, setBlinkOpen] = useState(true);
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hi! I am pedit. How can I help you today?',
      actions: [
        { label: 'Explore Services', type: 'scroll', target: 'services' },
        { label: 'Contact Us', type: 'scroll', target: 'contact' }
      ]
    }
  ]);

  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { navigateToSection } = useQuickNavigation();

  useEffect(() => {
    if (!isOpen) return;

    closeBtnRef.current?.focus();

    const dismissOutside = (event: MouseEvent) => {
      const path = event.composedPath();
      if (panelRef.current && path.includes(panelRef.current)) return;
      if (toggleRef.current && path.includes(toggleRef.current)) return;
      setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('click', dismissOutside, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', dismissOutside, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  // Avatar blink animation
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timeoutId = 0;
    let interval = 0;
    const sync = () => {
      window.clearInterval(interval);
      window.clearTimeout(timeoutId);
      setPageHidden(document.hidden);
      setBlinkOpen(true);
      if (motion.matches || document.hidden) return;
      interval = window.setInterval(() => {
        setBlinkOpen(false);
        timeoutId = window.setTimeout(() => setBlinkOpen(true), 200);
      }, 2000);
    };
    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      window.clearInterval(interval);
      window.clearTimeout(timeoutId);
    };
  }, []);

  const headerAvatar = blinkOpen ? bot2 : bot1;
  const fabAvatar = isHovered ? botAwake : (blinkOpen ? botSleep : bot1);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Action button click handler
  const handleActionClick = (act: ChatAction) => {
    if (act.type === 'navigate') {
      navigate(act.target);
    } else if (act.type === 'scroll') {
      navigateToSection(act.target);
    } else if (act.type === 'quote') {
      navigateToSection('contact');
    }
  };

  const handleSendPrompt = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setMessage('');
    setLoading(true);

    const result = await sendChatMessage(updatedMessages);
    setMessages([
      ...updatedMessages,
      { role: 'model', text: result.reply, actions: result.actions }
    ]);
    setLoading(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendPrompt(message);
  };

  return (
    <div className="floating-chat-container" data-paused={pageHidden || undefined}>
      {isOpen && (
        <div
          ref={panelRef}
          className="floating-chat-window"
          role="dialog"
          aria-label="PEDIT Lab Assistant"
        >
          {/* Header */}
          <div className="floating-chat-header">
            <div className="header-left">
              <div className="header-avatar">
                <img src={headerAvatar} alt="pedit" width={256} height={191} decoding="async" />
              </div>
              <div>
                <h3 className="header-title">pedit Assistant</h3>
                <div className="header-status">
                  <div className="status-dot"></div>
                  <span className="status-text">Online</span>
                </div>
              </div>
            </div>

            <button
              ref={closeBtnRef}
              onClick={() => {
                setIsOpen(false);
                toggleRef.current?.focus();
              }}
              className="close-btn"
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="floating-chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message-row ${msg.role}`}>
                {msg.role === 'model' && (
                  <div className="msg-avatar">
                    <Bot size={16} />
                  </div>
                )}
                <div className="message-content-wrapper">
                  <div className={`message-bubble ${msg.role}`}>
                    {renderFormattedMessage(msg.text)}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="message-actions">
                      {msg.actions.map((act, aIdx) => (
                        <button
                          key={aIdx}
                          type="button"
                          className="chat-action-btn"
                          onClick={() => handleActionClick(act)}
                        >
                          <span>{act.label}</span>
                          <ArrowUpRight size={13} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="message-row model">
                <div className="msg-avatar">
                  <Bot size={16} />
                </div>
                <div className="loading-bubble">
                  <Loader2 size={14} className="spinner" />
                  <span>pedit is typing…</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <div className="floating-chat-input-area">
            <form onSubmit={handleSend} className="chat-form">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about services, projects, or contact us…"
                className="chat-input"
                autoComplete="off"
              />
              <button
                type="submit"
                className="chat-send-btn"
                disabled={loading || !message.trim()}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        ref={toggleRef}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`robot-fab ${isOpen ? 'open' : ''}`}
        aria-label="Toggle pedit chat assistant"
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <div className="fab-close">
            <X size={26} />
          </div>
        ) : (
          <div className="robot-container">
            <img
              src={fabAvatar}
              width={256}
              height={191}
              decoding="async"
              fetchPriority="low"
              alt="pedit Chat Bot"
              className="robot-img"
            />
            <div className="chat-badge">
              <span>ASK</span>
              <span>ME</span>
            </div>
          </div>
        )}
      </button>
    </div>
  );
};
