# Releasing theme / brand changes

Product apps do not pull from this repo automatically. After a change that
affects tokens, components, the Catalyst remap, fonts, brand-assets, or
agent-rules:

1. Land the change on `main`.
2. Tag a semver release: `git tag vX.Y.Z && git push origin vX.Y.Z`.
3. In **dylo-starter**, the only template, and in dylo's own apps, re-install
   with the pin (adjust paths if `components.json` targets differ):

   ```bash
   pnpm dlx shadcn@latest add dyloSI/dylo-design/theme#vX.Y.Z
   # and each component the app installed, e.g.
   pnpm dlx shadcn@latest add dyloSI/dylo-design/button#vX.Y.Z --overwrite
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
