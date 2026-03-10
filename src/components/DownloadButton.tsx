import { useState } from 'react';
import { Button } from './ui/button';
import { Download, Loader2, Image as ImageIcon, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface DownloadButtonProps {
  dream: string;
  interpretation: string;
  imageUrl: string;
}

export default function DownloadButton({ dream, interpretation, imageUrl }: DownloadButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const generateCard = async (format: 'image' | 'pdf') => {
    setIsGenerating(true);
    setShowOptions(false);

    try {
      // Create temporary container for the card
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.width = '1200px';
      document.body.appendChild(container);

      // Load the dream image first
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imageUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Create the card HTML
      container.innerHTML = `
        <div style="
          width: 1200px;
          background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%);
          padding: 60px;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          color: #f5f5f7;
          box-sizing: border-box;
        ">
          <!-- Header -->
          <div style="
            background: linear-gradient(135deg, rgb(156, 81, 182) 0%, rgb(59, 130, 246) 100%);
            padding: 40px;
            border-radius: 24px;
            margin-bottom: 40px;
            text-align: center;
          ">
            <div style="
              font-size: 56px;
              font-weight: 700;
              color: white;
              margin-bottom: 12px;
              letter-spacing: -0.02em;
            ">✨ Dream Decoder</div>
            <div style="
              font-size: 20px;
              color: rgba(255, 255, 255, 0.9);
              font-weight: 500;
            ">AI-Powered Dream Interpretation</div>
          </div>

          <!-- Dream Section -->
          <div style="
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            padding: 32px;
            margin-bottom: 32px;
          ">
            <div style="
              font-size: 24px;
              font-weight: 600;
              color: rgb(156, 81, 182);
              margin-bottom: 16px;
            ">Your Dream</div>
            <div style="
              font-size: 18px;
              line-height: 1.8;
              color: rgba(245, 245, 247, 0.9);
            ">${dream.replace(/\n/g, '<br>')}</div>
          </div>

          <!-- Interpretation Section -->
          <div style="
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            padding: 32px;
            margin-bottom: 32px;
          ">
            <div style="
              font-size: 24px;
              font-weight: 600;
              color: rgb(59, 130, 246);
              margin-bottom: 16px;
            ">Interpretation</div>
            <div style="
              font-size: 17px;
              line-height: 1.8;
              color: rgba(245, 245, 247, 0.85);
            ">${interpretation.replace(/\n/g, '<br>')}</div>
          </div>

          <!-- Visualization -->
          <div style="
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            padding: 32px;
            margin-bottom: 32px;
          ">
            <div style="
              font-size: 24px;
              font-weight: 600;
              color: rgb(156, 81, 182);
              margin-bottom: 20px;
            ">Dream Visualization</div>
            <div style="
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
            ">
              <img src="${imageUrl}" style="
                width: 100%;
                height: auto;
                display: block;
              " crossorigin="anonymous" />
            </div>
          </div>

          <!-- Footer -->
          <div style="
            text-align: center;
            font-size: 16px;
            color: rgba(245, 245, 247, 0.6);
            padding-top: 24px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
          ">
            Powered by OnSpace AI • Dream Decoder
          </div>
        </div>
      `;

      // Generate canvas
      const canvas = await html2canvas(container, {
        scale: 2,
        backgroundColor: null,
        logging: false,
        useCORS: true,
        allowTaint: true,
      });

      // Clean up
      document.body.removeChild(container);

      if (format === 'image') {
        // Download as PNG
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `dream-decoder-${Date.now()}.png`;
            link.href = url;
            link.click();
            URL.revokeObjectURL(url);
          }
        }, 'image/png', 1.0);
      } else {
        // Download as PDF
        const imgData = canvas.toDataURL('image/png', 1.0);
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'px',
          format: [canvas.width / 2, canvas.height / 2],
        });
        
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
        pdf.save(`dream-decoder-${Date.now()}.pdf`);
      }
    } catch (err) {
      console.error('Failed to generate download:', err);
      alert('Failed to generate download. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-lg font-semibold mb-4 text-foreground">
        Download Your Dream
      </h2>
      <div className="glass-card p-6">
        <p className="text-muted-foreground text-sm mb-4 text-center">
          Save your dream interpretation as a beautifully formatted card
        </p>
        
        {!showOptions ? (
          <Button
            onClick={() => setShowOptions(true)}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-primary to-[hsl(220,90%,60%)] hover:opacity-90 text-white font-semibold py-6 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2 h-5 w-5" />
                Download Dream Card
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-3 animate-slide-up">
            <Button
              onClick={() => generateCard('image')}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-primary to-[hsl(220,90%,60%)] hover:opacity-90 text-white font-medium py-5 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <ImageIcon className="mr-2 h-5 w-5" />
              Download as Image (PNG)
            </Button>
            
            <Button
              onClick={() => generateCard('pdf')}
              disabled={isGenerating}
              className="w-full bg-secondary/80 hover:bg-secondary text-foreground font-medium py-5 rounded-xl border border-border/50 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <FileText className="mr-2 h-5 w-5" />
              Download as PDF
            </Button>
            
            <Button
              onClick={() => setShowOptions(false)}
              variant="ghost"
              className="w-full text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
          </div>
        )}

        <div className="mt-4 p-3 bg-secondary/30 border border-border/50 rounded-lg">
          <p className="text-xs text-muted-foreground text-center">
            💡 High-quality format includes your dream, interpretation, visualization, and branding
          </p>
        </div>
      </div>
    </div>
  );
}
