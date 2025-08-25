import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { forwardRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimatedCardProps {
  className?: string;
  children: ReactNode;
  hover?: boolean;
  stagger?: boolean;
  delay?: number;
  direction?: "up" | "down" | "left" | "right";
}

const AnimatedCard = forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ className, hover = true, stagger = false, delay = 0, direction = "up", children }, ref) => {
    const getInitialPosition = () => {
      switch (direction) {
        case "up": return { y: 20 };
        case "down": return { y: -20 };
        case "left": return { x: 20 };
        case "right": return { x: -20 };
        default: return { y: 20 };
      }
    };

    const variants = {
      hidden: { 
        opacity: 0, 
        ...getInitialPosition(),
        scale: 0.95
      },
      visible: { 
        opacity: 1, 
        x: 0, 
        y: 0, 
        scale: 1,
        transition: {
          type: "tween" as const,
          duration: 0.4,
          ease: [0.4, 0, 0.2, 1] as const,
          delay: stagger ? delay : 0
        }
      },
      hover: hover ? { 
        y: -4, 
        scale: 1.02,
        transition: { 
          type: "tween" as const, 
          duration: 0.2 
        }
      } : {}
    };

    return (
      <motion.div
        ref={ref}
        variants={variants}
        initial="hidden"
        animate="visible"
        whileHover={hover ? "hover" : undefined}
        className="inline-block w-full"
      >
        <Card 
          className={cn(
            "transition-all duration-200",
            hover && "hover:shadow-lg",
            className
          )}
        >
          {children}
        </Card>
      </motion.div>
    );
  }
);

AnimatedCard.displayName = "AnimatedCard";

export { AnimatedCard };