import { useState, useRef, useEffect } from "react";
import { X, Send, Bot, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface PublicSupportChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickQuestions = [
  "How do I find a property?",
  "What are your legal service fees?",
  "Tell me about insurance options",
  "How does the escrow system work?",
  "How can I become an agent?",
  "What's rent-to-own?",
];

export const PublicSupportChatbot = ({ isOpen, onClose }: PublicSupportChatbotProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm eHomes AI Assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickQuestions, setShowQuickQuestions] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend || isLoading) return;

    const userMessage: Message = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setShowQuickQuestions(false);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('public-support-chat', {
        body: { 
          messages: [...messages, userMessage]
        }
      });

      if (error) {
        if (error.message?.includes('429')) {
          toast.error("Too many requests. Please try again in a moment.");
        } else if (error.message?.includes('402')) {
          toast.error("Service temporarily unavailable. Please contact us directly.");
        } else {
          throw error;
        }
        return;
      }

      if (data?.response) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.response },
        ]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast.error("Failed to get response. Please try again.");
      setMessages((prev) => [
        ...prev,
        { 
          role: "assistant", 
          content: "I'm having trouble connecting. Please contact us at +234-802-699-0956 or support@ehomesng.com" 
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:justify-end p-4 animate-fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-primary/20 via-black/60 to-accent/20 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Chat Window */}
      <div className="relative w-full max-w-md h-[600px] sm:h-[550px] bg-gradient-to-br from-background via-background to-primary-light/5 border-2 border-primary/20 rounded-2xl shadow-2xl flex flex-col animate-scale-in overflow-hidden">
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        {/* Header */}
        <div className="relative flex items-center justify-between p-5 border-b-2 border-primary/20 bg-gradient-to-r from-primary via-primary-dark to-primary shadow-primary">
          {/* Animated sparkles */}
          <div className="absolute inset-0 overflow-hidden">
            <Sparkles className="absolute top-2 right-20 h-4 w-4 text-accent/60 animate-pulse" />
            <Sparkles className="absolute bottom-3 left-24 h-3 w-3 text-accent/40 animate-pulse delay-300" />
          </div>
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="relative">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-accent to-accent-light flex items-center justify-center shadow-lg animate-bounce-subtle">
                <Bot className="h-7 w-7 text-primary" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 bg-success rounded-full border-2 border-white animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg flex items-center gap-1">
                eHomes AI
                <Sparkles className="h-4 w-4 text-accent animate-pulse" />
              </h3>
              <p className="text-xs text-white/90 font-medium">Online • Here to help</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-xl transition-all duration-300 hover:scale-110 relative z-10"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-5 relative z-10 bg-gradient-to-b from-white via-primary-light/5 to-white" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div
                  className={`max-w-[85%] rounded-xl p-4 shadow-soft transition-all duration-300 hover:shadow-medium ${
                    message.role === "user"
                      ? "bg-gradient-to-br from-primary to-primary-dark text-white ml-8"
                      : "bg-gradient-to-br from-white to-primary-light/10 border-2 border-primary/10 text-foreground mr-8"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary/20">
                      <Bot className="h-4 w-4 text-primary" />
                      <span className="text-xs font-semibold text-primary">eHomes Assistant</span>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            
            {/* Quick Questions */}
            {showQuickQuestions && messages.length === 1 && !isLoading && (
              <div className="space-y-3 pt-3 animate-slide-up">
                <div className="flex items-center justify-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                  <p className="text-xs font-semibold text-primary flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Quick questions
                  </p>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {quickQuestions.map((question, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="text-xs h-auto py-3 px-4 justify-start text-left border-2 border-primary/20 bg-gradient-to-r from-white to-primary-light/10 hover:from-primary/10 hover:to-primary/20 hover:border-primary/40 hover:shadow-soft transition-all duration-300 rounded-xl group"
                      onClick={() => handleSend(question)}
                    >
                      <span className="group-hover:text-primary transition-colors">{question}</span>
                      <Send className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 text-primary transition-all duration-300 group-hover:translate-x-1" />
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            {isLoading && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-gradient-to-br from-white to-primary-light/10 border-2 border-primary/10 rounded-xl p-4 shadow-soft mr-8">
                  <div className="flex items-center gap-3">
                    <Bot className="h-4 w-4 text-primary animate-pulse" />
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="p-5 border-t-2 border-primary/20 bg-gradient-to-r from-background to-primary-light/5 relative z-10">
          <div className="flex gap-3">
            <div className="flex-1 relative group">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask anything about eHomes..."
                disabled={isLoading}
                className="w-full h-12 px-4 bg-white border-2 border-primary/20 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-300 placeholder:text-muted-foreground/60 group-hover:border-primary/40"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Sparkles className="h-4 w-4 text-accent animate-pulse" />
              </div>
            </div>
            <Button
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              size="icon"
              className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-primary hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all duration-300"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <span className="text-primary">📞</span>
              <span>+234-802-699-0956</span>
              <span className="text-primary">•</span>
              <span className="text-accent font-semibold">24/7 Support</span>
            </p>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
          </div>
        </div>
      </div>
    </div>
  );
};
