# Sri Balaji Arts & Science College – BCA SMS

A secure, responsive, production-grade web application for the BCA Department.

## Tech Stack
- **Frontend:** React, Vite, TailwindCSS, Framer Motion
- **Backend:** Node.js, Express, Supabase Client
- **Database:** Supabase (PostgreSQL, Auth, Storage)

## Setup Instructions

### 1. Database (Supabase)
1. Create a new Supabase project.
2. Run the migration files located in `supabase/migrations/` in order in the SQL Editor.
3. Configure Auth Hooks for custom role claims as described in `20240002_create_roles_users.sql`.

### 2. Backend
1. `cd backend`
2. `npm install`
3. Create a `.env` file based on the provided template and add your Supabase credentials.
4. `npm run dev`

### 3. Frontend
1. `cd frontend`
2. `npm install`
3. Create a `.env` file and add:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. `npm run dev`

## Features
- **RBAC:** Admin, HOD, Staff, Student roles with strict permissions.
- **Glassmorphism UI:** Modern, premium design with green/black palette.
- **Audit Logs:** Full tracking of all mutations.
- **Soft Deletes:** Safety first data management.
- **Optimistic Locking:** Prevention of concurrent edit conflicts.
