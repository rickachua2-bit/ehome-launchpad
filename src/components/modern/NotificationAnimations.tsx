import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, ReactNode } from "react";
import { Bell, CheckCircle, XCircle, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationProps {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message: string;
  autoClose?: boolean;
  duration?: number;
  onClose?: (id: string) => void;
}

interface NotificationToastProps extends NotificationProps {
  isVisible: boolean;
}

const notificationIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Bell
};

const notificationColors = {
  success: "bg-emerald-50 border-emerald-200 text-emerald-800",
  error: "bg-red-50 border-red-200 text-red-800",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-800", 
  info: "bg-blue-50 border-blue-200 text-blue-800"
};

export const NotificationToast = ({ 
  id, 
  type, 
  title, 
  message, 
  autoClose = true, 
  duration = 5000, 
  onClose,
  isVisible 
}: NotificationToastProps) => {
  const Icon = notificationIcons[type];

  useEffect(() => {
    if (autoClose && isVisible) {
      const timer = setTimeout(() => {
        onClose?.(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, id, onClose, isVisible]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ type: "tween", duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        "flex items-start space-x-3 p-4 rounded-lg border shadow-lg backdrop-blur-sm",
        notificationColors[type]
      )}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 500, damping: 25 }}
      >
        <Icon className="h-5 w-5 mt-0.5" />
      </motion.div>
      
      <div className="flex-1 min-w-0">
        <motion.p 
          className="text-sm font-medium"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          {title}
        </motion.p>
        <motion.p 
          className="text-sm opacity-90 mt-1"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          {message}
        </motion.p>
      </div>
      
      <motion.button
        onClick={() => onClose?.(id)}
        className="flex-shrink-0 p-1 hover:bg-black/10 rounded-full transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <X className="h-4 w-4" />
      </motion.button>
    </motion.div>
  );
};

export const NotificationContainer = ({ children }: { children: ReactNode }) => (
  <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md w-full">
    <AnimatePresence mode="popLayout">
      {children}
    </AnimatePresence>
  </div>
);

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationProps[]>([]);

  const addNotification = (notification: Omit<NotificationProps, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { ...notification, id }]);
    return id;
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll
  };
};

export const AnimatedBellIcon = ({ hasNotifications = false }: { hasNotifications?: boolean }) => (
  <motion.div className="relative">
    <motion.div
      animate={hasNotifications ? {
        rotate: [0, -10, 10, -10, 0],
        scale: [1, 1.1, 1]
      } : {}}
      transition={{
        duration: 0.5,
        repeat: hasNotifications ? Infinity : 0,
        repeatDelay: 3
      }}
    >
      <Bell className="h-5 w-5" />
    </motion.div>
    
    {hasNotifications && (
      <motion.div
        className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 25 }}
      />
    )}
  </motion.div>
);