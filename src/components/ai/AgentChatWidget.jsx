import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Minimize2, Map, Navigation, Send, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';

const AGENTS = [
  {
    key: 'trip_planner',
    label: 'Plan',
    icon: Map,
    color: 'from-teal-500 to-emerald-600',
    accent: 'bg-teal-600',
    greeting: "🗺️ Where are you headed in Atlanta? I can help you plan the perfect route.",
  },
  {
    key: 'tour_guide',
    label: 'Guide',
    icon: Navigation,
    color: 'from-amber-500 to-orange-600',
    accent: 'bg-amber-600',
    greeting: "🏛️ Tell me where you are or what you're looking at — I'll bring Atlanta's story to life.",
  },
];

function AgentChat({ agentConfig }) {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    let unsubscribe;
    const init = async () => {
      const isAuthed = await base44.auth.isAuthenticated();
      if (!isAuthed) {
        setMessages([{ role: 'assistant', content: agentConfig.greeting + '\n\n*Please sign in to chat with the AI Guide.*' }]);
        setStarting(false);
        return;
      }
      const conv = await base44.agents.createConversation({ agent_name: agentConfig.key });
      setConversation(conv);
      setMessages([{ role: 'assistant', content: agentConfig.greeting }]);
      setStarting(false);
      unsubscribe = base44.agents.subscribeToConversation(conv.id, (data) => {
        if (data.messages?.length) setMessages(data.messages);
        setLoading(false);
      });
    };
    init();
    return () => unsubscribe?.();
  }, [agentConfig.key]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || !conversation || loading) return;
    setInput('');
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    await base44.agents.addMessage(conversation, { role: 'user', content: text });
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  if (starting) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-gray-800 text-white'
                : 'bg-white border border-gray-200 text-gray-800'
            }`}>
              {msg.role === 'assistant' ? (
                <ReactMarkdown className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                  {msg.content}
                </ReactMarkdown>
              ) : msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl px-3 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything about Atlanta..."
          className="flex-1 text-sm bg-gray-100 rounded-xl px-3 py-2 outline-none focus:bg-white focus:ring-2 focus:ring-gray-300 transition"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="p-2 rounded-xl bg-gray-800 text-white disabled:opacity-40 hover:bg-gray-700 transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function AgentChatWidget() {
  return null;
}