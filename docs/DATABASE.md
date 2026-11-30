# Isolated local database and migrations

V0.0.1/V0.0.2 retain this exact isolated configuration and no application runtime DB
connection. Its request permits the nonpersistent graphical preview to proceed
while Docker/PostgreSQL validation is unavailable. No migration or foreign
database is needed for rendering, runtime artwork or the compatibility probe.

V0.0.0 reserves one dedicated local target, independent of every existing app:

| Item | Fixed local value |
| --- | --- |
| Compose project | `serrian-rpg-maker-v000` |
| Service / volume | `db` / project-prefixed `rpg-maker-postgres` |
| Host / port | `127.0.0.1` / `55439` |
| Database / role | `serrian_rpg_maker_dev` / `serrian_rpg_maker` |
| Engine | PostgreSQL 18.7, digest-pinned official image |
| Scope | `RPG_DATABASE_SCOPE=serrian-rpg-maker-local-only` |

Run `npm run setup`, `db:up`, `db:check`, then `db:migrate`. The root ignored
`.env.local` is loaded only by explicit operator commands/Compose. Generated
credentials are not shared with the website or server. The Compose port is bound
to loopback, the volume is project-specific, and no existing service is started,
stopped, modified or addressed. Do not copy environment files from another repo.

The target guard validates scheme, numeric loopback address, exact port, database,
role, nonplaceholder password, absence of query overrides/fragments and the scope
marker **before connecting**. It prints only host/port/database and the known
role. These checks guard routine mistakes; they do not cryptographically attest
that a different operator has not bound another service on the reserved port.
After connecting the operator also verifies current_database/current_user and
refuses unexpected public tables before foundation mutation.

## Migration convention

- SQL lives in `database/migrations/NNNN_description.sql`, ordered lexically.
- Applied files are immutable. Corrections use a new reviewed forward migration.
- The operator begins a transaction, takes a transaction advisory lock, verifies
  its ledger, rejects missing/changed/out-of-order applied SQL, applies pending
  files and records SHA-256 hashes. Failure rolls back the transaction.
- `_rpg_migrations` records the infrastructure ledger. `0001_foundation.sql`
  creates only `foundation_metadata`, including this application's identity.
  No canonical content or game-domain tables are created.
- A repeated `db:migrate` is a no-op after hash/read checks. A post-migration
  foundation-identity query runs before commit.
- `db:check` is a read-only connection/identity probe. It does not assert that
  migrations were applied or that permanent campaign persistence exists.

The initial table allowlist deliberately supports only foundation tables. A later
domain migration must update this reviewed guard design; do not weaken it for a
foreign target. Production/remote migrations require a separately approved
environment/credentials/backup/rehearsal workflow, not editing this URL in place.

## Data lifecycle and evidence

`db:down` stops only this Compose project and retains its volume. Do not use
`down --volumes` or reset a data directory as a validation shortcut. Before any
future meaningful data migration, pair a pg_dump with matching immutable asset
artifacts, checksums and an isolated restore/read rehearsal. Retention/access
policies remain unresolved before real campaigns.

This workstation has no Docker/psql installation. Configuration, guard tests,
SQL review and typechecks can pass without a live database. Container startup,
PostgreSQL SQL execution, repeat migration, rollback and restore must retain
“unverified” status until exercised. CI configuration is a proposed repeatable
execution path, not evidence that a remote run occurred.
