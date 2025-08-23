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

interface ShareAgentProfileButtonProps {
  agentId: string;
  agentName: string;
  totalListings?: number;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const ShareAgentProfileButton = ({
  agentId,
  agentName,
  totalListings,
  className = '',
  variant = 'outline',
  size = 'default'
}: ShareAgentProfileButtonProps) => {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const getProfileUrl = () => {
    return `${window.location.origin}/agent/${agentId}`;
  };

  const getShareText = () => {
    const listings = totalListings ? `${totalListings} active listings` : 'property listings';
    return `Check out ${agentName}'s ${listings} on eHomes! 🏠 Professional real estate agent with verified properties.`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getProfileUrl());
      toast({
        title: "Link copied!",
        description: "Agent profile link has been copied to your clipboard."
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
    const text = encodeURIComponent(`${getShareText()} ${getProfileUrl()}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
    setIsOpen(false);
  };

  const handleFacebookShare = () => {
    const url = encodeURIComponent(getProfileUrl());
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    setIsOpen(false);
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(getShareText());
    const url = encodeURIComponent(getProfileUrl());
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    setIsOpen(false);
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Check out ${agentName}'s property listings`);
    const body = encodeURIComponent(`${getShareText()}\n\n${getProfileUrl()}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    setIsOpen(false);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${agentName} - Real Estate Agent`,
          text: getShareText(),
          url: getProfileUrl(),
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
          {size !== 'icon' && <span className="ml-2">Share Profile</span>}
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