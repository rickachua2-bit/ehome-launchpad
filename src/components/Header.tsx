import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Home,
  Menu,
  X,
  ChevronDown,
  ShoppingCart,
  Building2,
  Wrench,
  Info
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, profile, userRole, signOut } = useAuth();

  const mainMenuItems = [
    {
      label: 'Home',
      href: '/',
      icon: Home,
      submenu: null
    },
    {
      label: 'Marketplace',
      href: '/marketplace',
      icon: ShoppingCart,
      submenu: [
        { label: 'Browse Products', href: '/marketplace' },
        { label: 'Shopping Cart', href: '/cart' },
        { label: 'My Orders', href: '/orders' }
      ]
    },
    {
      label: 'Properties',
      href: '/properties',
      icon: Building2,
      submenu: null
    },
    {
      label: 'Services',
      href: '/services',
      icon: Wrench,
      submenu: [
        { label: 'Home Services', href: '/services' },
        { label: 'Logistics', href: '/logistics' },
        { label: 'Legal Services', href: '/legal-services' },
        { label: 'Insurance', href: '/insurance' },
        { label: 'Utilities', href: '/utilities' }
      ]
    },
    {
      label: 'About',
      href: '/about',
      icon: Info,
      submenu: [
        { label: 'About Us', href: '/about' },
        { label: 'Contact', href: '/contact' }
      ]
    }
  ];

  const isActiveLink = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  const isActiveMenuItem = (menuItem: any) => {
    if (menuItem.submenu) {
      return menuItem.submenu.some((sub: any) => isActiveLink(sub.href));
    }
    return isActiveLink(menuItem.href);
  };

  const handleSignOut = async () => {
    await signOut();
    setIsMobileMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (!profile) return '/dashboard';
    
    switch (profile.primary_role) {
      case 'admin':
        return '/dashboard/admin';
      case 'agent':
        return '/dashboard/agent';
      case 'vendor':
        return '/dashboard/vendor';
      case 'logistics_provider':
        return '/dashboard/logistics';
      default:
        return '/dashboard';
    }
  };

  return (
    <header className="border-b bg-card/95 backdrop-blur sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Home className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">eHomes</span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {mainMenuItems.map((item) => (
              item.submenu ? (
                <DropdownMenu key={item.label}>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className={`transition-colors flex items-center space-x-1 ${
                        isActiveMenuItem(item)
                          ? 'text-primary font-medium'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="start" 
                    className="z-50 bg-background border shadow-lg min-w-[200px]"
                  >
                    {item.submenu.map((subItem) => (
                      <DropdownMenuItem key={subItem.href} asChild>
                        <Link 
                          to={subItem.href}
                          className={`w-full px-3 py-2 text-sm transition-colors cursor-pointer ${
                            isActiveLink(subItem.href)
                              ? 'text-primary font-medium bg-accent'
                              : 'text-muted-foreground hover:text-primary hover:bg-accent'
                          }`}
                        >
                          {subItem.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link 
                  key={item.href}
                  to={item.href} 
                  className={`transition-colors ${
                    isActiveLink(item.href)
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground hover:text-primary'
                  }`}
                >
                  {item.label}
                </Link>
              )
            ))}
            {(!user || userRole === 'super_admin') && (
              <Link
                to="/super-admin-login"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                Super Admin Login
              </Link>
            )}
          </nav>
          
          {/* Desktop Auth/User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link to={getDashboardLink()}>
                  <Button variant="ghost" className="text-muted-foreground hover:text-primary">
                    Dashboard
                  </Button>
                </Link>
                <Button 
                  variant="outline"
                  onClick={handleSignOut}
                  className="text-muted-foreground hover:text-primary"
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-muted-foreground hover:text-primary">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button className="bg-primary hover:bg-primary/90">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border/50 py-4">
            <nav className="flex flex-col space-y-4">
              {mainMenuItems.map((item) => (
                <div key={item.label}>
                  {item.submenu ? (
                    <div className="space-y-2">
                      <div className={`font-medium flex items-center space-x-2 ${
                        isActiveMenuItem(item)
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      }`}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </div>
                      <div className="ml-6 space-y-2">
                        {item.submenu.map((subItem) => (
                          <Link 
                            key={subItem.href}
                            to={subItem.href}
                            className={`block text-sm transition-colors ${
                              isActiveLink(subItem.href)
                                ? 'text-primary font-medium'
                                : 'text-muted-foreground hover:text-primary'
                            }`}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Link 
                      to={item.href}
                      className={`flex items-center space-x-2 transition-colors ${
                        isActiveLink(item.href)
                          ? 'text-primary font-medium'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  )}
                </div>
              ))}
              
              {/* Mobile Auth/User Menu */}
              <div className="pt-4 border-t border-border/50 space-y-3">
                {user ? (
                  <>
                    <Link 
                      to={getDashboardLink()}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-primary">
                        Dashboard
                      </Button>
                    </Link>
                    <Button 
                      variant="outline"
                      onClick={handleSignOut}
                      className="w-full text-muted-foreground hover:text-primary"
                    >
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-primary">
                        Login
                      </Button>
                    </Link>
                    <Link 
                      to="/signup"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Button className="w-full bg-primary hover:bg-primary/90">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;