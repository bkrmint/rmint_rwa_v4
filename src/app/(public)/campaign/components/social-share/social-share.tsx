'use client';

import React, { useState } from 'react';
import { 
  Facebook, 
  Twitter, 
  Linkedin, 
  Mail, 
  Share, 
  MessageSquare, 
  Link as LinkIcon, 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
// Toast functionality replaced with simple alerts

// ShareTokenData interface removed - not used anymore

export interface SocialShareProps {
  /** URL to share (used for Copy Link & potentially by platforms) */
  url?: string;
  /** Title of the content to share */
  title?: string;
  /** Text for social sharing */
  text?: string;
  /** Hashtags for platforms that support them (e.g. Twitter) */
  hashtags?: string[];
  /** Size of the share button */
  size?: 'default' | 'sm' | 'lg';
  /** Whether to show text labels next to icons */
  showLabels?: boolean;
}

const platforms = [
  { name: 'Facebook', icon: Facebook },
  { name: 'Twitter', icon: Twitter },
  { name: 'LinkedIn', icon: Linkedin },
  { name: 'WhatsApp', icon: MessageSquare }, 
  { name: 'Email', icon: Mail },
];

export const SocialShare: React.FC<SocialShareProps> = ({
  url,
  title = 'Restaurant Campaign',
  text = 'Check out this restaurant investment opportunity',
  hashtags = ['RestaurantInvesting'],
  size = 'default',
  showLabels = false,
}) => {
  const [isSharing, setIsSharing] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareUrlBase = url || currentUrl;
  const shareTitle = title;
  const shareText = text;
  const hashtagsString = hashtags.join(',');

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrlBase)
      .then(() => {
        alert("Link copied to clipboard!");
      })
      .catch(err => {
        console.error('Failed to copy link: ', err);
        alert("Failed to copy the link to clipboard.");
      });
  };

  const sharePlatform = (platform: string) => {
    setIsSharing(true);
    
    try {
      let shareUrl = '';
      
      switch(platform) {
        case 'Facebook':
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrlBase)}&quote=${encodeURIComponent(shareTitle)}`;
          break;
        case 'Twitter':
          shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrlBase)}&text=${encodeURIComponent(shareText)}&hashtags=${hashtagsString}`;
          break;
        case 'LinkedIn':
          shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrlBase)}&title=${encodeURIComponent(shareTitle)}&summary=${encodeURIComponent(shareText)}`;
          break;
        case 'WhatsApp':
          shareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTitle} ${shareUrlBase}`)}`;
          break;
        case 'Email':
          shareUrl = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText} ${shareUrlBase}`)}`;
          break;
        default:
          console.error(`Unknown platform: ${platform}`);
          return;
      }
      
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error(`Error sharing to ${platform}:`, error);
      alert(`Could not share to ${platform}.`);
    } finally {
      setIsSharing(false);
    }
  };

  const isShareDisabled = isSharing;

  // If showLabels is true, display a row of buttons instead of dropdown
  if (showLabels) {
    return (
      <div className="flex flex-wrap gap-2 justify-center">
        {platforms.map((platform) => (
          <Button
            key={platform.name}
            variant="secondary"
            size={size}
            disabled={isShareDisabled}
            onClick={() => sharePlatform(platform.name)}
            className="flex items-center gap-2"
          >
            <platform.icon className="h-4 w-4" />
            <span>{platform.name}</span>
          </Button>
        ))}
        <Button 
          variant="secondary" 
          size={size} 
          disabled={isShareDisabled}
          onClick={copyToClipboard}
          className="flex items-center gap-2"
        >
          <LinkIcon className="h-4 w-4" />
          <span>Copy Link</span>
        </Button>
      </div>
    );
  }

  // Default dropdown menu
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size={size} disabled={isShareDisabled}>
          {isSharing ? (
             <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
          ) : (
             <Share className="mr-2 h-4 w-4" />
          )}
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Share via</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {platforms.map((platform) => (
          <DropdownMenuItem 
            key={platform.name} 
            onClick={() => sharePlatform(platform.name)} 
            disabled={isShareDisabled} 
          >
            <platform.icon className="mr-2 h-4 w-4" />
            <span>{platform.name}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={copyToClipboard} disabled={isSharing}>
          <LinkIcon className="mr-2 h-4 w-4" />
          <span>Copy Link</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
