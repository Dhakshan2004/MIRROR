<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Registration submit and participant lookup MUST go through the SECURITY DEFINER Postgres functions `submit_registration(jsonb)` and `lookup_registration(text,text)`; registration IDs (`MIRROR-2K26-<n>`, sequence starting at 1001) are generated inside `submit_registration` — never invented in frontend code. Why: backend-enforced uniqueness, rule checks and event-count limit.
- Admin listing/approval goes through `src/lib/admin.functions.ts`: verify the passcode against the `ADMIN_ACCESS_CODE` env secret inside the handler, then load `@/integrations/supabase/client.server` (service role) inside the handler — never at module scope.
