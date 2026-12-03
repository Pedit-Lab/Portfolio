import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Send, Loader2, Bot, ArrowUpRight } from 'lucide-react';
import { sendChatMessage, type ChatMessage, type ChatAction } from '../services/chatService';
import './FloatingChat.css';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const botSleep = '/visuals/bot-sleep.webp';
const botAwake = '/visuals/bot-awake.webp';
const bot1 = '/visuals/bot1.webp';
const bot2 = '/visuals/bot2.webp';

// Sanitize HTML and parse markdown formatting
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const formatMessage = (text: string) => {
  if (!text) return { __html: '' };
  const html = escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^\s*[*-]\s+(.*)$/gm, '<div class="chat-bullet-line">• $1</div>')
    .replace(/\n/g, '<br />')
    .replace(/<div class="chat-bullet-line">/g, '<div class="chat-bullet-line" style="margin: 3px 0; padding-left: 4px;">')
    .replace(/<br \/><div/g, '<div');
  return { __html: html };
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
      text: 'Hi ✌️ I am pedit. How can I help you today?',
      actions: [
        { label: '🚀 Explore Services', type: 'scroll', target: 'services' },
        { label: '📞 Contact Us', type: 'scroll', target: 'contact' }
      ]
    }
  ]);

  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const closeChat = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => toggleRef.current?.focus({ preventScroll: true }));
  }, [setIsOpen]);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus({ preventScroll: true });

    const dismissOutside = (event: MouseEvent) => {
      const path = event.composedPath();
      if (panelRef.current && path.includes(panelRef.current)) return;
      if (toggleRef.current && path.includes(toggleRef.current)) return;
      closeChat();
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeChat();
      }
    };
    document.addEventListener('click', dismissOutside, true);
    document.addEventListener('keydown', dismissOnEscape, true);
    return () => {
      document.removeEventListener('click', dismissOutside, true);
      document.removeEventListener('keydown', dismissOnEscape, true);
    };
  }, [isOpen, closeChat]);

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
    const transcript = messagesRef.current;
    if (transcript) transcript.scrollTo({
      top: transcript.scrollHeight,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  }, [isOpen, messages, loading]);

  // Action button click handler
  const handleActionClick = (act: ChatAction) => {
    const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
    if (act.type === 'navigate') {
      navigate(act.target);
      window.scrollTo({ top: 0, behavior });
    } else if (act.type === 'scroll') {
      if (window.location.pathname !== '/') {
        navigate(`/#${act.target}`);
      } else {
        const el = document.getElementById(act.target);
        if (el) {
          el.scrollIntoView({ behavior, block: 'start' });
        } else {
          navigate(`/#${act.target}`);
        }
      }
    } else if (act.type === 'quote') {
      if (window.location.pathname !== '/') {
        navigate('/#contact');
      } else {
        const el = document.getElementById('contact');
        if (el) el.scrollIntoView({ behavior, block: 'start' });
      }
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
        <div ref={panelRef} className="floating-chat-window" id={panelId} role="dialog" aria-labelledby={panelId + '-title'}>
          {/* Header */}
          <div className="floating-chat-header">
            <div className="header-left">
              <div className="header-avatar">
                <img src={headerAvatar} alt="pedit" width={256} height={191} decoding="async" />
              </div>
              <div>
                <h3 className="header-title" id={panelId + '-title'}>pedit Assistant</h3>
                <div className="header-status">
                  <div className="status-dot"></div>
                  <span className="status-text">Online</span>
                </div>
              </div>
            </div>

            <button
              ref={closeRef}
              type="button"
              onClick={closeChat}
              className="close-btn"
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="floating-chat-messages" ref={messagesRef}>
            {messages.map((msg, index) => (
              <div key={index} className={`message-row ${msg.role}`}>
                {msg.role === 'model' && (
                  <div className="msg-avatar">
                    <Bot size={16} />
                  </div>
                )}
                <div className="message-content-wrapper">
                  <div 
                    className={`message-bubble ${msg.role}`} 
                    dangerouslySetInnerHTML={formatMessage(msg.text)} 
                  />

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
          </div>

          {/* Input Form */}
          <div className="floating-chat-input-area">
            <form onSubmit={handleSend} className="chat-form">
              <input
                type="text"
                aria-label="Message pedit Assistant"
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
        type="button"
        onClick={() => isOpen ? closeChat() : setIsOpen(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`robot-fab ${isOpen ? 'open' : ''}`}
        aria-label="Toggle pedit chat assistant"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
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
              fetchPriority={fabAvatar === botSleep ? 'high' : 'low'}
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
