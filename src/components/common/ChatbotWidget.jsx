import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  GripVertical,
  RotateCcw,
  SendHorizontal,
  X,
} from 'lucide-react';
import { askAssistant, getQuickPrompts } from '../../services/assistantService';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import { cn } from '../../utils/cn';

const PANEL_WIDTH = 368;
const DRAG_OPEN_THRESHOLD = 56;

function createGreetingMessage(user) {
  const roleLabel = user?.role === ROLES.SELLER ? 'seller' : 'buyer';
  return {
    id: 'msg_welcome',
    sender: 'bot',
    text:
      user?.role === ROLES.SELLER
        ? `Hi ${user.name.split(' ')[0]}! Ask me about your listing statuses, recent bids received, or approval & editing rules.`
        : `Hi${user?.name ? ` ${user.name.split(' ')[0]}` : ''}! Drag or tap anytime to find live auctions, filter by ₹ budget, or check your ${roleLabel} activity.`,
    links: [],
  };
}

export function ChatbotWidget() {
  const { user } = useAuth();

  // Hidden by default; user drags from right edge or clicks the chatbot icon tab
  const [isOpen, setIsOpen] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [messages, setMessages] = useState(() => [createGreetingMessage(user)]);
  const [input, setInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const dragRef = useRef({
    active: false,
    mode: null, // 'opening' | 'closing'
    startX: 0,
    moved: false,
    lastDelta: 0,
  });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Reset welcome message context when user switches account/logs in/out
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) return [createGreetingMessage(user)];
      return prev;
    });
  }, [user?._id, user?.role]);

  // Hide chatbot for admin accounts (requested for buyers and sellers)
  const isAdmin = user?.role === ROLES.ADMIN;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isReplying]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [isOpen]);

  // Pointer drag handlers for pulling from the right edge (opening) or pushing right (closing)
  useEffect(() => {
    const onPointerMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 5) {
        dragRef.current.moved = true;
      }

      if (dragRef.current.mode === 'opening') {
        // Pulling left -> negative dx; clamp pull between 0 and PANEL_WIDTH
        const pulled = Math.max(0, Math.min(PANEL_WIDTH, -dx));
        dragRef.current.lastDelta = pulled;
        setDragOffsetPx(pulled);
      } else if (dragRef.current.mode === 'closing') {
        // Pushing right -> positive dx
        const pushed = Math.max(0, Math.min(PANEL_WIDTH, dx));
        dragRef.current.lastDelta = pushed;
        setDragOffsetPx(pushed);
      }
    };

    const onPointerUp = () => {
      if (!dragRef.current.active) return;
      const { mode, moved, lastDelta } = dragRef.current;
      dragRef.current.active = false;
      setIsDragging(false);
      setDragOffsetPx(0);

      if (mode === 'opening') {
        if (!moved || lastDelta >= DRAG_OPEN_THRESHOLD) {
          setIsOpen(true);
          requestAnimationFrame(() => inputRef.current?.focus());
        }
      } else if (mode === 'closing') {
        if (moved && lastDelta >= DRAG_OPEN_THRESHOLD) {
          setIsOpen(false);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  if (isAdmin) return null;

  const startHandleDrag = (e) => {
    e.preventDefault();
    dragRef.current = {
      active: true,
      mode: 'opening',
      startX: e.clientX,
      moved: false,
      lastDelta: 0,
    };
    setIsDragging(true);
  };

  const startDrawerCloseDrag = (e) => {
    // Only drag from non-button areas of the header/edge
    if (e.target.closest('button')) return;
    dragRef.current = {
      active: true,
      mode: 'closing',
      startX: e.clientX,
      moved: false,
      lastDelta: 0,
    };
    setIsDragging(true);
  };

  const sendMessage = async (textToSend) => {
    const clean = String(textToSend || '').trim();
    if (!clean || isReplying) return;

    const userMsg = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsReplying(true);

    try {
      const reply = await askAssistant({ message: clean, history: messages, user });
      setMessages((prev) => [
        ...prev,
        {
          id: `b_${Date.now()}`,
          sender: 'bot',
          text: reply.text,
          links: reply.links || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b_err_${Date.now()}`,
          sender: 'bot',
          text: 'Sorry, I ran into an issue checking live marketplace data. Please try again.',
          links: [],
        },
      ]);
    } finally {
      setIsReplying(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setMessages([createGreetingMessage(user)]);
  };

  const quickPrompts = getQuickPrompts(user);

  // Compute drawer transform for smooth drag-from-right & drag-to-close
  const drawerTranslateX = isOpen
    ? isDragging
      ? dragOffsetPx
      : 0
    : isDragging
      ? Math.max(0, PANEL_WIDTH - dragOffsetPx)
      : PANEL_WIDTH;

  return (
    <>
      {/* Hidden Right-Edge Docked Chatbot Handle (visible when collapsed) */}
      {!isOpen && (
        <div
          className="fixed right-0 bottom-24 lg:bottom-8 z-40 flex items-center"
          style={{
            transform: isDragging ? `translateX(-${dragOffsetPx}px)` : 'translateX(0)',
            transition: isDragging ? 'none' : 'transform 200ms ease-out',
          }}
        >
          <button
            type="button"
            onPointerDown={startHandleDrag}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen(true);
                requestAnimationFrame(() => inputRef.current?.focus());
              }
            }}
            aria-label="Open BidX assistant chatbot (drag left or press Enter)"
            title="Drag left or click to open BidX Assistant"
            className={cn(
              'group flex items-center gap-2 rounded-l-full border border-r-0 border-brand/25 bg-brand pl-3 pr-3.5 py-3 text-white shadow-elevated',
              'cursor-grab active:cursor-grabbing hover:bg-brand-hover transition-colors select-none touch-none'
            )}
          >
            <GripVertical className="h-4 w-4 text-white/75 shrink-0" aria-hidden="true" />
            <Bot className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline text-xs font-bold tracking-wide">BidX Bot</span>
          </button>
        </div>
      )}

      {/* Slide-out Right Chatbot Drawer */}
      <aside
        aria-label="BidX Assistant Chatbot"
        aria-hidden={!isOpen && !isDragging}
        style={{
          width: `min(92vw, ${PANEL_WIDTH}px)`,
          transform: `translateX(${drawerTranslateX}px)`,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={cn(
          'fixed right-0 top-16 bottom-0 z-50 flex flex-col border-l border-line bg-surface shadow-elevated',
          !isOpen && !isDragging && 'pointer-events-none invisible'
        )}
      >
        {/* Draggable Header */}
        <div
          onPointerDown={startDrawerCloseDrag}
          className="flex items-center justify-between gap-2 border-b border-line bg-bg/70 px-4 py-3 cursor-grab active:cursor-grabbing select-none touch-none"
          title="Drag right or click X to hide"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-brand-tint text-brand">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-ink truncate">
                  BidX Assistant
                </h2>
                <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[10px] font-bold uppercase text-brand">
                  {user?.role || 'Guest'}
                </span>
              </div>
              <p className="text-[11px] text-muted truncate">Drag right or Esc to hide</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleClear}
              aria-label="Reset conversation"
              title="Reset conversation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-control text-muted hover:bg-surface hover:text-ink transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Hide chatbot"
              className="inline-flex h-8 w-8 items-center justify-center rounded-control text-muted hover:bg-surface hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-bg/40"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex flex-col gap-1.5',
                msg.sender === 'user' ? 'items-end' : 'items-start'
              )}
            >
              <div
                className={cn(
                  'max-w-[88%] rounded-card px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-card',
                  msg.sender === 'user'
                    ? 'bg-brand text-white'
                    : 'bg-surface border border-line text-ink'
                )}
              >
                <p>{msg.text}</p>
              </div>

              {msg.links && msg.links.length > 0 && (
                <div className="w-[92%] space-y-1.5">
                  {msg.links.map((link, idx) => (
                    <Link
                      key={`${msg.id}-${link.to}-${idx}`}
                      to={link.to}
                      className="flex items-center justify-between gap-2 rounded-control border border-line bg-surface px-3 py-2 text-left hover:border-brand hover:bg-brand-tint/30 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink line-clamp-1">
                          {link.label}
                        </p>
                        {link.meta && (
                          <p className="text-[11px] font-medium text-muted tabular-nums">
                            {link.meta}
                          </p>
                        )}
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isReplying && (
            <div className="flex items-start">
              <div className="rounded-card border border-line bg-surface px-3.5 py-2.5 text-xs text-muted shadow-card">
                Checking live marketplace...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="border-t border-line bg-surface px-3.5 py-2.5">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isReplying}
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-line bg-bg px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-brand hover:bg-brand-tint hover:text-brand transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-line bg-surface p-3"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about auctions, bids, or listings..."
            aria-label="Ask BidX Assistant"
            className="h-10 flex-1 rounded-control border border-line bg-bg px-3 text-xs sm:text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
          <button
            type="submit"
            disabled={!input.trim() || isReplying}
            aria-label="Send message"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand text-white hover:bg-brand-hover disabled:opacity-50 transition-colors"
          >
            <SendHorizontal className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </>
  );
}
