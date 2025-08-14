
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { generateVideo, type GenerateVideoInput } from '@/ai/flows/generate-video';
import { Loader2, Sparkles, Video } from 'lucide-react';
import React from 'react';
import { useToast } from '@/hooks/use-toast';

export default function VideoStudio() {
  const [prompt, setPrompt] = React.useState('');
  const [duration, setDuration] = React.useState(5);
  const [aspectRatio, setAspectRatio] = React.useState('16:9');
  const [isLoading, setIsLoading] = React.useState(false);
  const [videoUrl, setVideoUrl] = React.useState('');
  const { toast } = useToast();

  const handleGenerateVideo = async () => {
    setIsLoading(true);
    setVideoUrl('');
    try {
      const input: GenerateVideoInput = {
        prompt,
        durationSeconds: duration,
        aspectRatio,
      };
      const result = await generateVideo(input);
      if (result.videoUrl) {
        setVideoUrl(result.videoUrl);
         toast({
          title: "Video Generated!",
          description: "Your video has been successfully generated.",
        });
      } else {
        throw new Error('Video generation failed to produce a URL.');
      }
    } catch (error) {
      console.error('Error generating video:', error);
      toast({
        title: 'Video Generation Error',
        description: 'Could not generate the video. The model may be unavailable or the prompt may have been blocked.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-primary/10 rounded-lg">
                <Video className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Video Generation Studio</CardTitle>
          </div>
          <CardDescription>
            Create stunning videos from text prompts using AI. Describe what you want to see, and let the model bring it to life.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A majestic dragon soaring over a mystical forest at dawn."
              rows={3}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (seconds)</Label>
              <Input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                min="5"
                max="8"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="aspect-ratio">Aspect Ratio</Label>
              <Select value={aspectRatio} onValueChange={setAspectRatio}>
                <SelectTrigger id="aspect-ratio">
                  <SelectValue placeholder="Select aspect ratio" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                  <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-4">
          <Button onClick={handleGenerateVideo} disabled={isLoading || !prompt}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Generating...' : 'Generate Video'}
          </Button>

          {isLoading && (
            <div className="text-center text-muted-foreground text-sm">
                <p>Video generation can take up to a minute. Please be patient.</p>
            </div>
          )}

          {videoUrl && (
            <div className="mt-4 border-t pt-4">
                <h3 className="text-lg font-semibold mb-2 text-center">Generated Video</h3>
                 <video controls src={videoUrl} className="w-full rounded-lg" autoPlay loop>
                    Your browser does not support the video tag.
                </video>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

    