import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useWallet } from '@/hooks/useWallet';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { Bell, Plus, Wallet, ChevronDown, LogOut, Settings, User, MessageSquare } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Logo } from '@/components/Logo';

export const DashboardHeader = () => {
  const { wallet } = useWallet();
  const { user, signOut } = useCustomAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Detect if we're in admin area
  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleSignOut = async () => {
    await signOut();
  };

  const getUserInitials = () => {
    if (user?.name) {
      return user.name
        .split(' ')
        .map(name => name[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user?.email?.[0]?.toUpperCase() || 'U';
  };

  const getRoleDisplay = () => {
    if (!user?.role) return 'User';
    return user.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <header className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="flex items-center justify-between h-full px-4">
        {/* Left side - Sidebar trigger and title */}
        <div className="flex items-center gap-4">
          <SidebarTrigger className="md:hidden" />
          <Logo size="sm" showText={false} className="mr-2" />
          <div className="hidden md:block">
            <h1 className="text-xl font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {user?.name || 'User'}</p>
          </div>
        </div>

        {/* Right side - Wallet, notifications, user menu */}
        <div className="flex items-center gap-4">
          {/* Wallet Balance */}
          {wallet && !isAdminRoute && (
            <div className="hidden sm:flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
              <Wallet className="w-4 h-4 text-primary" />
              <span className="font-medium">
                {wallet.currency} {wallet.balance.toFixed(2)}
              </span>
              <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => navigate('/dashboard/user/wallet')}>
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          )}

          {/* Notifications */}
          <div className="relative">
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative"
              onClick={() => navigate(isAdminRoute ? '/admin/notifications' : '/dashboard/user/notifications')}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 h-10">
                 <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-primary/10 text-primary font-medium">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium">{user?.name || 'User'}</p>
                  <p className="text-xs text-muted-foreground">{getRoleDisplay()}</p>
                </div>
                <ChevronDown className="w-4 h-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="font-medium">{user?.name || 'User'}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate(isAdminRoute ? '/admin/profile' : '/dashboard/user/profile')}>
                <User className="w-4 h-4 mr-2" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(isAdminRoute ? '/admin/messages' : '/dashboard/user/messages')}>
                <MessageSquare className="w-4 h-4 mr-2" />
                Messages
              </DropdownMenuItem>
              {!isAdminRoute && (
                <DropdownMenuItem onClick={() => navigate('/dashboard/user/wallet')}>
                  <Wallet className="w-4 h-4 mr-2" />
                  Wallet
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate(isAdminRoute ? '/admin/settings' : '/dashboard/user/profile')}>
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};