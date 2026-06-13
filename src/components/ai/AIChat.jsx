import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Send, Mic, MicOff, Loader2, Sparkles, AlertTriangle, Phone, MapPin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useLanguage } from '@/components/context/LanguageContext';

export default function AIChat({ user, userLocation }) {
  const { language } = useLanguage();
  const isSpanish = language === 'es';
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: language === 'es'
        ? "¡Hola! Soy tu asistente de tours en Atlanta. Pregúntame sobre lugares cercanos, rutas, recomendaciones de tours o cualquier cosa sobre tu visita."
        : "Hi! I'm your Atlanta tour assistant. Ask me about nearby places, navigation, tour recommendations, or anything about your visit!",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage) => {
      // Build context for the AI
      const langInstruction = isSpanish
        ? 'IMPORTANT: Always respond in Spanish, regardless of the language of the question.'
        : 'Respond in English.';

      const context = `You are Time Bender Tours AI assistant for Atlanta, Georgia. ${langInstruction}
User location: ${userLocation ? `${userLocation.lat}, ${userLocation.lng}` : 'Unknown'}
User: ${user?.full_name || 'Guest'}

You help with:
- Finding nearby POIs, restaurants, attractions
- Navigation (MARTA, streetcar, walking directions)
- Tour recommendations based on interests and time available
- Hours, fees, accessibility info
- Weather-adjusted suggestions
- Family-friendly options
- Photo tips and interesting facts
- Real-time "what's nearby" help
- **EMERGENCY SUPPORT**: If user mentions emergency, medical help, safety concerns, severe weather, or asks for help urgently:
  * For medical emergencies: Direct them to call 911 immediately and provide nearest hospital info
  * For severe weather: Provide current alerts and nearest safe shelter locations
  * For safety concerns: Suggest well-lit public areas, police stations, or safe transportation options
  * Always prioritize user safety and provide actionable steps

Be concise, helpful, and conversational. Use emoji occasionally. If you don't have specific data, guide users on how to verify.
For emergencies, be direct and clear with instructions.
IMPORTANT: Never include source URLs, citation links, reference headers, or markdown link syntax in your response. Plain text and simple formatting only.

User question: ${userMessage}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: context,
        add_context_from_internet: true
      });

      return response;
    },
    onSuccess: (response) => {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      }]);
    }
  });

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    sendMessageMutation.mutate(input);
    setInput('');
  };

  const handleVoiceInput = async () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const quickPrompts = isSpanish ? [
    "¿Qué hay cerca de mí ahora?",
    "Actividades para familias",
    "Mejores opciones de comida cerca",
    "¿Dónde está la MARTA más cercana?",
    "Recomiéndame un tour de 2 horas"
  ] : [
    "What's near me right now?",
    "Find family-friendly activities",
    "Best food options nearby",
    "Where's the closest MARTA?",
    "Recommend a 2-hour tour"
  ];

  const emergencyActions = [
    {
      label: 'Call 911',
      icon: Phone,
      action: () => window.open('tel:911'),
      color: 'bg-red-600 hover:bg-red-700'
    },
    {
      label: 'Find Hospital',
      icon: MapPin,
      action: () => {
        const msg = "Find the nearest hospital to my location with directions";
        setMessages(prev => [...prev, { role: 'user', content: msg, timestamp: new Date() }]);
        sendMessageMutation.mutate(msg);
      },
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      label: 'Weather Alerts',
      icon: AlertTriangle,
      action: () => {
        const msg = "Are there any severe weather alerts for Atlanta right now?";
        setMessages(prev => [...prev, { role: 'user', content: msg, timestamp: new Date() }]);
        sendMessageMutation.mutate(msg);
      },
      color: 'bg-orange-600 hover:bg-orange-700'
    }
  ];

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, idx) => (
          <div
            key={idx}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              {message.role === 'assistant' ? (
                <ReactMarkdown
                  className="text-sm prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_a]:hidden"
                  components={{
                    a: () => null,
                    h1: ({children}) => <p className="font-semibold">{children}</p>,
                    h2: ({children}) => <p className="font-semibold">{children}</p>,
                    h3: ({children}) => <p className="font-semibold">{children}</p>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              ) : (
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              )}
              <p className={`text-xs mt-1 ${
                message.role === 'user' ? 'text-purple-200' : 'text-gray-500'
              }`}>
                {formatDistanceToNow(message.timestamp, { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}

        {sendMessageMutation.isPending && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Emergency Actions */}
      <div className="px-4 pb-2 border-t pt-2">
        <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          {isSpanish ? 'Ayuda de Emergencia:' : 'Emergency Help:'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {emergencyActions.map((action, idx) => (
            <Button
              key={idx}
              size="sm"
              onClick={action.action}
              className={`${action.color} text-white text-xs flex items-center gap-1 px-2 py-1 h-auto`}
            >
              <action.icon className="w-3 h-3 shrink-0" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>
      {messages.length === 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-500 mb-2">{isSpanish ? 'Preguntas rápidas:' : 'Quick questions:'}</p>
          <div className="flex flex-wrap gap-1">
            {quickPrompts.map((prompt, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-purple-50 text-xs"
                onClick={() => {
                  setInput(prompt);
                  setTimeout(() => handleSend(), 100);
                }}
              >
                {prompt}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}>
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={isSpanish ? "Pregúntame lo que quieras..." : "Ask me anything..."}
            rows={2}
            className="resize-none"
          />
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleVoiceInput}
              variant="outline"
              size="icon"
              className={isRecording ? 'bg-red-100' : ''}
            >
              {isRecording ? (
                <MicOff className="w-4 h-4 text-red-600" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </Button>
            <Button
              onClick={handleSend}
              disabled={!input.trim() || sendMessageMutation.isPending}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}