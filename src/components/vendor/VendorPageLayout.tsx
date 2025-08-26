import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

interface VendorPageLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  actionButton?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
    variant?: 'default' | 'outline' | 'secondary';
  };
  headerExtra?: ReactNode;
}

export const VendorPageLayout = ({ 
  title, 
  description, 
  children, 
  actionButton,
  headerExtra 
}: VendorPageLayoutProps) => {
  return (
    <div className="space-y-4">
      {/* Standardized Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        
        <div className="flex items-center gap-3">
          {headerExtra}
          {actionButton && (
            <Button 
              onClick={actionButton.onClick}
              variant={actionButton.variant || 'default'}
            >
              {actionButton.icon && <actionButton.icon className="w-4 h-4 mr-2" />}
              {actionButton.label}
            </Button>
          )}
        </div>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
};