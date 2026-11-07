import { createFileRoute } from '@tanstack/react-router';
import { CheckCircle2, Download, Search, ShieldCheck, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

const FILTERS = ['all', 'technical', 'non-technical'] as const;
type FilterValue = (typeof FILTERS)[number];

type AdminRegistration = {
  id: string;
  registrationId: string;
  leadParticipant: {
    fullName: string;
    college: string;
    department: string;
    year: string;
    mobile: string;
    email?: string;
  };
  events: Array<{
    eventName: string;
    category: 'technical' | 'non-technical';
    teamName: string;
    members: Array<{ name: string; role: string }>;
  }>;
  payment: {
    utrNumber: string;
    status: 'pending' | 'verified' | 'rejected';
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
};

const getStatusBadge = (status: AdminRegistration['status']) => {
  if (status === 'approved') return 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/30';
  if (status === 'rejected') return 'bg-red-500/10 text-red-300 ring-1 ring-red-400/30';
  return 'bg-amber-500/10 text-amber-300 ring-1 ring-amber-400/30';
};

const safeString = (value: unknown, fallback = 'N/A') => {
  if (typeof value === 'string' && value.trim().length > 0) return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
};

export const Route = createFileRoute('/admin')({
  component: AdminPage,
});

function AdminPage() {
  const [passcode, setPasscode] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [filter, setFilter] = useState<FilterValue>('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<AdminRegistration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRegistrations = async (suppliedPasscode: string) => {
    if (!suppliedPasscode.trim()) {
      setError('Enter the admin passcode to load registrations.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (filter !== 'all') {
        params.set('category', filter);
      }

      const response = await fetch(`/api/admin/registrations?${params.toString()}`, {
        headers: {
          'x-admin-passcode': suppliedPasscode,
        },
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.errors?.[0]?.message ?? payload?.message ?? 'Unable to load registrations.');
      }

      const registrations = Array.isArray(payload?.data) ? payload.data : [];
      setItems(
        registrations.map((registration: Partial<AdminRegistration>) => ({
          id: safeString(registration?.id, 'unknown'),
          registrationId: safeString(registration?.registrationId, 'N/A'),
          leadParticipant: {
            fullName: safeString(registration?.leadParticipant?.fullName, 'N/A'),
            college: safeString(registration?.leadParticipant?.college, 'N/A'),
            department: safeString(registration?.leadParticipant?.department, 'N/A'),
            year: safeString(registration?.leadParticipant?.year, 'N/A'),
            mobile: safeString(registration?.leadParticipant?.mobile, 'N/A'),
            email: safeString(registration?.leadParticipant?.email, ''),
          },
          events: Array.isArray(registration?.events) ? registration.events.map((event) => {
            const rawMembers = Array.isArray((event as { members?: unknown[] })?.members)
              ? (event as { members?: unknown[] }).members ?? []
              : [];

            const members = rawMembers.map((member) => {
              if (typeof member === 'string') {
                return { name: safeString(member, 'N/A'), role: 'Member' };
              }

              return {
                name: safeString((member as { name?: string; fullName?: string })?.name ?? (member as { fullName?: string })?.fullName, 'N/A'),
                role: safeString((member as { role?: string })?.role, 'Member'),
              };
            });

            return {
              eventName: safeString((event as { eventName?: string; title?: string; name?: string })?.eventName ?? (event as { title?: string })?.title ?? (event as { name?: string })?.name, 'Unknown event'),
              category: (event as { category?: 'technical' | 'non-technical' })?.category ?? 'technical',
              teamName: safeString((event as { teamName?: string; team?: string })?.teamName ?? (event as { team?: string })?.team, 'N/A'),
              members: members.length > 0 ? members : [{ name: safeString((event as { member2Name?: string; memberName?: string; leaderName?: string })?.member2Name ?? (event as { memberName?: string })?.memberName ?? (event as { leaderName?: string })?.leaderName, 'N/A'), role: 'Member' }],
            };
          }) : [],
          payment: {
            utrNumber: safeString(registration?.payment?.utrNumber, 'N/A'),
            status: (registration?.payment?.status as 'pending' | 'verified' | 'rejected') ?? 'pending',
          },
          status: (registration?.status as AdminRegistration['status']) ?? 'pending',
          createdAt: safeString(registration?.createdAt, new Date().toISOString()),
        })),
      );
      setAuthorized(true);
    } catch (requestError) {
      setAuthorized(false);
      setItems([]);
      setError(requestError instanceof Error ? requestError.message : 'Unable to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return (Array.isArray(items) ? items : []).filter((item) => {
      const leadParticipant = item?.leadParticipant ?? {};
      const eventList = Array.isArray(item?.events) ? item.events : [];
      const registrationId = String(item?.registrationId ?? '');
      const fullName = String(leadParticipant.fullName ?? '');
      const mobile = String(leadParticipant.mobile ?? '');
      const matchesFilter = filter === 'all' || eventList.some((event) => event?.category === filter);
      if (!matchesFilter) return false;

      if (!query) return true;

      return (
        registrationId.toLowerCase().includes(query) ||
        fullName.toLowerCase().includes(query) ||
        mobile.includes(query) ||
        eventList.some((event) => String(event?.eventName ?? '').toLowerCase().includes(query))
      );
    });
  }, [filter, items, search]);

  const eventWiseRegistrations = useMemo(() => {
    const groups = new Map<
      string,
      {
        category: 'technical' | 'non-technical';
        eventName: string;
        registrations: Array<{
          registrationId: string;
          fullName: string;
          college: string;
          department: string;
          year: string;
          mobile: string;
          teamName: string;
          status: AdminRegistration['status'];
        }>;
      }
    >();

    filteredItems.forEach((item) => {
      const leadParticipant = item?.leadParticipant ?? {};
      const eventList = Array.isArray(item?.events) ? item.events : [];

      eventList.forEach((event) => {
        const eventName = String(event?.eventName ?? 'Unknown event');
        const eventCategory = (event?.category as 'technical' | 'non-technical') ?? 'technical';
        const key = `${eventCategory}:${eventName}`;
        const current = groups.get(key) ?? {
          category: eventCategory,
          eventName,
          registrations: [],
        };

        current.registrations.push({
          registrationId: String(item?.registrationId ?? 'Unknown'),
          fullName: String(leadParticipant.fullName ?? 'Unknown'),
          college: String(leadParticipant.college ?? 'Unknown'),
          department: String(leadParticipant.department ?? 'Unknown'),
          year: String(leadParticipant.year ?? 'Unknown'),
          mobile: String(leadParticipant.mobile ?? 'Unknown'),
          teamName: String(event?.teamName ?? 'N/A'),
          status: item?.status ?? 'pending',
        });

        groups.set(key, current);
      });
    });

    return Array.from(groups.values()).sort((left, right) => left.eventName.localeCompare(right.eventName));
  }, [filteredItems]);

  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    if (!passcode.trim()) {
      setError('Enter the admin passcode first.');
      return;
    }

    try {
      const response = await fetch(`/api/admin/registrations/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode,
        },
        body: JSON.stringify({ status }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.errors?.[0]?.message ?? payload?.message ?? 'Unable to update registration status.');
      }

      await fetchRegistrations(passcode);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to update registration status.');
    }
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    if (!passcode.trim()) {
      setError('Enter the admin passcode first.');
      return;
    }

    try {
      const url = new URL(`/api/admin/export/${format}`, window.location.origin);
      if (filter !== 'all') {
        url.searchParams.set('category', filter);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'x-admin-passcode': passcode,
        },
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload?.errors?.[0]?.message ?? payload?.message ?? `Unable to export ${format}.`);
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = `mirror-2k26-${format}-${filter === 'all' ? 'all' : filter}.` + (format === 'excel' ? 'xlsx' : 'pdf');
      anchor.click();
      URL.revokeObjectURL(downloadUrl);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to export the selected file.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Admin dashboard</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">MIRROR 2K26 registrations</h1>
      </div>

      <div className="rounded-3xl border border-border bg-card p-5 shadow-[0_0_30px_rgba(255,107,0,0.08)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-muted-foreground">Admin passcode</label>
            <input
              type="password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              placeholder="Enter admin passcode"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchRegistrations(passcode)}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Search className="mr-2 h-4 w-4" />
            Load
          </button>
        </div>

        {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}
      </div>

      {authorized ? (
        <>
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                    filter === value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground'
                  }`}
                >
                  {value === 'all' ? 'All Registrations' : value === 'technical' ? 'Technical Events' : 'Non-Technical Events'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleExport('excel')}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-sm font-medium text-foreground"
              >
                <Download className="h-4 w-4" />
                Export Excel
              </button>
              <button
                type="button"
                onClick={() => handleExport('pdf')}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-sm font-medium text-foreground"
              >
                <Download className="h-4 w-4" />
                Export PDF
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by ID, name, phone, or event"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
            />
          </div>

          <div className="mt-8 space-y-6">
            <div className="rounded-3xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-white">Event-wise registered participants</h2>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-primary">
                  {eventWiseRegistrations.reduce((total, eventGroup) => total + eventGroup.registrations.length, 0)} total entries
                </span>
              </div>

              {eventWiseRegistrations.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-background/40 p-6 text-center text-muted-foreground">
                  No event-wise participant data available.
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {eventWiseRegistrations.map((eventGroup) => (
                    <div key={`${eventGroup.category}-${eventGroup.eventName}`} className="rounded-2xl border border-border bg-background/50 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{eventGroup.category}</p>
                          <h3 className="mt-1 text-lg font-semibold text-white">{eventGroup.eventName}</h3>
                        </div>
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                          {eventGroup.registrations.length} participant{eventGroup.registrations.length === 1 ? '' : 's'}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {eventGroup.registrations.map((registration) => (
                          <div key={`${eventGroup.eventName}-${registration.registrationId}`} className="rounded-xl border border-border bg-card/80 p-3">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="font-semibold text-white">{registration.fullName}</p>
                                <p className="text-xs text-muted-foreground">{registration.college} • {registration.department}</p>
                              </div>
                              <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${getStatusBadge(registration.status)}`}>
                                {registration.status}
                              </span>
                            </div>

                            <div className="mt-2 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                              <div>
                                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Registration ID</span>
                                <span className="text-foreground">{registration.registrationId}</span>
                              </div>
                              <div>
                                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Team</span>
                                <span className="text-foreground">{registration.teamName || 'N/A'}</span>
                              </div>
                              <div>
                                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Year</span>
                                <span className="text-foreground">{registration.year}</span>
                              </div>
                              <div>
                                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Phone</span>
                                <span className="text-foreground">{registration.mobile}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-3xl border border-border bg-card">
              {loading ? (
                <div className="p-8 text-center text-muted-foreground">Loading registrations...</div>
              ) : filteredItems.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">No registrations found for the selected filter.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-left text-sm text-foreground">
                    <thead className="bg-muted/30 text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">Registration ID</th>
                        <th className="px-4 py-3 font-medium">Lead</th>
                        <th className="px-4 py-3 font-medium">College</th>
                        <th className="px-4 py-3 font-medium">Event</th>
                        <th className="px-4 py-3 font-medium">Team</th>
                        <th className="px-4 py-3 font-medium">Mobile</th>
                        <th className="px-4 py-3 font-medium">UTR</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredItems.map((item) => (
                        <tr key={item.id} className="border-t border-border">
                          <td className="px-4 py-3 font-semibold text-white">{item.registrationId}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">{item.leadParticipant.fullName}</div>
                            <div className="text-xs text-muted-foreground">{item.leadParticipant.department}</div>
                          </td>
                          <td className="px-4 py-3">{item.leadParticipant.college}</td>
                          <td className="px-4 py-3">
                            {item.events.map((event) => (
                              <div key={`${item.id}-${event.eventName}`} className="mb-1 last:mb-0">
                                {event.eventName}
                              </div>
                            ))}
                          </td>
                          <td className="px-4 py-3">
                            {item.events.map((event) => (
                              <div key={`${item.id}-${event.teamName}`} className="mb-1 last:mb-0">
                                {event.teamName}
                              </div>
                            ))}
                          </td>
                          <td className="px-4 py-3">{item.leadParticipant.mobile}</td>
                          <td className="px-4 py-3">{item.payment.utrNumber}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadge(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleStatusUpdate(item.id, 'approved')}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusUpdate(item.id, 'rejected')}
                                className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-300"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}

      {!authorized && !loading && !error ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-6 text-center text-muted-foreground">
          <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-primary" />
          Enter the admin passcode to review registrations and export entries.
        </div>
      ) : null}
    </div>
  );
}
