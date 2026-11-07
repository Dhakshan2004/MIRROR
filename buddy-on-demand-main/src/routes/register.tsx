import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, CheckCircle2, Download, ShieldCheck, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EVENTS, MAX_EVENTS_PER_PARTICIPANT, REGISTRATION_FEE_INR } from '@/lib/events';
import { saveRegistration, type RegistrationEventEntry, type RegistrationRecord } from '@/lib/registration-store';

const eventMap = Object.fromEntries(EVENTS.map((event) => [event.id, event])) as Record<string, (typeof EVENTS)[number]>;

interface RegistrationForm {
  full_name: string;
  college_name: string;
  department: string;
  year_of_study: string;
  mobile: string;
  email: string;
  utr: string;
  confirm: boolean;
}

const initialForm: RegistrationForm = {
  full_name: '',
  college_name: '',
  department: '',
  year_of_study: '',
  mobile: '',
  email: '',
  utr: '',
  confirm: false,
};

interface TeamState {
  teamName: string;
  member2Name: string;
  member2Phone: string;
  members: string[];
}

export const Route = createFileRoute('/register')({
  component: RegisterPage,
});

function RegisterPage() {
  const [form, setForm] = useState<RegistrationForm>(initialForm);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [teamDetails, setTeamDetails] = useState<Record<string, TeamState>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewMode, setReviewMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<RegistrationRecord | null>(null);

  const selectedSummaries = useMemo(
    () => selectedEvents.map((eventId) => eventMap[eventId]).filter((event): event is (typeof EVENTS)[number] => Boolean(event)),
    [selectedEvents],
  );

  const toggleEvent = (eventId: string) => {
    setSelectedEvents((prev) => {
      const isSelected = prev.includes(eventId);
      if (isSelected) {
        setTeamDetails((current) => {
          const next = { ...current };
          delete next[eventId];
          return next;
        });
        return prev.filter((id) => id !== eventId);
      }

      if (prev.length >= MAX_EVENTS_PER_PARTICIPANT) {
        setErrors((current) => ({ ...current, selectedEvents: 'You can select a maximum of 2 events.' }));
        return prev;
      }

      setErrors((current) => ({ ...current, selectedEvents: '', eventList: '' }));
      const existing = teamDetails[eventId] ?? createTeamState();
      setTeamDetails((current) => ({ ...current, [eventId]: existing }));
      return [...prev, eventId];
    });
  };

  const updateLeadField = (field: keyof typeof initialForm, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const updateTeamField = (eventId: string, field: keyof TeamState, value: string | string[]) => {
    setTeamDetails((current) => ({
      ...current,
      [eventId]: {
        ...(current[eventId] ?? createTeamState()),
        [field]: value,
      },
    }));
    setErrors((current) => ({ ...current, [eventId]: '', [`team-${eventId}`]: '' }));
  };

  const addMemberToGroup = (eventId: string) => {
    setTeamDetails((current) => ({
      ...current,
      [eventId]: {
        ...(current[eventId] ?? createTeamState()),
        members: [...((current[eventId]?.members) ?? ['']), ''],
      },
    }));
  };

  const removeMemberFromGroup = (eventId: string, index: number) => {
    setTeamDetails((current) => {
      const currentMembers = current[eventId]?.members ?? [''];
      const nextMembers = currentMembers.filter((_, memberIndex) => memberIndex !== index);
      return {
        ...current,
        [eventId]: {
          ...(current[eventId] ?? createTeamState()),
          members: nextMembers.length ? nextMembers : [''],
        },
      };
    });
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};

    if (!form.full_name.trim()) nextErrors['full_name'] = 'Full name is required.';
    if (!form.college_name.trim()) nextErrors['college_name'] = 'College name is required.';
    if (!form.department.trim()) nextErrors['department'] = 'Department is required.';
    if (!form.year_of_study.trim()) nextErrors['year_of_study'] = 'Year of study is required.';
    if (!/^\d{10}$/.test(form.mobile)) nextErrors['mobile'] = 'Mobile number must contain exactly 10 digits.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors['email'] = 'Enter a valid email address.';
    if (selectedEvents.length === 0) nextErrors['selectedEvents'] = 'Select at least one event.';
    if (selectedEvents.length > MAX_EVENTS_PER_PARTICIPANT) nextErrors['selectedEvents'] = 'Maximum 2 events allowed.';
    if (!/^\d{12}$/.test(form.utr)) nextErrors['utr'] = 'UTR must contain exactly 12 digits.';
    if (!form.confirm) nextErrors['confirm'] = 'Please confirm the payment and registration details.';

    selectedEvents.forEach((eventId) => {
      const event = eventMap[eventId];
      if (!event) return;
      const details = teamDetails[eventId] ?? createTeamState();
      if (!details.teamName.trim()) {
        nextErrors[`team-${eventId}`] = `${event.title} team name is required.`;
      }

      if (event.teamMode === 'pair') {
        if (!details.member2Name.trim()) nextErrors[`member2-name-${eventId}`] = 'Member 2 full name is required.';
        if (!/^\d{10}$/.test(details.member2Phone)) nextErrors[`member2-phone-${eventId}`] = 'Member 2 mobile number must contain exactly 10 digits.';
      }

      if (event.teamMode === 'flexible' && event.id === 'group-dance') {
        const validMembers = (details.members ?? ['']).filter((name) => name.trim().length > 0);
        if (validMembers.length === 0) {
          nextErrors[`group-members-${eventId}`] = 'Add at least one group member name.';
        }
      }
    });

    return nextErrors;
  };

  const handleReview = () => {
    const nextErrors = validateForm();
    setErrors(nextErrors);
    setReviewMode(Object.keys(nextErrors).length === 0);
  };

  const handleDownloadTicket = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const backendPayload = {
      leadParticipant: {
        fullName: form.full_name.trim(),
        college: form.college_name.trim(),
        department: form.department.trim(),
        year: form.year_of_study.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
      },
      events: selectedEvents
        .map((eventId) => {
          const event = eventMap[eventId];
          if (!event) return null;
          const details = teamDetails[eventId] ?? createTeamState();
          return {
            category: event.category,
            eventName: event.title,
            teamName: details.teamName.trim(),
            members: [
              { name: form.full_name.trim(), role: 'Lead' },
              ...((details.member2Name?.trim() ? [{ name: details.member2Name.trim(), role: 'Member' }] : []) as Array<{ name: string; role: 'Lead' | 'Member' }>),
              ...((details.members ?? []).filter((name) => name.trim()).map((name) => ({ name: name.trim(), role: 'Member' as const }))),
            ],
          };
        })
        .filter(Boolean),
      payment: {
        utrNumber: form.utr.trim(),
      },
    };

    const verifyToken = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    const fallbackRecord: RegistrationRecord = {
      registration_id: `MIRROR-2K26-${Math.floor(Date.now() / 1000) % 100000}`,
      full_name: form.full_name.trim(),
      college_name: form.college_name.trim(),
      department: form.department.trim(),
      year_of_study: form.year_of_study.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      events: selectedEvents
        .map((eventId) => {
          const event = eventMap[eventId];
          if (!event) return null;
          const details = teamDetails[eventId] ?? createTeamState();
          const eventRecord: RegistrationEventEntry = {
            id: event.id,
            title: event.title,
            category: event.category,
            teamName: details.teamName.trim(),
            member2Name: details.member2Name?.trim(),
            member2Phone: details.member2Phone?.trim(),
            members: details.members?.filter((name) => name.trim()).map((name) => name.trim()),
          };
          return eventRecord;
        })
        .filter((event): event is RegistrationEventEntry => Boolean(event)),
      utr: form.utr.trim(),
      payment_amount: REGISTRATION_FEE_INR,
      status: 'pending',
      verify_token: verifyToken,
      created_at: new Date().toISOString(),
    };

    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendPayload),
      }).catch(() => null);

      const payload = response ? ((await response.json().catch(() => ({}))) as {
        data?: { registrationId?: string; status?: RegistrationRecord['status']; payment?: { amount?: number; status?: string } };
        errors?: Array<{ message?: string }>;
        message?: string;
      }) : {};

      const registrationId = payload?.data?.registrationId ?? fallbackRecord.registration_id;
      const record: RegistrationRecord = {
        ...fallbackRecord,
        registration_id: registrationId,
        payment_amount: payload?.data?.payment?.amount ?? REGISTRATION_FEE_INR,
        status: payload?.data?.status ?? 'pending',
      };

      if (!response || !response.ok) {
        saveRegistration(record);
        setSubmittedRecord(record);
        setReviewMode(false);
        setForm(initialForm);
        setSelectedEvents([]);
        setTeamDetails({});
        setErrors({});
        return;
      }

      saveRegistration(record);
      setSubmittedRecord(record);
      setReviewMode(false);
      setForm(initialForm);
      setSelectedEvents([]);
      setTeamDetails({});
      setErrors({});
    } catch (submitError) {
      saveRegistration(fallbackRecord);
      setSubmittedRecord(fallbackRecord);
      setReviewMode(false);
      setForm(initialForm);
      setSelectedEvents([]);
      setTeamDetails({});
      setErrors({});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      {submittedRecord ? (
        <div className="mx-auto max-w-4xl">
          <div className="no-print rounded-3xl border border-primary/30 bg-card p-8 text-center shadow-[0_0_40px_rgba(255,107,0,0.15)]">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/30">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Registration successful</p>
            <h1 className="text-3xl font-extrabold text-white">Your registration is confirmed.</h1>
            <p className="mt-4 text-muted-foreground">
              Your unique registration ID is <span className="font-semibold text-primary">{submittedRecord.registration_id}</span>.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Please keep it safe for participant lookup and ticket access.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" onClick={handleDownloadTicket} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
                <Download className="h-4 w-4" />
                Download ticket
              </button>
              <Link to="/admin" className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
                Go to admin
              </Link>
              <Link to="/events" className="inline-flex items-center justify-center rounded-full border border-border px-5 py-3 font-semibold text-foreground hover:border-primary/60">
                Explore events
              </Link>
            </div>
          </div>

          <div className="print-area mt-8 overflow-hidden rounded-[2rem] border border-primary/30 bg-[#0d0b0a] shadow-[0_0_45px_rgba(255,130,62,0.14)]">
            <div className="flex items-center justify-between border-b border-primary/20 bg-[linear-gradient(135deg,#1b120d_0%,#0d0b0a_50%,#17120f_100%)] px-6 py-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-orange-300">MIRROR 2K26</p>
                <p className="mt-2 text-sm text-muted-foreground">Official participant ticket</p>
              </div>
              <div className="rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-right">
                <p className="text-[10px] uppercase tracking-[0.26em] text-primary">ID</p>
                <p className="mt-1 text-sm font-bold text-white">{submittedRecord.registration_id}</p>
              </div>
            </div>

            <div className="grid gap-8 p-6 md:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-orange-300/80">Participant</p>
                  <h2 className="mt-2 text-3xl font-black text-white">{submittedRecord.full_name}</h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoTile label="College" value={submittedRecord.college_name} />
                  <InfoTile label="Department" value={submittedRecord.department} />
                  <InfoTile label="Year" value={submittedRecord.year_of_study} />
                  <InfoTile label="Status" value={submittedRecord.status.toUpperCase()} accent />
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-orange-300/80">Events</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {submittedRecord.events.length ? (
                      submittedRecord.events.map((event) => (
                        <span key={`${event.id}-${event.title}`} className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-medium text-orange-100">
                          {event.title}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No events selected</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-primary/20 bg-[radial-gradient(circle_at_top,#2b190f_0%,#0d0b0a_52%,#0a0909_100%)] p-5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-orange-300/80">Members</p>
                <div className="mt-4 space-y-3">
                  {submittedRecord.events.flatMap((event) => {
                    const members = [
                      ...(event.teamName ? [`Team: ${event.teamName}`] : []),
                      ...(event.members?.filter((name) => name && name.trim()) ?? []),
                    ];

                    return members.map((member, memberIndex) => (
                      <div key={`${event.id}-member-${memberIndex}`} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-muted-foreground">
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-orange-300/80">{event.title}</span>
                        <span className="mt-1 block text-base font-medium text-white">{member}</span>
                      </div>
                    ));
                  })}
                </div>

                <div className="mt-6 border-t border-primary/20 pt-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-orange-300/80">Contact</p>
                  <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <p>{submittedRecord.mobile}</p>
                    <p>{submittedRecord.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Registration</p>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Secure your place at MIRROR 2K26</h1>
          </div>

          <SectionHeader title="Section A – Lead Participant Details" index="A" />
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Full Name" error={errors['full_name']}>
              <input value={form.full_name} onChange={(event) => updateLeadField('full_name', event.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="Enter full name" />
            </Field>
            <Field label="College Name" error={errors['college_name']}>
              <input value={form.college_name} onChange={(event) => updateLeadField('college_name', event.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="College or institution" />
            </Field>
            <Field label="Department" error={errors['department']}>
              <input value={form.department} onChange={(event) => updateLeadField('department', event.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="Department" />
            </Field>
            <Field label="Year of Study" error={errors['year_of_study']}>
              <input value={form.year_of_study} onChange={(event) => updateLeadField('year_of_study', event.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="1st Year / 2nd Year" />
            </Field>
            <Field label="Mobile Number" error={errors['mobile']}>
              <input value={form.mobile} onChange={(event) => updateLeadField('mobile', event.target.value.replace(/\D/g, '').slice(0, 10))} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="10-digit mobile number" />
            </Field>
            <Field label="Email Address" error={errors['email']}>
              <input type="email" value={form.email} onChange={(event) => updateLeadField('email', event.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="you@example.com" />
            </Field>
          </div>

          <SectionHeader title="Section B – Event Selection" index="B" />
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Selected Events: <span className="font-semibold text-primary">{selectedEvents.length}/2</span></p>
              {errors['selectedEvents'] ? <span className="text-sm text-red-400">{errors['selectedEvents']}</span> : null}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-lg font-semibold text-white">Technical Events</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  {EVENTS.filter((event) => event.category === 'technical').map((event) => {
                    const isSelected = selectedEvents.includes(event.id);
                    const disabled = !isSelected && selectedEvents.length >= MAX_EVENTS_PER_PARTICIPANT;
                    return (
                      <button
                        type="button"
                        key={event.id}
                        onClick={() => toggleEvent(event.id)}
                        disabled={disabled}
                        className={`rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-primary bg-primary/10 text-white shadow-[0_0_20px_rgba(255,107,0,0.12)]'
                            : disabled
                              ? 'border-border bg-background/60 text-muted-foreground opacity-50'
                              : 'border-border bg-background/60 text-foreground hover:border-primary/60'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-semibold">{event.title}</span>
                          {isSelected ? <CheckCircle2 className="h-4 w-4 text-primary" /> : null}
                        </div>
                        <p className="text-xs text-muted-foreground">{event.teamSizeLabel}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-lg font-semibold text-white">Non-Technical Events</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  {EVENTS.filter((event) => event.category === 'non-technical').map((event) => {
                    const isSelected = selectedEvents.includes(event.id);
                    const disabled = !isSelected && selectedEvents.length >= MAX_EVENTS_PER_PARTICIPANT;
                    return (
                      <button
                        type="button"
                        key={event.id}
                        onClick={() => toggleEvent(event.id)}
                        disabled={disabled}
                        className={`rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-primary bg-primary/10 text-white shadow-[0_0_20px_rgba(255,107,0,0.12)]'
                            : disabled
                              ? 'border-border bg-background/60 text-muted-foreground opacity-50'
                              : 'border-border bg-background/60 text-foreground hover:border-primary/60'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-semibold">{event.title}</span>
                          {isSelected ? <CheckCircle2 className="h-4 w-4 text-primary" /> : null}
                        </div>
                        <p className="text-xs text-muted-foreground">{event.teamSizeLabel}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <SectionHeader title="Section C – Dynamic Team Details" index="C" />
          {selectedSummaries.length ? (
            <div className="space-y-5">
              {selectedSummaries.map((event) => {
                const eventId = event.id;
                const details = teamDetails[eventId] ?? createTeamState();
                const isGroupDance = event.id === 'group-dance';
                const isSolo = event.teamMode === 'solo';
                const teamError = errors[`team-${eventId}`];
                const memberTwoNameError = errors[`member2-name-${eventId}`];
                const memberTwoPhoneError = errors[`member2-phone-${eventId}`];
                const groupMembersError = errors[`group-members-${eventId}`];

                return (
                  <div key={eventId} className="rounded-2xl border border-border bg-card p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="text-xl font-semibold text-white">{event.title}</h3>
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-primary">
                        {event.category}
                      </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Team Name" error={teamError}>
                        <input
                          value={details.teamName}
                          onChange={(event) => updateTeamField(eventId, 'teamName', event.target.value)}
                          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
                          placeholder="Enter team name"
                        />
                      </Field>

                      {!isSolo && event.teamMode !== 'flexible' ? (
                        <>
                          <Field label="Member 2 Full Name" error={memberTwoNameError}>
                            <input
                              value={details.member2Name}
                              onChange={(event) => updateTeamField(eventId, 'member2Name', event.target.value)}
                              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
                              placeholder="Full name"
                            />
                          </Field>
                          <Field label="Member 2 Mobile Number" error={memberTwoPhoneError}>
                            <input
                              value={details.member2Phone}
                              onChange={(event) => updateTeamField(eventId, 'member2Phone', event.target.value.replace(/\D/g, '').slice(0, 10))}
                              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
                              placeholder="10-digit number"
                            />
                          </Field>
                        </>
                      ) : null}
                    </div>

                    {isGroupDance ? (
                      <div className="mt-5 rounded-2xl border border-border bg-background/40 p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <h4 className="font-semibold text-white">Group Dance Members</h4>
                          <button type="button" onClick={() => addMemberToGroup(eventId)} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
                            Add Member
                          </button>
                        </div>
                        <div className="space-y-3">
                          {(details.members ?? ['']).map((member, index) => (
                            <div key={`${eventId}-member-${index}`} className="flex gap-3">
                              <input
                                value={member}
                                onChange={(event) => {
                                  const nextMembers = [...(details.members ?? [''])];
                                  nextMembers[index] = event.target.value;
                                  updateTeamField(eventId, 'members', nextMembers);
                                }}
                                className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
                                placeholder={`Team member ${index + 1} name`}
                              />
                              {index > 0 ? (
                                <button type="button" onClick={() => removeMemberFromGroup(eventId, index)} className="rounded-xl border border-border px-3 text-sm text-muted-foreground hover:border-red-500/40 hover:text-red-400">
                                  Remove
                                </button>
                              ) : null}
                            </div>
                          ))}
                        </div>
                        {groupMembersError ? <p className="mt-2 text-sm text-red-400">{groupMembersError}</p> : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-muted-foreground">
              Select at least one event to generate the team details form.
            </div>
          )}

          <SectionHeader title="Section D – Payment Details" index="D" />
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Registration Fee</p>
                  <p className="text-3xl font-extrabold text-primary">₹{REGISTRATION_FEE_INR}</p>
                </div>
                <div className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-primary">
                  Payment due
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-5 text-center">
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-2xl border border-primary/40 bg-background text-2xl font-bold text-primary">
                  QR
                </div>
                <p className="mt-3 text-sm text-muted-foreground">UPI QR code placeholder</p>
              </div>

              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                <li>• Pay via the displayed UPI QR code or the college payment channel.</li>
                <li>• Use the exact registration amount: ₹150</li>
                <li>• Enter the 12-digit UTR / transaction reference to complete the registration.</li>
              </ul>

              <Field label="UTR / Transaction Reference Number" error={errors['utr']} className="mt-5">
                <input value={form.utr} onChange={(event) => updateLeadField('utr', event.target.value.replace(/\D/g, '').slice(0, 12))} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary" placeholder="12-digit UTR" />
              </Field>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-white">Confirmation</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">Please review your registration details and payment reference before submitting. This information is used for verification and participant access.</p>

              <label className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-background/60 p-4">
                <input type="checkbox" checked={form.confirm} onChange={(event) => updateLeadField('confirm', event.target.checked)} className="mt-1 h-4 w-4 rounded border-border bg-background text-primary focus:ring-primary" />
                <span className="text-sm text-muted-foreground">I confirm that the registration details and payment information provided above are correct.</span>
              </label>
              {errors['confirm'] ? <p className="mt-2 text-sm text-red-400">{errors['confirm']}</p> : null}
            </div>
          </div>

          <SectionHeader title="Section E – Submit Registration" index="E" />
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Review and complete your registration.</p>
                <p className="text-sm text-primary">Registration is stored locally for demo/demo-ready workflows and can be connected to Supabase later.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={handleReview} className="inline-flex items-center justify-center rounded-full border border-border px-5 py-3 font-semibold text-foreground hover:border-primary/60">
                  Review Registration
                </button>
                <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70">
                  {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                </button>
              </div>
            </div>

            {reviewMode ? (
              <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm text-muted-foreground">
                <div className="mb-3 flex items-center gap-2 text-primary">
                  <Sparkles className="h-4 w-4" />
                  <span className="font-semibold text-white">Review summary</span>
                </div>
                <p><span className="font-semibold text-white">Lead:</span> {form.full_name} • {form.college_name}</p>
                <p><span className="font-semibold text-white">Events:</span> {selectedEvents.map((eventId) => eventMap[eventId]?.title ?? '').filter(Boolean).join(', ') || 'No events selected'}</p>
                <p><span className="font-semibold text-white">UTR:</span> {form.utr || 'Not entered'}</p>
              </div>
            ) : null}
          </div>
        </form>
      )}
    </div>
  );
}

function SectionHeader({ title, index }: { title: string; index: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ring-1 ring-primary/30">
        {index}
      </div>
      <h2 className="text-2xl font-semibold text-white">{title}</h2>
    </div>
  );
}

function Field({ label, error, children, className = '' }: { label: string; error: string | undefined; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-muted-foreground">{label}</span>
      {children}
      {error ? <span className="mt-2 block text-sm text-red-400">{error}</span> : null}
    </label>
  );
}

function InfoTile({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
      <p className="text-[10px] uppercase tracking-[0.25em] text-orange-300/80">{label}</p>
      <p className={`mt-2 text-lg font-semibold ${accent ? 'text-primary' : 'text-white'}`}>{value}</p>
    </div>
  );
}

function createTeamState(): TeamState {
  return {
    teamName: '',
    member2Name: '',
    member2Phone: '',
    members: [''],
  };
}
