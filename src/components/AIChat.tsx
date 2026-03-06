import React, { useState, useRef, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { Send, Bot, User, Loader2, X } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export const AIChat: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            const completion = await insforge.ai.chat.completions.create({
                model: 'openai/gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are a helpful, friendly AI assistant integrated into a To-Do list app. Limit your responses to 3-5 concise sentences.' },
                    ...messages,
                    { role: 'user', content: userMessage }
                ]
            });

            const assistantMessage = completion.choices[0].message.content;
            if (assistantMessage) {
                setMessages((prev) => [...prev, { role: 'assistant', content: assistantMessage }]);
            }
        } catch (error) {
            console.error('Failed to send message:', error);
            setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error answering your request.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 p-4 bg-primary text-white rounded-full shadow-lg hover:shadow-indigo-500/50 transition-all hover:-translate-y-1 z-50 flex items-center justify-center border-none"
            >
                <Bot size={28} />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-slate-800/90 backdrop-blur-xl border border-white/10 shadow-2xl rounded-2xl overflow-hidden flex flex-col z-50" style={{ height: '500px', maxHeight: '80vh' }}>
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
                <div className="flex items-center gap-2 font-semibold">
                    <Bot className="text-primary" />
                    <span>AI Assistant</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-white transition-colors bg-transparent border-none p-1">
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground mt-10">
                        <Bot size={40} className="mx-auto mb-2 opacity-50" />
                        <p>How can I help you be more productive today?</p>
                    </div>
                ) : (
                    messages.filter(msg => msg.role !== 'system').map((msg, idx) => (
                        <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`p-2 rounded-full h-8 w-8 flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-white/10 text-white'}`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`px-4 py-2 rounded-2xl max-w-[75%] text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-black/40 text-foreground rounded-tl-sm'}`}>
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="p-2 rounded-full h-8 w-8 flex items-center justify-center flex-shrink-0 bg-white/10 text-white">
                            <Bot size={16} />
                        </div>
                        <div className="px-4 py-2 rounded-2xl bg-black/40 flex items-center">
                            <Loader2 size={16} className="animate-spin text-muted-foreground" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 bg-black/20">
                <div className="relative flex items-center">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything..."
                        className="w-full bg-black/40 border border-white/10 rounded-full pl-4 pr-12 py-3 text-sm flex-grow focus:outline-none focus:ring-1 focus:ring-indigo-500/50 placeholder:text-muted-foreground text-white"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-1 p-2 bg-primary text-white rounded-full hover:bg-indigo-500 disabled:opacity-50 transition-colors border-none flex items-center justify-center"
                    >
                        <Send size={16} />
                    </button>
                </div>
            </form>
        </div>
    );
};
