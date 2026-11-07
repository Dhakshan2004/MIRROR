# MIRROR 2K26 — Build Roadmap

## Tasks
- [x] Enable Lovable Cloud backend
- [x] Database migration: registrations table, backend registration-ID generation (MIRROR-2K26-1001+), submit + lookup functions
- [x] Install qrcode + jspdf (ticket QR + PDF ticket)
- [ ] Design system: black/orange tokens + Poppins in src/styles.css and __root head
- [ ] Shared UI: Navbar (sticky, mobile menu), Footer, event data model
- [ ] Home page: hero + stats + events preview + CTAs
- [ ] Events page: technical + non-technical showcase, max-2-events notice
- [ ] Registration page: Sections A–E, validation, dynamic team fields, group dance multi-member, payment/UTR, review, submit → confirmation with backend ID
- [ ] Participant portal: lookup by mobile or registration ID, status display, approved ticket with QR + PDF download + print
- [ ] Admin page: passcode-gated approval (pending/approved/rejected)
- [ ] Contact page + footer
- [ ] Update __root head metadata (unique per route, og tags)
- [ ] Verify end-to-end with Playwright: register → lookup → approve → ticket

## Notes
- Backend = Lovable Cloud (managed). Registration insert + ID generation happen in a SECURITY DEFINER DB function; frontend never invents IDs.
- Max 2 events enforced both client-side (disable unchecked when 2 selected) and server-side (DB function rejects >2).
- UPI QR is a placeholder panel; owner supplies real UPI QR image later.
