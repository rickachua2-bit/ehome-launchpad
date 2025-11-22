import logo from '@/assets/logo.png';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo = ({ className = '', size = 'md', showText = true }: LogoProps) => {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12'
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src={logo} 
        alt="eHomes Logo" 
        className={`${sizeClasses[size]} w-auto object-contain`}
      />
      {showText && (
        <span className="font-bold text-primary text-lg hidden sm:inline-block">
          eHomes
        </span>
      )}
    </div>
  );
};
