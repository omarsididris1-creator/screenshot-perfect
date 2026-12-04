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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep QHSE data, validation and scenario scoring in browser-safe feature modules shared by all pages; this prevents divergent safety information.
- Use a root-mounted context for explicitly requested local browser persistence, with validated JSON import and session-only admin access; local PIN access is not server authentication.
- Give each module a distinct TanStack content route and preserve QR deep links through validated search parameters; scanning must open the intended view.
- Use a deterministic local documentary assistant by default and allow only HTTPS Chatbase/Botpress embeds; never persist provider API keys in browser storage.
- Mark sample floor plans and chemical summaries as nonofficial; real emergency instructions require site validation and supplier SDS.
- Public MCP server exposes only built-in demo data (chemicals, default markers); never browser-local reports or settings, because the user consented only to public demo data.
