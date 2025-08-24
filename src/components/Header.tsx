import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Home,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, profile, userRole, signOut } = useAuth();

  const navigationLinks = [
    { label: 'Home', href: '/' },
    { label: 'Marketplace', href: '/marketplace' },
    { label: 'Cart', href: '/cart' },
    { label: 'Orders', href: '/orders' },
    { label: 'Properties', href: '/properties' },
    { label: 'Utilities', href: '/utilities' },
    { label: 'Logistics', href: '/logistics' },
    { label: 'Services', href: '/services' },
    { label: 'Legal', href: '/legal-services' },
    { label: 'Insurance', href: '/insurance' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' }
  ];

  const isActiveLink = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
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
            {navigationLinks.map((link) => (
              <Link 
                key={link.href}
                to={link.href} 
                className={`transition-colors ${
                  isActiveLink(link.href)
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {link.label}
              </Link>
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
              {navigationLinks.map((link) => (
                <Link 
                  key={link.href}
                  to={link.href}
                  className={`transition-colors ${
                    isActiveLink(link.href)
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground hover:text-primary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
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