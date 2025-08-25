import { motion, HTMLMotionProps } from "framer-motion";
import { Button, ButtonProps } from "@/components/ui/button";
import { forwardRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimatedButtonProps extends Omit<ButtonProps, 'children'> {
  children: ReactNode;
  ripple?: boolean;
  glow?: boolean;
}

const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ className, variant = "default", size = "default", ripple = true, glow = false, children, ...props }, ref) => {
    const baseVariants = {
      initial: { scale: 1 },
      hover: { scale: 1.02 },
      tap: { scale: 0.98 }
    };

    const glowVariants = glow ? {
      initial: { boxShadow: "0 0 0 rgba(16, 185, 129, 0)" },
      hover: { boxShadow: "0 0 20px rgba(16, 185, 129, 0.3)" },
      tap: { boxShadow: "0 0 10px rgba(16, 185, 129, 0.2)" }
    } : {};

    return (
      <motion.div
        variants={{ ...baseVariants, ...glowVariants }}
        initial="initial"
        whileHover="hover"
        whileTap="tap"
        transition={{ type: "tween" as const, duration: 0.15 }}
        className="inline-block"
      >
        <Button
          ref={ref}
          variant={variant}
          size={size}
          className={cn(
            "relative overflow-hidden transition-colors duration-200",
            glow && "shadow-lg",
            className
          )}
          {...props}
        >
          {ripple && (
            <motion.div
              className="absolute inset-0 bg-white/20 rounded-full scale-0 pointer-events-none"
              animate={{ scale: [0, 1], opacity: [0.5, 0] }}
              transition={{ duration: 0.4 }}
              key={Math.random()} // Force re-animation on each click
            />
          )}
          {children}
        </Button>
      </motion.div>
    );
  }
);

AnimatedButton.displayName = "AnimatedButton";

export { AnimatedButton };