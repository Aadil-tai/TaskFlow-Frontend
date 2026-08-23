# TaskFlow - Frontend

This is the frontend client for **TaskFlow**, a beautiful and interactive project management tool designed for teams.

## Features
- **Interactive Kanban Board:** Full Drag and Drop support using `@hello-pangea/dnd`
- **Role-Based Access Control:** Separate views and permissions for Admins and Members
- **Real-time Deadline Tracking:** Overdue notifications and visual timeline indicators
- **Modern UI:** Built with Tailwind CSS, featuring glassmorphism, fluid animations, and a responsive design.
- **State Management:** Redux Toolkit for seamless client-side state caching

## Tech Stack
- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Redux Toolkit
- **Icons:** Lucide React (Custom Components)

## Prerequisites
- Node.js (v18+)
- TaskFlow Backend API running

## Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables (.env provided):**
   The `.env.local` (or `.env`) file is included in this submission. It is pre-configured to point to the local backend API.
   
   *(Expected variable: `NEXT_PUBLIC_API_URL=http://localhost:5000/api`)*

3. **Start Development Server:**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment
This project is configured to be deployed effortlessly on **Vercel**. 
1. Import the repository into Vercel.
2. Add your `NEXT_PUBLIC_API_URL` environment variable pointing to your production backend.
3. Deploy! The included `.github/workflows/ci.yml` ensures all code builds successfully before deployment.
