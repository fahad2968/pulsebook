# PulseBook — Social Media Platform

A modern, Facebook-inspired social media web application built with **Next.js (App Router)**, **Tailwind CSS**, and **Supabase** (Authentication, PostgreSQL Database, and Media Storage).

## Key Features
- **User Authentication:** Sign up, sign in, and profile management (`Full Name`, `Bio`).
- **Content Uploading:** Publish text posts with **images or videos** (stored securely in Supabase Storage).
- **Content Delivery (News Feed):** Real-time ordered feed with keyword and author search.
- **Engagement:** Like, comment, and share (copy link + share counter).
- **Content Management:** Post owners can **edit** or **delete** their posts anytime.

---

## Quick Setup Guide (5 Minutes)

### 1. Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** -> **New Query**, paste the entire contents of `supabase/schema.sql`, and click **Run**.
3. Go to **Project Settings -> API** and copy:
   - `Project URL`
   - `anon public` key

### 2. Configure Environment Variables
Create a `.env.local` file in the project root:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### 4. Deploy Live to Vercel
1. Push this repository to **GitHub**.
2. Go to [vercel.com](https://vercel.com), import your GitHub repository, and add the two environment variables (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
3. Click **Deploy** to get your live website URL.
