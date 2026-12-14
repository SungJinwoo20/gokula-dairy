<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.

## Project rules

- Format money, dates and bill amounts only through `src/lib/format.ts`: one place keeps currency, date style and timezone consistent.
- Use only the generated `@/integrations/supabase/client` as the Supabase client; never hand-write another: one shared client, and the generated one tracks the linked project.
- Never add migrations or change the database schema: the tables and views are owned by the user's existing Supabase project.
- Keep pause, resume and delivery-list rules as pure functions in `src/lib/pauses.ts` with tests in `src/test/pauses.test.ts`: screens only call them, so the rules stay testable.
- Read "today" through `useToday()` and pass it down as a "YYYY-MM-DD" string: one timezone-correct date, and no clock reads during render.
- Keep the staff round rules (paused today, tabs, progress, search) as pure functions in `src/lib/staff-round.ts` with tests in `src/test/staff-round.test.ts`: same reason as the pause rules.
- Show database write errors with `toast.error` from `sonner` (the `Toaster` is mounted once in `src/routes/__root.tsx`): one consistent place for failures.
- Keep owner-page rules (default month, totals, CSV, statement rows) as pure functions in `src/lib/owner.ts` with tests in `src/test/owner.test.ts`: same reason as the pause rules.
- Deliver app-generated files through `deliverFile` in `src/lib/download.ts`: one path that also works on phones.
- Printable pages use `window.print()` with `print:hidden` on controls and the print rules in `src/styles.css`: the bill prints exactly as shown.
