# Releasing theme / brand changes

Product apps do not pull from this repo automatically. After a change that
affects tokens, components, the Catalyst remap, fonts, brand-assets, or
agent-rules:

1. Land the change on `main`.
2. Publish the version, in a pull request of its own:

   ```bash
   pnpm registry:publish vX.Y.Z
   ```

   It writes `public/r/vX.Y.Z/`, which the site serves at
   `design.dylo.dev/r/vX.Y.Z/<item>.json`. A version that exists is refused:
   a published version never changes. Once merged, tag that commit:
   `git tag vX.Y.Z && git push origin vX.Y.Z`.

3. In **dylo-starter**, the only template, and in dylo's own apps, set the
   version in `components.json` and install again:

   ```bash
   # "registries": { "@dylo": "https://design.dylo.dev/r/vX.Y.Z/{name}.json" }
   pnpm dlx shadcn@latest add @dylo/theme
   # and each component the app installed, e.g.
   pnpm dlx shadcn@latest add @dylo/button --overwrite
   ```

   `catalyst-theme` only matters to a client app still on Catalyst.

4. Open a PR in each of those repositories. Run its typecheck / lint.
5. **Do not** open sync PRs against already-cloned client apps unless the client
   asks.

## Product UI (auth, shell)

Those files are owned by **dylo-starter**, not this repo. Change them there. An
app already made from it is not kept in step.

## What not to release as product UI

Foundry `auth-kit` and `app-shell` are docs / marketing demos. Do not treat a
registry bump of those items as a template upgrade.
