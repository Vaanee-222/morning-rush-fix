import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, Send, ThumbsUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { feedbackSchema, flatten } from '@/lib/validation';
import { useAuth } from '@/hooks/useAuth';

export default function FeedbackPage() {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState<string | undefined>();
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const parsed = feedbackSchema.safeParse({ rating: rating || undefined, category, message });
    if (!parsed.success) { toast.error(flatten(parsed.error)); return; }
    setBusy(true);
    const { error } = await supabase.from('feedback').insert({
      rating: parsed.data.rating ?? null,
      category: parsed.data.category ?? null,
      message: parsed.data.message,
      user_id: user?.id ?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 max-w-lg text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/10 flex items-center justify-center">
            <ThumbsUp className="h-8 w-8 text-secondary" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-3">Thank You! 🎉</h1>
          <p className="text-muted-foreground mb-6">Your feedback helps us make Gym Cafe better for everyone.</p>
          <Button variant="hero" onClick={() => { setSubmitted(false); setRating(0); setCategory(undefined); setMessage(''); }}>Submit Another</Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-12 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">We Value Your Feedback 💬</h1>
          <p className="text-muted-foreground">Help us improve the Gym Cafe experience.</p>
        </div>

        <Card className="shadow-elevated">
          <CardContent className="p-6 space-y-6">
            <div>
              <label className="font-medium block mb-2">How would you rate your overall experience?</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" aria-label={`${n} stars`} onClick={() => setRating(n)}>
                    <Star className={`h-8 w-8 transition-colors ${n <= rating ? 'fill-golden text-golden' : 'text-muted'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-medium block mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {['Food Quality', 'Taste', 'Speed', 'Packaging', 'Variety', 'Value', 'Staff'].map(t => (
                  <Badge key={t} variant={category === t ? 'default' : 'outline'} className="cursor-pointer hover:bg-primary/10" onClick={() => setCategory(t)}>{t}</Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="font-medium block mb-2">Tell us more</label>
              <Textarea placeholder="Share your detailed feedback..." rows={4} value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} />
            </div>

            <Button variant="hero" className="w-full" onClick={submit} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4 mr-2" /> Submit Feedback</>}
            </Button>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
