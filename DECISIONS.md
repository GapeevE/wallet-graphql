# Decisions

Why this project is built the way it is, in the owner's own words. Each
`<!-- OWNER: ... -->` block is for you to replace with your answer.


## Money type

Chosen: `amount` is `Float` / `DOUBLE PRECISION`.

<!-- OWNER: which type you store and return amounts as, and why; what the
README output would look like with the other option -->


## Primary keys and seed data

Chosen: `SERIAL` ids.

<!-- OWNER: what happens on the first insert after the seed, and how you
handled it -->


## Balance and available

Chosen: Calculate balances dynamically from transaction history using SQL aggregation.

<!-- OWNER: which transactions count towards balance and towards available
(statuses, holds, parent_id), with an example from the data -->


## Monthly stats

Chosen: UTC calendar months, completed transactions only, grouped by month and currency.

<!-- OWNER: how months are cut (time zone), what counts as income and
expense (own-account transfers, refunds, chargebacks), and what you do about
accounts in different currencies -->


## Mutations and concurrency

Chosen: PostgreSQL transactions with SERIALIZABLE isolation and bounded retries.

<!-- OWNER: what stops two concurrent withdrawals or transfers from
overdrawing an account when the app runs in two replicas -->


## Nested data in GraphQL

Chosen: Lazy field resolution with request-scoped DataLoaders and batched SQL queries.

<!-- OWNER: how user -> accounts -> transactions / monthlyStats are loaded,
and what queries hit the database for the README query (without
transactions) -->


## Database initialization

Chosen: Versioned Prisma migrations applied explicitly through a single migration command.

<!-- OWNER: how and where migrations run, what happens when two replicas
start at the same time, and how you would make them run exactly once -->


## Dockerfile

Chosen: A multi-stage Docker build based on Node.js 24 Bookworm Slim,
with separate migration and application images.

<!-- OWNER: what ends up in the final image and why; its size and start
time -->


## Template conventions

Chosen: Dont use conventions

<!-- OWNER: which conventions from .claude/skills you kept, changed or
removed, and why -->


## What I delegated

Chosen: Code review

<!-- OWNER: what you wrote or decided yourself, what you delegated to a
tool, and how you checked the result -->
