import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Shield, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { ContextualNotification } from '@/hooks/useContextualLegalNotifications';
import { useNavigate } from 'react-router-dom';

interface ContextualLegalPromptProps {
  notification: ContextualNotification;
  onDismiss?: () => void;
  onAction?: () => void;
  compact?: boolean;
  className?: string;
}

export const ContextualLegalPrompt = ({
  notification,
  onDismiss,
  onAction,
  compact = false,
  className = ''
}: ContextualLegalPromptProps) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const handleAction = () => {
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
    onAction?.();
  };

  const getIcon = () => {
    switch (notification.priority) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'high':
        return <AlertCircle className="h-4 w-4 text-warning" />;
      case 'medium':
        return <Shield className="h-4 w-4 text-primary" />;
      default:
        return <Info className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getAlertVariant = () => {
    switch (notification.priority) {
      case 'critical':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getPriorityColor = () => {
    switch (notification.priority) {
      case 'critical':
        return 'bg-destructive text-destructive-foreground';
      case 'high':
        return 'bg-warning text-warning-foreground';
      case 'medium':
        return 'bg-primary text-primary-foreground';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  if (!isVisible) return null;

  if (compact) {
    return (
      <Alert variant={getAlertVariant()} className={`relative ${className}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-2">
            {getIcon()}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="text-sm font-medium truncate">{notification.title}</h4>
                <Badge variant="secondary" className={`text-xs ${getPriorityColor()}`}>
                  {notification.priority.toUpperCase()}
                </Badge>
              </div>
              <AlertDescription className="text-xs">
                {notification.message}
              </AlertDescription>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            {notification.actionText && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleAction}
                className="text-xs h-6 px-2"
              >
                {notification.actionText}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </Alert>
    );
  }

  return (
    <Card className={`border-l-4 ${notification.priority === 'critical' ? 'border-l-destructive' : 
      notification.priority === 'high' ? 'border-l-warning' : 'border-l-primary'} ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            {getIcon()}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="font-semibold">{notification.title}</h3>
                <Badge variant="secondary" className={getPriorityColor()}>
                  {notification.priority.toUpperCase()}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {notification.message}
              </p>
              {notification.actionText && (
                <Button
                  onClick={handleAction}
                  className="mr-2"
                  size="sm"
                >
                  {notification.actionText}
                </Button>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Wrapper for multiple notifications
interface ContextualLegalPromptsProps {
  notifications: ContextualNotification[];
  onDismiss?: (notificationId: string) => void;
  onAction?: (notification: ContextualNotification) => void;
  compact?: boolean;
  maxVisible?: number;
  className?: string;
}

export const ContextualLegalPrompts = ({
  notifications,
  onDismiss,
  onAction,
  compact = false,
  maxVisible = 3,
  className = ''
}: ContextualLegalPromptsProps) => {
  const visibleNotifications = notifications
    .sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    })
    .slice(0, maxVisible);

  if (visibleNotifications.length === 0) return null;

  return (
    <div className={`space-y-2 ${className}`}>
      {visibleNotifications.map((notification) => (
        <ContextualLegalPrompt
          key={notification.id}
          notification={notification}
          onDismiss={() => onDismiss?.(notification.id)}
          onAction={() => onAction?.(notification)}
          compact={compact}
        />
      ))}
      {notifications.length > maxVisible && (
        <div className="text-center">
          <Button variant="ghost" size="sm" onClick={() => {}}>
            +{notifications.length - maxVisible} more notifications
          </Button>
        </div>
      )}
    </div>
  );
};