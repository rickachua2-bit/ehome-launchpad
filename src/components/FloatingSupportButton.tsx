import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, Bot, Mail, HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import { PublicSupportChatbot } from "./PublicSupportChatbot";

const supportOptions = [
  {
    icon: MessageCircle,
    label: "Chat on WhatsApp",
    action: "whatsapp",
    color: "bg-green-500 hover:bg-green-600",
  },
  {
    icon: Bot,
    label: "Chat with AI",
    action: "ai-chat",
    color: "bg-purple-500 hover:bg-purple-600",
  },
  {
    icon: Mail,
    label: "Contact Us",
    action: "contact",
    color: "bg-blue-500 hover:bg-blue-600",
  },
];

export const FloatingSupportButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleActionClick = (action: string) => {
    setIsOpen(false);
    
    if (action === "whatsapp") {
      const message = encodeURIComponent(
        "Hi eHomes! I'm visiting your website and have a question."
      );
      window.open(`https://wa.me/2348026990956?text=${message}`, "_blank");
    } else if (action === "ai-chat") {
      setIsChatOpen(true);
    } else if (action === "contact") {
      navigate("/contact");
    }
  };

  return (
    <>
      <div className={`fixed ${isMobile ? 'bottom-20 left-4' : 'bottom-6 left-6'} z-50`}>
        {/* Support Action Buttons */}
        {isOpen && (
          <div className="absolute bottom-16 left-0 space-y-3 animate-scale-in">
            {supportOptions.map((option, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Button
                  size="icon"
                  className={`h-12 w-12 rounded-full shadow-lg ${option.color} text-white hover:scale-110 transition-all duration-200`}
                  onClick={() => handleActionClick(option.action)}
                >
                  <option.icon className="h-5 w-5" />
                </Button>
                <div className="bg-background/95 backdrop-blur rounded-full px-3 py-2 shadow-lg border">
                  <span className="text-sm font-medium whitespace-nowrap">
                    {option.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Main Support FAB */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className={`
                h-14 w-14 rounded-full shadow-xl transition-all duration-300
                ${isOpen 
                  ? 'bg-red-500 hover:bg-red-600 rotate-45' 
                  : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 hover:scale-110'
                }
                text-white
              `}
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <HelpCircle className="h-6 w-6" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            {isOpen ? "Close" : "Need Assistance?"}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* AI Chatbot Modal */}
      {isChatOpen && (
        <PublicSupportChatbot
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </>
  );
};
