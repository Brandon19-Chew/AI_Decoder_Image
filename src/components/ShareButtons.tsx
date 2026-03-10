import { useState } from 'react';
import { Button } from './ui/button';
import { Twitter, Facebook, Link2, Check } from 'lucide-react';

interface ShareButtonsProps {
  interpretation: string;
  imageUrl: string;
}

export default function ShareButtons({ interpretation }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  // Create share text with interpretation snippet
  const shareText = `I just decoded my dream with Dream Decoder! 🌙✨\n\n"${interpretation.slice(0, 150)}${interpretation.length > 150 ? '...' : ''}"\n\nDiscover what your dreams mean:`;
  const shareUrl = window.location.origin;

  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank', 'width=550,height=420');
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(facebookUrl, '_blank', 'width=550,height=420');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-lg font-semibold mb-4 text-foreground">
        Share Your Dream
      </h2>
      <div className="glass-card p-6">
        <p className="text-muted-foreground text-sm mb-4 text-center">
          Share your dream interpretation with the world
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          {/* Twitter Button */}
          <Button
            onClick={handleTwitterShare}
            className="flex-1 min-w-[140px] bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white font-medium py-5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <Twitter className="mr-2 h-5 w-5" />
            Twitter
          </Button>

          {/* Facebook Button */}
          <Button
            onClick={handleFacebookShare}
            className="flex-1 min-w-[140px] bg-[#1877F2] hover:bg-[#166fe5] text-white font-medium py-5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <Facebook className="mr-2 h-5 w-5" />
            Facebook
          </Button>

          {/* Copy Link Button */}
          <Button
            onClick={handleCopyLink}
            className="flex-1 min-w-[140px] bg-secondary/80 hover:bg-secondary text-foreground font-medium py-5 rounded-xl border border-border/50 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="mr-2 h-5 w-5 text-green-400" />
                Copied!
              </>
            ) : (
              <>
                <Link2 className="mr-2 h-5 w-5" />
                Copy Link
              </>
            )}
          </Button>
        </div>

        {/* Share Preview Card */}
        <div className="mt-6 p-4 bg-secondary/30 border border-border/50 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-primary animate-pulse" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground mb-1">Share preview:</p>
              <p className="text-sm text-foreground/80 line-clamp-3 italic">
                "{interpretation.slice(0, 120)}..."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
