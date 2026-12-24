import { Home, ShoppingCart, Scale, Shield, Truck, Wallet, Building, Users, MapPin, FileText } from "lucide-react";

interface ServiceShowcaseProps {
  type: 'login' | 'signup' | 'reset' | 'otp';
}

export const AuthServiceShowcase = ({ type }: ServiceShowcaseProps) => {
  const getContent = () => {
    switch (type) {
      case 'login':
        return {
          title: "Welcome Back to eHomes",
          subtitle: "The Future of Real Estate Living",
          description: "Find your dream property, pay rent securely, shop home essentials, and more.",
          services: [
            { icon: Home, title: "Properties", desc: "Buy, Rent, Rent-to-Own" },
            { icon: ShoppingCart, title: "Marketplace", desc: "Furniture & Appliances" },
            { icon: Scale, title: "Legal Services", desc: "Document Verification" },
            { icon: Shield, title: "Insurance", desc: "Protect Your Assets" },
            { icon: Truck, title: "Logistics", desc: "Moving & Delivery" },
            { icon: FileText, title: "Utilities", desc: "Household Bills" }
          ]
        };
      
      case 'signup':
        return {
          title: "Join the eHomes Community",
          subtitle: "The Future of Real Estate Living",
          description: "Access everything you need for your real estate journey in one platform.",
          services: [
            { icon: Home, title: "Find Properties", desc: "Rent, Buy, Pay-to-Own" },
            { icon: ShoppingCart, title: "Shop Essentials", desc: "Furniture & Home Goods" },
            { icon: Scale, title: "Legal Support", desc: "Deed Verification & More" },
            { icon: Shield, title: "Insurance Plans", desc: "Comprehensive Coverage" },
            { icon: Truck, title: "Moving Services", desc: "Professional Movers" },
            { icon: FileText, title: "Utilities", desc: "Pay Bills Seamlessly" }
          ]
        };
      
      case 'reset':
        return {
          title: "Secure Account Recovery",
          subtitle: "Protecting Your eHomes Journey",
          description: "Secure your account with OTP protection and modern authentication. Reset your password safely with our secure verification system.",
          services: []
        };
      
      case 'otp':
        return {
          title: "Secure Verification",
          subtitle: "Protecting Your Home Journey",
          description: "Enter the 6-digit OTP sent to your email to continue. We're protecting your journey with secure verification.",
          services: []
        };
        
      default:
        return {
          title: "eHomes",
          subtitle: "The Future of Real Estate Living",
          description: "Your complete real estate platform.",
          services: []
        };
    }
  };

  const content = getContent();
  
  const floatingIcons = {
    login: ['🏠', '🛒', '⚖️', '🛡️'],
    signup: ['🏡', '🛒', '⚖️', '🛡️', '🚚', '💳'],
    reset: ['🔐', '🛡️', '🔑', '✅'],
    otp: ['📱', '✉️', '🔐', '🏠']
  };

  return (
    <div className="auth-branding-side">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary-dark/90 to-foreground/90"></div>
      
      {/* Floating Background Icons */}
      {floatingIcons[type].map((icon, index) => (
        <div 
          key={index}
          className={`auth-floating-icon ${
            index === 0 ? 'top-10 left-10 text-6xl' :
            index === 1 ? 'top-32 right-20 text-4xl' :
            index === 2 ? 'bottom-32 left-16 text-5xl' :
            'bottom-10 right-10 text-4xl'
          }`}
          style={{ animationDelay: `${index * 2}s` }}
        >
          {icon}
        </div>
      ))}
      
      <div className="relative z-10 flex flex-col justify-center h-full p-12 text-white">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{content.title}</h1>
          <p className="text-xl opacity-90 mb-2">{content.subtitle}</p>
          <p className="text-lg opacity-75">{content.description}</p>
        </div>
        
        {content.services.length > 0 && (
          <div className="auth-service-grid">
            {content.services.map((service, index) => (
              <div key={index} className="auth-service-item">
                <service.icon className="w-6 h-6" />
                <div>
                  <p className="font-medium">{service.title}</p>
                  <p className="text-sm opacity-75">{service.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {(type === 'reset' || type === 'otp') && (
          <div className="flex items-center justify-center mb-8">
            <div className="w-64 h-48 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">
                  {type === 'reset' ? '🏠' : '👨‍👩‍👧‍👦'}
                </div>
                <p className="font-medium">
                  {type === 'reset' ? 'Your Home Journey' : 'Family Unlocking'}
                </p>
                <p className="text-sm opacity-75">
                  {type === 'reset' ? 'Remains Protected' : 'Their New Home'}
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="mt-8 pt-8 border-t border-white/20">
          <p className="text-sm opacity-75">
            {type === 'otp' 
              ? '🔒 Never share your verification code with anyone'
              : 'Trusted by Agents, Developers, Renters, and Homeowners across Nigeria'
            }
          </p>
          <p className="text-xs opacity-60 mt-2">
            {type === 'otp'
              ? 'eHomes will never ask for your OTP via phone or email'
              : '🔒 Your data is protected with bank-grade encryption'
            }
          </p>
        </div>
      </div>
    </div>
  );
};