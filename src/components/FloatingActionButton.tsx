import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingActionButtonProps {
  onClick?: () => void;
  className?: string;
  label?: string;
}

export const FloatingActionButton = ({ 
  onClick, 
  className,
  label = "Add Property" 
}: FloatingActionButtonProps) => {
  return (
    <Button
      onClick={onClick}
      className={cn(
        "fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-large hover:shadow-xl",
        "bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent",
        "transition-all duration-300 hover:-translate-y-1 active:scale-95",
        "lg:h-auto lg:w-auto lg:px-6 lg:py-3 lg:rounded-xl",
        className
      )}
      size="lg"
    >
      <Plus className="h-6 w-6 lg:mr-2" />
      <span className="hidden lg:inline font-medium">{label}</span>
    </Button>
  );
};