import { createFileRoute } from '@tanstack/react-router';
import { Mail, MapPin, Phone, Sparkles } from 'lucide-react';

export const Route = createFileRoute('/contact')({
  component: ContactPage,
});

function ContactPage() {
  const contacts = [
    { icon: Phone, title: 'Call us', value: '+91 98765 43210', description: 'Available during event hours.' },
    { icon: Mail, title: 'Email', value: 'hello@mirror2k26.in', description: 'For registration assistance and queries.' },
    { icon: MapPin, title: 'Venue', value: 'MIRROR Campus, Coimbatore', description: 'Main auditorium and event blocks.' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Contact</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Let’s make your moment unforgettable.</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {contacts.map(({ icon: Icon, title, value, description }) => (
          <div key={title} className="rounded-3xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/30">
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <h2 className="mt-2 text-xl font-semibold text-white">{value}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-primary/30 bg-primary/5 p-7 text-center">
        <div className="mb-3 flex justify-center text-primary">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="text-sm uppercase tracking-[0.25em] text-primary">Need support?</p>
        <h2 className="mt-3 text-3xl font-extrabold text-white">Reach the MIRROR 2K26 team</h2>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Whether you have event-related questions, registration support, or need guidance for participation, our coordinators are ready to help.
        </p>
      </div>
    </div>
  );
}
