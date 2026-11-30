# NOVA — Interactive Digital Studio

An original, DICH-inspired interactive website built with React, GSAP, Three.js, and Supabase.

> This project studies advanced motion design and interactive web techniques. It is an original implementation and does not copy DICH Fashion's source code or assets.

## Stack
- React + Vite
- GSAP + ScrollTrigger
- Three.js (WebGL)
- Supabase (contact form backend; opt-in configuration)
- Vercel deployment

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` only after a dedicated Supabase project is provisioned. Never put a Supabase secret/service-role key in the browser.

## Supabase
Apply `supabase/migrations/202611300001_create_contact_messages.sql` to the dedicated database. RLS is enabled; anonymous visitors can insert contact messages but cannot read them.

## Deployment
Connect this repository to Vercel. The project uses Vite's default build (`npm run build`) and output directory (`dist`).
