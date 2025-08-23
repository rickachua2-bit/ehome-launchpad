import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import {
  Share2,
  Copy,
  MessageCircle,
  Facebook,
  Twitter,
  Mail,
  ExternalLink
} from 'lucide-react';

interface SharePropertyButtonProps {
  propertyId: string;
  propertyTitle: string;
  propertyPrice?: number;
  propertyLocation?: string;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const SharePropertyButton = ({
  propertyId,
  propertyTitle,
  propertyPrice,
  propertyLocation,
  className = '',
  variant = 'secondary',
  size = 'icon'
}: SharePropertyButtonProps) => {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getPropertyUrl = () => {
    return `${window.location.origin}/property/${propertyId}`;
  };

  const getShareText = () => {
    const price = propertyPrice ? formatPrice(propertyPrice) : '';
    const location = propertyLocation ? `in ${propertyLocation}` : '';
    return `Check out this amazing property: ${propertyTitle} ${price} ${location} on eHomes! 🏠`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getPropertyUrl());
      toast({
        title: "Link copied!",
        description: "Property link has been copied to your clipboard."
      });
      setIsOpen(false);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again or manually copy the URL.",
        variant: "destructive"
      });
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`${getShareText()} ${getPropertyUrl()}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
    setIsOpen(false);
  };

  const handleFacebookShare = () => {
    const url = encodeURIComponent(getPropertyUrl());
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    setIsOpen(false);
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(getShareText());
    const url = encodeURIComponent(getPropertyUrl());
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    setIsOpen(false);
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Check out this property: ${propertyTitle}`);
    const body = encodeURIComponent(`${getShareText()}\n\n${getPropertyUrl()}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    setIsOpen(false);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: propertyTitle,
          text: getShareText(),
          url: getPropertyUrl(),
        });
        setIsOpen(false);
      } catch (error) {
        // User cancelled or share failed, fallback to dropdown
      }
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <Share2 className="h-4 w-4" />
          {size !== 'icon' && <span className="ml-2">Share</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopyLink}>
          <Copy className="h-4 w-4 mr-2" />
          Copy Link
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleWhatsAppShare}>
          <MessageCircle className="h-4 w-4 mr-2" />
          Share on WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleFacebookShare}>
          <Facebook className="h-4 w-4 mr-2" />
          Share on Facebook
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleTwitterShare}>
          <Twitter className="h-4 w-4 mr-2" />
          Share on Twitter
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEmailShare}>
          <Mail className="h-4 w-4 mr-2" />
          Share via Email
        </DropdownMenuItem>
        {navigator.share && (
          <DropdownMenuItem onClick={handleNativeShare}>
            <ExternalLink className="h-4 w-4 mr-2" />
            More Options
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};