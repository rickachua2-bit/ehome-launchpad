import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface TransactionFeedbackProps {
  status: "idle" | "loading" | "success" | "error";
  message?: string;
  progress?: number;
  onComplete?: () => void;
}

export const TransactionFeedback = ({ 
  status, 
  message, 
  progress = 0, 
  onComplete 
}: TransactionFeedbackProps) => {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (status === "success") {
      setShowConfetti(true);
      const timer = setTimeout(() => {
        setShowConfetti(false);
        onComplete?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status, onComplete]);

  const statusConfig = {
    idle: { icon: null, color: "bg-muted", message: "Ready" },
    loading: { icon: Loader2, color: "bg-blue-500", message: message || "Processing..." },
    success: { icon: CheckCircle, color: "bg-emerald-500", message: message || "Success!" },
    error: { icon: XCircle, color: "bg-red-500", message: message || "Error occurred" }
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <AnimatePresence mode="wait">
      {status !== "idle" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}  
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        >
          <Card className="w-80 mx-4">
            <CardContent className="p-6 text-center">
              {/* Icon */}
              <motion.div
                className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4",
                  config.color
                )}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                {Icon && (
                  <Icon 
                    className={cn(
                      "w-8 h-8 text-white",
                      status === "loading" && "animate-spin"
                    )} 
                  />
                )}
              </motion.div>

              {/* Progress Bar */}
              {status === "loading" && (
                <div className="w-full bg-muted rounded-full h-2 mb-4">
                  <motion.div
                    className="bg-blue-500 h-2 rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}

              {/* Message */}
              <motion.p 
                className="text-lg font-medium"
                key={config.message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                {config.message}
              </motion.p>

              {/* Confetti Animation */}
              {showConfetti && status === "success" && (
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-emerald-500 rounded-full"
                      style={{
                        left: `${50 + (Math.random() - 0.5) * 60}%`,
                        top: `${50 + (Math.random() - 0.5) * 60}%`,
                      }}
                      initial={{ scale: 0, y: 0 }}
                      animate={{ 
                        scale: [0, 1, 0],
                        y: [-20, -40, -60],
                        x: [(Math.random() - 0.5) * 100]
                      }}
                      transition={{ 
                        duration: 1.5, 
                        delay: i * 0.1,
                        ease: "easeOut"
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ShakeAnimationProps {
  trigger: boolean;
  children: React.ReactNode;
  onAnimationComplete?: () => void;
}

export const ShakeAnimation = ({ trigger, children, onAnimationComplete }: ShakeAnimationProps) => {
  return (
    <motion.div
      animate={trigger ? {
        x: [-10, 10, -10, 10, -5, 5, 0],
      } : {}}
      transition={{ 
        duration: 0.5,
        ease: "easeInOut"
      }}
      onAnimationComplete={onAnimationComplete}
    >
      {children}
    </motion.div>
  );
};

export const PulseAnimation = ({ children, active = false }: { 
  children: React.ReactNode; 
  active?: boolean; 
}) => (
  <motion.div
    animate={active ? {
      scale: [1, 1.05, 1],
      opacity: [1, 0.8, 1]
    } : {}}
    transition={{
      duration: 1,
      repeat: active ? Infinity : 0,
      ease: "easeInOut"
    }}
  >
    {children}
  </motion.div>
);