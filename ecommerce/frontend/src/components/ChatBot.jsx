import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, Loader, User, Headphones } from 'lucide-react';
import { useTranslation } from '../context/TranslationContext';

export default function ChatBot() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your AI Assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLiveAgent, setIsLiveAgent] = useState(false);
  const [agentTyping, setAgentTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const toggleAgentMode = () => {
    if (!isLiveAgent) {
      setIsLiveAgent(true);
      setMessages(prev => [
        ...prev,
        { sender: 'system', text: 'Connecting to a support agent...' }
      ]);
      setAgentTyping(true);
      setTimeout(() => {
        setAgentTyping(false);
        setMessages(prev => [
          ...prev,
          { sender: 'agent', text: 'Hi! My name is Sarah from Customer Support. How can I help you today?' }
        ]);
      }, 1500);
    } else {
      setIsLiveAgent(false);
      setAgentTyping(false);
      setMessages(prev => [
        ...prev,
        { sender: 'system', text: 'Switched back to AI Assistant.' },
        { sender: 'bot', text: 'Hello! I am your AI Assistant. How can I help you today?' }
      ]);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInput('');

    if (isLiveAgent) {
      setAgentTyping(true);
      
      // Simulated conversational live support keywords
      const lowerText = userText.toLowerCase();
      let reply = "Thank you for reaching out! I've logged your request. One of our support staff will contact you shortly, or is there anything else I can help you with?";
      
      if (lowerText.includes('order')) {
        reply = "I can help check your order status. Please provide your Order ID (e.g., #ORD-12345), and I will track it for you!";
      } else if (lowerText.includes('refund')) {
        reply = "To request a refund, go to your Orders page, find the order, and click 'Return/Refund'. The funds will be credited to your original payment method in 3-5 business days.";
      } else if (lowerText.includes('return')) {
        reply = "You can return any unused item within 30 days. Please start the return process via your user profile panel.";
      } else if (lowerText.includes('price') || lowerText.includes('pricing') || lowerText.includes('cost')) {
        reply = "We adjust pricing based on current demand and promotions. If you find a better price, please let us know!";
      } else if (lowerText.includes('point') || lowerText.includes('points') || lowerText.includes('loyalty')) {
        reply = "Every purchase earns you loyalty points! You can redeem them at checkout for discount coupons (100 points = $1).";
      }

      setTimeout(() => {
        setAgentTyping(false);
        setMessages(prev => [...prev, { sender: 'agent', text: reply }]);
      }, 1500);
    } else {
      setLoading(true);
      try {
        const res = await fetch('/api/ai/chatbot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText })
        });
        const data = await res.json();
        
        if (data.success) {
          setMessages(prev => [
            ...prev, 
            { 
              sender: 'bot', 
              text: data.reply,
              products: data.products 
            }
          ]);
        } else {
          setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I encountered an issue. Please try again.' }]);
        }
      } catch (err) {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Connection issues. Please verify the backend server is running.' }]);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg hover:bg-violet-700 hover:scale-115 transition-all duration-200 cursor-pointer"
        >
          <MessageSquare className="h-6 w-6 animate-pulse" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="glass flex h-[480px] w-[360px] flex-col rounded-2xl border border-white/20 shadow-2xl transition-all duration-300 dark:border-white/10 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between bg-violet-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              {isLiveAgent ? <Headphones className="h-5 w-5 animate-pulse" /> : <Bot className="h-5 w-5" />}
              <div>
                <h3 className="font-semibold text-sm">
                  {isLiveAgent ? 'Live Support' : t('chatbotTitle')}
                </h3>
                <span className="text-xs text-violet-200">
                  {isLiveAgent ? 'Sarah from Support' : 'Online'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleAgentMode}
                className="flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-xs hover:bg-white/25 transition cursor-pointer font-medium border border-white/10"
                title={isLiveAgent ? "Switch to AI Assistant" : "Connect with Human Support Agent"}
              >
                {isLiveAgent ? (
                  <>
                    <Bot className="h-3.5 w-3.5" />
                    <span>AI Bot</span>
                  </>
                ) : (
                  <>
                    <Headphones className="h-3.5 w-3.5" />
                    <span>Talk to Human</span>
                  </>
                )}
              </button>
              <button onClick={() => setIsOpen(false)} className="rounded-full p-1 hover:bg-violet-700 transition cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
            {messages.map((msg, idx) => {
              if (msg.sender === 'system') {
                return (
                  <div key={idx} className="flex justify-center w-full my-2">
                    <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full border border-slate-200/50 dark:border-slate-700/50 italic">
                      {msg.text}
                    </span>
                  </div>
                );
              }
              return (
                <div key={idx} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-violet-600 text-white rounded-tr-none'
                        : msg.sender === 'agent'
                        ? 'bg-emerald-600 text-white rounded-tl-none border border-emerald-500'
                        : 'bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700'
                    }`}
                  >
                    {msg.sender === 'agent' && (
                      <div className="text-[10px] text-emerald-100 font-bold mb-0.5 flex items-center gap-1">
                        <User className="h-3 w-3" /> Sarah (Support)
                      </div>
                    )}
                    <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  </div>
                  
                  {/* Chatbot attached products recommendation support */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-2 w-full max-w-[90%]">
                      {msg.products.map(prod => (
                        <div 
                          key={prod._id} 
                          onClick={() => window.location.hash = `#product/${prod._id}`}
                          className="bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700 hover:shadow-md cursor-pointer transition text-left"
                        >
                          <img 
                            src={prod.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=200'} 
                            alt={prod.name} 
                            className="h-20 w-full object-cover rounded-lg"
                          />
                          <h4 className="font-semibold text-xs mt-1 truncate dark:text-white">{prod.name}</h4>
                          <span className="text-violet-600 dark:text-violet-400 font-bold text-xs">${prod.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-sm">
                <Loader className="h-4 w-4 animate-spin text-violet-600" />
                <span>AI is writing...</span>
              </div>
            )}
            {agentTyping && (
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-sm">
                <Loader className="h-4 w-4 animate-spin text-emerald-600" />
                <span className="italic">Sarah is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask customer support..."
              className="flex-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
            />
            <button
              type="submit"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white hover:bg-violet-700 hover:scale-105 transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
