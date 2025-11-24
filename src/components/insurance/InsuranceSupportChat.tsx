import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MessageSquare,
  Send,
  Phone,
  Mail,
  Clock,
  User,
  Bot,
  Paperclip,
  X,
  CheckCircle
} from "lucide-react";
import { format } from "date-fns";

interface Message {
  id: string;
  sender: 'user' | 'agent' | 'bot';
  content: string;
  timestamp: Date;
  attachments?: string[];
}

interface FAQ {
  question: string;
  answer: string;
  category: string;
}

export const InsuranceSupportChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      content: 'Hello! I\'m your insurance assistant. How can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const quickReplies = [
    'Check claim status',
    'File a new claim',
    'Policy renewal',
    'Payment options',
    'Coverage details',
    'Contact agent'
  ];

  const faqs: FAQ[] = [
    {
      question: 'How long does claim processing take?',
      answer: 'Most claims are processed within 48 hours for amounts under ₦100,000. Larger claims may take 5-7 business days.',
      category: 'Claims'
    },
    {
      question: 'Can I cancel my policy?',
      answer: 'Yes, you can cancel your policy at any time. Please note that cancellation fees may apply depending on your policy terms.',
      category: 'Policy'
    },
    {
      question: 'What payment methods are accepted?',
      answer: 'We accept wallet payments, card payments, bank transfers, and mobile money transfers.',
      category: 'Payments'
    },
    {
      question: 'How do I add additional coverage?',
      answer: 'You can upgrade your policy anytime through your dashboard or contact our support team for assistance.',
      category: 'Coverage'
    }
  ];

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (content?: string) => {
    const messageContent = content || inputMessage.trim();
    if (!messageContent) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: messageContent,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');
    setShowQuickReplies(false);

    // Simulate AI response
    setIsTyping(true);
    setTimeout(() => {
      const response = generateBotResponse(messageContent);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        content: response,
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 1500);
  };

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('claim')) {
      return 'I can help you with your claim. To check the status of an existing claim, please provide your claim number. To file a new claim, click on the "Submit New Claim" button in your Claims Portal.';
    } else if (lowerMessage.includes('policy') || lowerMessage.includes('coverage')) {
      return 'I\'d be happy to help with your policy. You can view all your active policies in your dashboard. Would you like information about coverage details, renewal, or upgrades?';
    } else if (lowerMessage.includes('payment')) {
      return 'For payment-related queries, you can view your payment history and upcoming payments in your dashboard. We accept wallet payments, cards, bank transfers, and mobile money. Would you like to make a payment now?';
    } else if (lowerMessage.includes('renewal')) {
      return 'Policy renewals are easy! You can enable auto-renewal for seamless coverage continuation, or manually renew your policy 30 days before expiration. Would you like me to check your upcoming renewals?';
    } else if (lowerMessage.includes('contact') || lowerMessage.includes('agent')) {
      return 'I can connect you with a live agent. Our support hours are Monday-Friday: 8AM-6PM, Saturday: 9AM-4PM. You can also email us at support@insurance.com or call +234 123 456 7890.';
    } else {
      return 'I\'m here to help! You can ask me about claims, policies, payments, renewals, or any other insurance-related questions. How can I assist you?';
    }
  };

  const handleQuickReply = (reply: string) => {
    handleSendMessage(reply);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-primary" />
            Support & Help
          </h2>
          <p className="text-muted-foreground">
            Get instant help with your insurance questions
          </p>
        </div>
        <Badge variant="outline" className="gap-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          Online
        </Badge>
      </div>

      {/* Contact Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Live Chat</h3>
                <p className="text-sm text-muted-foreground">Instant support</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Phone className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Call Us</h3>
                <p className="text-sm text-muted-foreground">+234 123 456 7890</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Mail className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">Email</h3>
                <p className="text-sm text-muted-foreground">support@insurance.com</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Window */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src="/placeholder.svg" />
                    <AvatarFallback>AI</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">Insurance Assistant</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      Online
                    </CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarFallback>
                          {message.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          message.sender === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {format(message.timestamp, 'HH:mm')}
                        </p>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback>
                          <Bot className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-muted rounded-lg p-3">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100" />
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              {/* Quick Replies */}
              {showQuickReplies && (
                <div className="border-t p-4">
                  <p className="text-sm text-muted-foreground mb-2">Quick replies:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickReplies.map((reply) => (
                      <Button
                        key={reply}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickReply(reply)}
                      >
                        {reply}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <Input
                    placeholder="Type your message..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button onClick={() => handleSendMessage()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Support Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Monday - Friday</span>
                <span className="font-medium">8AM - 6PM</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Saturday</span>
                <span className="font-medium">9AM - 4PM</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Sunday</span>
                <span className="font-medium">Closed</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Frequently Asked</CardTitle>
              <CardDescription>Common questions</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {faqs.map((faq, index) => (
                    <div key={index} className="space-y-2">
                      <h4 className="font-semibold text-sm">{faq.question}</h4>
                      <p className="text-sm text-muted-foreground">{faq.answer}</p>
                      {index < faqs.length - 1 && <div className="border-b pt-2" />}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
