import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const FloatingAIAssistant = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isHovered, setIsHovered] = useState(false);
  
  const isOnAIPage = location.pathname.includes('/ai-assistant');

  const handleClick = () => {
    if (isOnAIPage) {
      navigate(-1); // Go back if already on AI page
    } else {
      navigate('/dashboard/agent/ai-assistant');
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-2">
      {/* Descriptive Label */}
      <div
        className={cn(
          "transition-all duration-300 ease-in-out",
          isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        )}
      >
        <div className="bg-gradient-to-r from-primary to-accent text-white px-4 py-2 rounded-lg shadow-lg">
          <p className="text-sm font-semibold whitespace-nowrap">
            ✨ Powered by AI
          </p>
          <p className="text-xs opacity-90">Verify & Negotiate Smart</p>
        </div>
      </div>

      {/* Main Button */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={handleClick}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className={cn(
                "h-14 rounded-full shadow-2xl transition-all duration-300 ease-in-out",
                "bg-gradient-to-r from-primary via-primary to-accent",
                "hover:shadow-primary/50 hover:scale-110",
                "group overflow-hidden",
                isHovered ? "w-auto px-6" : "w-14"
              )}
              size="lg"
            >
              <div className="flex items-center gap-2">
                {isOnAIPage ? (
                  <X className="h-5 w-5 animate-spin" style={{ animationDuration: '3s' }} />
                ) : (
                  <Sparkles className="h-5 w-5 animate-pulse" />
                )}
                
                <span
                  className={cn(
                    "whitespace-nowrap font-semibold transition-all duration-300",
                    isHovered ? "opacity-100 max-w-xs" : "opacity-0 max-w-0"
                  )}
                >
                  {isOnAIPage ? "Close AI" : "AI Assistant"}
                </span>
              </div>
              
              {/* Animated glow effect */}
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-xl animate-pulse" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="bg-primary text-primary-foreground">
            <p className="font-medium">
              {isOnAIPage ? "Close AI Assistant" : "Open AI Assistant - TrustGuard & SmartNegotiator"}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
