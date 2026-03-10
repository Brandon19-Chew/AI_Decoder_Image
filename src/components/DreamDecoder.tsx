import { useState } from 'react';
import { decodeDream } from '@/lib/api';
import TypewriterText from './TypewriterText';
import ShareButtons from './ShareButtons';
import DownloadButton from './DownloadButton';
import { Button } from './ui/button';
import { Loader2, Sparkles } from 'lucide-react';

export default function DreamDecoder() {
  const [dream, setDream] = useState('');
  const [interpretation, setInterpretation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const [error, setError] = useState('');

  const handleDecode = async () => {
    if (!dream.trim()) {
      setError('Please describe your dream');
      return;
    }

    setIsLoading(true);
    setError('');
    setInterpretation('');
    setImageUrl('');
    setShowImage(false);

    try {
      const result = await decodeDream(dream);
      setInterpretation(result.interpretation);
      setImageUrl(result.imageUrl);
    } catch (err: any) {
      console.error('Decode error:', err);
      setError(err.message || 'Failed to interpret your dream');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTypewriterComplete = () => {
    setShowImage(true);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="text-center mb-12 sm:mb-16 animate-fade-in">
        <div className="inline-flex items-center gap-2 mb-4">
          <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold gradient-text">
            Dream Decoder
          </h1>
          <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
        </div>
        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto text-balance">
          Share your dreams and discover their deeper meaning through AI-powered interpretation
        </p>
      </div>

      {/* Main Card */}
      <div className="glass-card p-6 sm:p-8 lg:p-10 relative overflow-hidden animate-slide-up">
        {/* Loading gradient overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 animate-pulse pointer-events-none" />
        )}

        {/* Input Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3 text-foreground">
            Describe your dream
          </label>
          <textarea
            value={dream}
            onChange={(e) => setDream(e.target.value)}
            placeholder="I was walking through a forest when suddenly..."
            className="w-full bg-secondary/50 border border-border rounded-xl p-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all min-h-[140px] resize-none"
            disabled={isLoading}
          />
        </div>

        {/* Decode Button */}
        <Button
          onClick={handleDecode}
          disabled={isLoading || !dream.trim()}
          className="w-full bg-gradient-to-r from-primary to-[hsl(220,90%,60%)] hover:opacity-90 text-white font-semibold py-6 text-base rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Interpreting your dream...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              Decode Dream
            </>
          )}
        </Button>

        {/* Error Display */}
        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl animate-fade-in">
            <p className="text-red-400 text-sm">
              {error}
            </p>
          </div>
        )}

        {/* Output Section */}
        {interpretation && (
          <div className="mt-10 space-y-8 animate-fade-in">
            {/* Text Interpretation */}
            <div>
              <h2 className="text-lg font-semibold mb-4 text-foreground">
                Interpretation
              </h2>
              <div className="bg-secondary/30 border border-border/50 rounded-xl p-6">
                <TypewriterText
                  text={interpretation}
                  speed={20}
                  onComplete={handleTypewriterComplete}
                />
              </div>
            </div>

            {/* Dream Visualization */}
            {showImage && imageUrl && (
              <div className="animate-slide-up">
                <h2 className="text-lg font-semibold mb-4 text-foreground">
                  Dream Visualization
                </h2>
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary to-[hsl(220,90%,60%)] opacity-20 blur-xl group-hover:opacity-30 transition-opacity rounded-2xl" />
                  <img
                    src={imageUrl}
                    alt="Dream visualization"
                    className="relative w-full rounded-2xl border border-border/50 shadow-2xl"
                  />
                </div>
              </div>
            )}

            {/* Download Button */}
            {showImage && (
              <DownloadButton
                dream={dream}
                interpretation={interpretation}
                imageUrl={imageUrl}
              />
            )}

            {/* Share Buttons */}
            {showImage && (
              <ShareButtons
                interpretation={interpretation}
                imageUrl={imageUrl}
              />
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center mt-8 text-muted-foreground text-sm">
        Powered by OnSpace AI
      </div>
    </div>
  );
}
