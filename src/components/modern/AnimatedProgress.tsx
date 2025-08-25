import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface AnimatedProgressProps {
  value: number;
  max?: number;
  className?: string;
  showLabel?: boolean;
  label?: string;
  color?: "primary" | "success" | "warning" | "danger";
  size?: "sm" | "md" | "lg";
  delay?: number;
}

const colorClasses = {
  primary: "bg-emerald-500",
  success: "bg-green-500", 
  warning: "bg-yellow-500",
  danger: "bg-red-500"
};

const sizeClasses = {
  sm: "h-1",
  md: "h-2", 
  lg: "h-3"
};

export const AnimatedProgress = ({
  value,
  max = 100,
  className,
  showLabel = false,
  label,
  color = "primary",
  size = "md",
  delay = 0
}: AnimatedProgressProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [animatedValue, setAnimatedValue] = useState(0);
  
  const percentage = Math.min((value / max) * 100, 100);

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        setAnimatedValue(percentage);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isInView, percentage, delay]);

  return (
    <div ref={ref} className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-2">
          {label && (
            <span className="text-sm font-medium text-foreground">{label}</span>
          )}
          {showLabel && (
            <motion.span 
              className="text-sm text-muted-foreground"
              animate={{ opacity: isInView ? 1 : 0 }}
              transition={{ delay: delay + 0.2 }}
            >
              {Math.round(animatedValue)}%
            </motion.span>
          )}
        </div>
      )}
      
      <div
        className={cn(
          "w-full bg-muted rounded-full overflow-hidden",
          sizeClasses[size]
        )}
      >
        <motion.div
          className={cn(
            "h-full rounded-full transition-colors duration-200",
            colorClasses[color]
          )}
          initial={{ width: "0%" }}
          animate={{ width: isInView ? `${animatedValue}%` : "0%" }}
          transition={{
            duration: 1.2,
            ease: [0.4, 0, 0.2, 1],
            delay: delay
          }}
        />
      </div>
    </div>
  );
};

export const AnimatedCountUp = ({
  value,
  duration = 1,
  delay = 0,
  prefix = "",
  suffix = "",
  className
}: {
  value: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        let start = 0;
        const end = value;
        const increment = end / (duration * 60); // 60fps
        
        const counter = setInterval(() => {
          start += increment;
          if (start >= end) {
            setCount(end);
            clearInterval(counter);
          } else {
            setCount(Math.floor(start));
          }
        }, 1000 / 60);

        return () => clearInterval(counter);
      }, delay * 1000);

      return () => clearTimeout(timer);
    }
  }, [isInView, value, duration, delay]);

  return (
    <span ref={ref} className={className}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
};