import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { base64ToFile, uploadGeneratedImage, generateFilename } from '@/lib/imageUtils';

interface AIImageGeneratorProps {
  onImageGenerated: (imageUrl: string) => void;
  imageType: 'banner' | 'product' | 'category' | 'scheme';
  bucket: string;
  disabled?: boolean;
}

const promptSuggestions: Record<string, string[]> = {
  banner: [
    'Luxury jewelry collection banner with gold ornaments',
    'Traditional Indian gold jewelry showcase display',
    'Premium diamond jewelry elegant banner',
    'Bridal jewelry collection promotional banner'
  ],
  product: [
    'Professional jewelry product photography white background',
    'Elegant gold necklace studio lighting product shot',
    'Traditional jewelry piece professional photo',
    'Premium jewelry product catalog image'
  ],
  category: [
    'Jewelry category collection elegant display',
    'Premium gold jewelry category showcase',
    'Traditional jewelry collection banner',
    'Luxury jewelry category promotional image'
  ],
  scheme: [
    'Gold savings scheme promotional banner with coins',
    'Wedding jewelry special offer elegant display',
    'Jewelry scheme advertisement attractive banner',
    'Gold investment plan promotional image'
  ]
};

export const AIImageGenerator: React.FC<AIImageGeneratorProps> = ({
  onImageGenerated,
  imageType,
  bucket,
  disabled = false
}) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a prompt for image generation',
        variant: 'destructive'
      });
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt }
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      if (!data.imageUrl) {
        throw new Error('No image URL returned');
      }

      setGeneratedImageUrl(data.imageUrl);
      
      toast({
        title: 'Success',
        description: 'Image generated successfully! Click "Use This Image" to apply it.',
      });
    } catch (error: any) {
      console.error('Image generation error:', error);
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate image. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseImage = async () => {
    if (!generatedImageUrl) return;

    try {
      // Download the image from the data URL
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();
      const file = new File([blob], generateFilename(imageType), { type: 'image/png' });

      // Upload to Supabase storage
      const publicUrl = await uploadGeneratedImage(file, bucket);
      
      onImageGenerated(publicUrl);
      
      toast({
        title: 'Success',
        description: 'Image uploaded successfully!',
      });

      // Reset state
      setGeneratedImageUrl(null);
      setPrompt('');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to upload image',
        variant: 'destructive'
      });
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion);
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">AI Image Generator</h3>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ai-prompt">Describe the image you want to generate</Label>
        <div className="flex gap-2">
          <Input
            id="ai-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="E.g., Luxury gold necklace on white background..."
            disabled={disabled || isGenerating}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isGenerating) {
                handleGenerate();
              }
            }}
          />
          <Button 
            onClick={handleGenerate} 
            disabled={disabled || isGenerating || !prompt.trim()}
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Prompt Suggestions */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Quick Suggestions:</Label>
        <div className="flex flex-wrap gap-2">
          {promptSuggestions[imageType]?.map((suggestion, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              onClick={() => handleSuggestionClick(suggestion)}
              disabled={disabled || isGenerating}
              className="text-xs"
            >
              {suggestion.substring(0, 40)}...
            </Button>
          ))}
        </div>
      </div>

      {/* Generated Image Preview */}
      {generatedImageUrl && (
        <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
          <Label>Generated Image Preview:</Label>
          <div className="relative rounded-lg overflow-hidden border bg-white">
            <img 
              src={generatedImageUrl} 
              alt="AI Generated" 
              className="w-full h-auto max-h-96 object-contain"
            />
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handleUseImage}
              className="flex-1"
            >
              Use This Image
            </Button>
            <Button 
              onClick={() => setGeneratedImageUrl(null)}
              variant="outline"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Generate Another
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
