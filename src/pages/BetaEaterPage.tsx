import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Camera, Star, Users, Utensils, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { betaApplicationSchema, flatten } from '@/lib/validation';
import { useAuth } from '@/hooks/useAuth';

const perks = [
  { icon: Utensils, title: '3 Free Meals/Month', desc: 'Try new items before anyone else — on us.' },
  { icon: Camera, title: 'Be Featured', desc: 'Your photos on our socials & in-app.' },
  { icon: Star, title: 'Shape the Menu', desc: 'Vote on upcoming items, your feedback drives decisions.' },
  { icon: Users, title: 'Exclusive Community', desc: 'Private WhatsApp group with the founding team.' },
];

export default function BetaEaterPage() {
  const { user } = useAuth();
  const [full_name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [motivation, setMotivation] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const parsed = betaApplicationSchema.safeParse({ full_name, email, phone, city, motivation });
    if (!parsed.success) { toast.error(flatten(parsed.error)); return; }
    setBusy(true);
    const { error } = await supabase.from('beta_applications').insert({
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      city: parsed.data.city || null,
      motivation: parsed.data.motivation,
      user_id: user?.id ?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Application submitted! We'll be in touch within 3-5 days.");
    setName(''); setEmail(''); setPhone(''); setCity(''); setMotivation('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-12 max-w-3xl">
        <div className="text-center mb-10">
          <Badge className="mb-4 bg-persona-genz/10 text-persona-genz border-persona-genz/20">Applications Open</Badge>
          <h1 className="font-display text-4xl font-bold mb-3">Become a Beta Eater 🍽️</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">Join our inner circle of food lovers who taste-test new items, share honest feedback, and help shape the Gym Cafe menu.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          {perks.map((p) => (
            <Card key={p.title} className="shadow-soft">
              <CardContent className="p-5 flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <p.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-sm">{p.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-elevated">
          <CardContent className="p-6">
            <h2 className="font-display text-xl font-bold mb-6">Apply Now</h2>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1 block">Full Name *</label><Input placeholder="Your name" value={full_name} onChange={e => setName(e.target.value)} maxLength={100} /></div>
                <div><label className="text-sm font-medium mb-1 block">Phone Number</label><Input placeholder="+91 ..." value={phone} onChange={e => setPhone(e.target.value)} maxLength={20} /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1 block">Email *</label><Input placeholder="you@email.com" type="email" value={email} onChange={e => setEmail(e.target.value)} maxLength={255} /></div>
                <div><label className="text-sm font-medium mb-1 block">City</label><Input placeholder="e.g., New Delhi" value={city} onChange={e => setCity(e.target.value)} maxLength={100} /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Why should we pick you? *</label>
                <Textarea placeholder="Tell us about your love for food, breakfast habits, and why you'd make a great Beta Eater..." rows={5} value={motivation} onChange={e => setMotivation(e.target.value)} maxLength={2000} />
              </div>
              <Button variant="hero" className="w-full" onClick={submit} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit Application'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
