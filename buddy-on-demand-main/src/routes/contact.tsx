import { createFileRoute } from '@tanstack/react-router';
import { Mail, MapPin, Phone, Sparkles } from 'lucide-react';

export const Route = createFileRoute('/contact')({
  component: ContactPage,
});

function ContactPage() {
  const contacts = [
    {
      icon: Phone,
      title: 'Student Codinator',
      phoneNumbers: [
        { name: 'MATHANRAM A', number: '6382419254' },
        { name: 'ABUBAKER SIDDIQ J', number: '9345381549' },
      ],
      description: 'Available during event hours.',
    },
    {
      icon: Mail,
      title: 'Email',
      value: 'mirror2k27@gmail.com',
      href: 'mailto:mirror2k27@gmail.com',
      description: 'For registration assistance and queries.',
    },
    { icon: MapPin, title: 'Venue', value: 'Erode Arts and Science College, Erode', description: 'Main auditorium and event blocks.' },
  ];

  const staffCoordinators = [
    { name: 'Dr. R. Nandhakumar', number: '7708999693' },
    { name: 'Dr. B. Arivazhagan', number: '9944485753' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="route-heading mb-10 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Contact</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Let’s make your moment unforgettable.</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {contacts.map((contact) => {
          const Icon = contact.icon;
          return (
            <div key={contact.title} className="contact-card rounded-3xl border border-border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/30">
                <Icon className="contact-icon h-5 w-5" />
              </div>
              <p className="text-sm text-muted-foreground">{contact.title}</p>
              {'phoneNumbers' in contact ? (
                <div className="mt-2 space-y-1 text-lg font-semibold text-white">
                  {contact.phoneNumbers.map(({ name, number }) => (
                    <a
                      key={number}
                      href={`tel:${number}`}
                      className="block transition-colors hover:text-primary"
                    >
                      <span
                        className="text-violet-400"
                        style={{ WebkitTextFillColor: 'currentColor' }}
                      >
                        {name}
                      </span>{' '}
                      — {number}
                    </a>
                  ))}
                </div>
              ) : (
                <h2 className="mt-2 text-xl font-semibold text-white">
                  {'href' in contact ? (
                    <a href={contact.href} className="transition-colors hover:text-primary">
                      {contact.value}
                    </a>
                  ) : (
                    contact.value
                  )}
                </h2>
              )}
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{contact.description}</p>
            </div>
          );
        })}
      </div>

      <section
        className="contact-card mt-10 rounded-3xl border border-border bg-card p-6 sm:p-7"
        aria-labelledby="staff-coordinators-heading"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/30">
            <Phone className="contact-icon h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">Staff Coordinators</p>
            <h2 id="staff-coordinators-heading" className="mt-1 text-xl font-semibold text-white">
              Faculty Contacts
            </h2>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {staffCoordinators.map(({ name, number }) => (
            <a
              key={number}
              href={`tel:${number}`}
              className="flex items-center justify-between rounded-2xl border border-primary/20 bg-background/40 px-5 py-4 transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <span className="font-semibold text-white">{name}</span>
              <span className="ml-4 text-sm font-bold text-violet-400 sm:text-base">
                {number.replace(/(\d{5})(\d{5})/, '$1 $2')}
              </span>
            </a>
          ))}
        </div>
      </section>

      <div className="contact-support-panel mt-10 rounded-3xl border border-primary/30 bg-primary/5 p-7 text-center">
        <div className="mb-3 flex justify-center text-primary">
          <Sparkles className="contact-spark h-6 w-6" />
        </div>
        <p className="text-sm uppercase tracking-[0.25em] text-primary">Need support?</p>
        <h2 className="mt-3 text-3xl font-extrabold text-white">Reach the MIRROR 2K27 team</h2>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Whether you have event-related questions, registration support, or need guidance for participation, our coordinators are ready to help.
        </p>
      </div>
    </div>
  );
}
