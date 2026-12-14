# TanStack Start with Supabase, not Next.js

Coachbot is built with TanStack Start, uses Supabase for sign-in (email and password, or Google) and for the database, uses the Claude API for the Coach, and is hosted on Vercel. We chose TanStack Start over Next.js because the owner prefers it, and over a browser-only TanStack Router app because its server functions keep the Claude API key and the Coach's logic on the server. Supabase row-level security keeps each Trainee's data, including injuries and other health information, readable only by that Trainee.

## Consequences

- Sign-up is open to anyone, so email-and-password accounts must confirm their email before using the Coach, and every Trainee has a daily limit on Coach usage, to cap Claude API costs.
