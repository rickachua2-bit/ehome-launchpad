import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertTriangle, XCircle, Flag } from "lucide-react";

interface PropertyStatusBadgeProps {
  status: 'available' | 'rented' | 'sold' | 'pending_verification' | 'flagged';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PropertyStatusBadge = ({ status, className, size = 'md' }: PropertyStatusBadgeProps) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'available':
        return {
          label: 'Available',
          variant: 'default' as const,
          icon: CheckCircle,
          className: 'bg-green-100 text-green-800 hover:bg-green-200'
        };
      case 'rented':
        return {
          label: 'Rented',
          variant: 'secondary' as const,
          icon: XCircle,
          className: 'bg-blue-100 text-blue-800 hover:bg-blue-200'
        };
      case 'sold':
        return {
          label: 'Sold',
          variant: 'secondary' as const,
          icon: XCircle,
          className: 'bg-gray-100 text-gray-800 hover:bg-gray-200'
        };
      case 'pending_verification':
        return {
          label: 'Needs Update',
          variant: 'outline' as const,
          icon: Clock,
          className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-300'
        };
      case 'flagged':
        return {
          label: 'Flagged',
          variant: 'destructive' as const,
          icon: Flag,
          className: 'bg-red-100 text-red-800 hover:bg-red-200'
        };
      default:
        return {
          label: 'Unknown',
          variant: 'outline' as const,
          icon: AlertTriangle,
          className: 'bg-gray-100 text-gray-600'
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5'
  };

  return (
    <Badge 
      variant={config.variant}
      className={`
        ${config.className} 
        ${sizeClasses[size]}
        inline-flex items-center gap-1 font-medium
        ${className || ''}
      `}
    >
      <Icon className={`${size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'}`} />
      {config.label}
    </Badge>
  );
};