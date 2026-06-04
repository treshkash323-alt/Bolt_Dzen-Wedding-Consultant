import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

/** Дословно как 03_test_dialog.md (первая реплика) и GREETING в supabase/functions/chat/index.ts */
const GREETING_TEXT =
  'Здравствуйте! Я консультант курса «Дзен с нуля: свадебная ниша и личный бренд». ' +
  'Помогу подобрать формат обучения под вашу ситуацию. Вы уже ведёте канал на Дзен или только планируете?';

function envOk(): boolean {
  return Boolean(SUPABASE_URL?.startsWith('http') && SUPABASE_ANON_KEY?.length > 20);
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);
  const greetedRef = useRef(false);
  const messagesRef = useRef<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const callChat = useCallback(async (payload: {
    messages: { role: string; content: string }[];
    greeting?: boolean;
    userTurn?: number;
  }) => {
    if (!envOk()) throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
    const res = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.content ?? data.message ?? '') as string;
  }, []);

  const sendMessage = useCallback(
    async (userText: string) => {
      const history = [
        ...messagesRef.current.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: userText },
      ];
      const userTurn = history.filter(m => m.role === 'user').length;

      setMessages(prev => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'user',
          content: userText,
          timestamp: new Date(),
        },
      ]);
      setLoading(true);
      try {
        const text = await callChat({ messages: history, userTurn });
        setMessages(prev => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: text || 'Пустой ответ сервера.',
            timestamp: new Date(),
          },
        ]);
      } catch {
        setMessages(prev => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: 'Произошла ошибка. Попробуйте ещё раз.',
            timestamp: new Date(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [callChat]
  );

  // Один раз при монтировании — без зависимости от greeted (избегаем Strict Mode / лишних перезапусков)
  useEffect(() => {
    if (greetedRef.current) return;
    greetedRef.current = true;

    if (!envOk()) {
      setBootError('Не заданы VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY при сборке.');
    }

    // Приветствие только локально — как в 03_test_dialog.md (не вызываем API: иначе LLM пишет «Привет! Рад помочь…»)
    setMessages([
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: GREETING_TEXT,
        timestamp: new Date(),
      },
    ]);
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const text = input.trim();
      if (!text || loading) return;
      setInput('');
      await sendMessage(text);
      inputRef.current?.focus();
    },
    [input, loading, sendMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col h-screen bg-[#0f0f0f] text-gray-100 font-sans">
      <header className="flex-shrink-0 border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-semibold text-white leading-tight">
            Дзен с нуля: свадебная ниша и личный бренд
          </h1>
          <p className="text-[11px] text-gray-500 mt-0.5">Консультант онлайн-курса</p>
        </div>
        <span className="text-[10px] text-gray-600 font-medium tracking-wide uppercase">
          Учебный проект · AIKIVAVIORA
        </span>
      </header>

      {bootError && (
        <p className="text-xs text-amber-400 px-4 py-2 bg-amber-950/40 border-b border-amber-800/30">
          {bootError}
        </p>
      )}

      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-4 min-h-0">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 to-teal-500 flex-shrink-0 mr-2 mt-0.5 flex items-center justify-center text-[11px] font-bold text-white">
                Д
              </div>
            )}
            <div className={`max-w-[75%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === 'user'
                    ? 'bg-sky-600 text-white rounded-br-sm'
                    : 'bg-[#1c1c1c] text-gray-200 rounded-bl-sm border border-white/5'
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[10px] text-gray-600 mt-1 px-1">{formatTime(msg.timestamp)}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 to-teal-500 flex-shrink-0 mr-2" />
            <div className="bg-[#1c1c1c] border border-white/5 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
              <Loader2 size={16} className="animate-spin text-gray-500" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      <footer className="flex-shrink-0 border-t border-white/5 px-4 py-3">
        <form onSubmit={handleSubmit} className="flex items-end gap-2 max-w-3xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Напишите вопрос по курсу..."
            rows={2}
            disabled={loading}
            className="flex-1 resize-none bg-[#1c1c1c] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-sky-500/50 disabled:opacity-40"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 flex items-center justify-center flex-shrink-0"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin text-white" />
            ) : (
              <Send size={16} className="text-white" />
            )}
          </button>
        </form>
      </footer>
    </div>
  );
}
