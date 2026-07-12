# Project Camp — Frontend

A React + Vite + Tailwind CSS dashboard frontend for the Project Camp backend API. Full auth
lifecycle, project/task/subtask/note CRUD, member management, dark mode, and a responsive
sidebar dashboard layout.

This project is already scaffolded, built, and verified in this repo — the steps below let you
run it yourself from scratch (or just `npm install && npm run dev` since it's already set up).

---

## 1. Requirements

- Node.js 18+ and npm
- A running instance of the Project Camp backend (Express/Mongo API) — see `.env` below

## 2. Setup from an empty folder

```bash
npm create vite@latest projectcamp-frontend -- --template react
cd projectcamp-frontend

npm install axios react-router-dom clsx lucide-react
npm install -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p
```

> Note: `npm create vite@latest` currently pulls in Tailwind v4 by default if you `npm install
> tailwindcss` without pinning a version. This project intentionally pins **Tailwind v3**
> (`tailwindcss@^3.4`) because it uses the classic `tailwind.config.js` + `@tailwind` directive
> setup shown throughout this README. If you'd rather use Tailwind v4, you'll need its CSS-first
> `@import "tailwindcss"` / `@theme` config instead of `tailwind.config.js`.

Then copy in the files from `src/`, `public/`, `index.html`, `tailwind.config.js`,
`postcss.config.js`, and `.env.example` from this repo (or just use this repo directly — it's
already fully wired up).

## 3. Environment variables

Copy `.env.example` to `.env` and point it at your backend:

```
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## 4. Run it

```bash
npm install
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`).

## 5. Build for production

```bash
npm run build
npm run preview   # serve the production build locally to sanity-check it
```

The production build has already been verified to compile cleanly in this repo (`dist/` output,
~108 KB gzipped JS).

---

## Project structure

```
projectcamp-frontend/
├─ index.html
├─ .env.example
├─ tailwind.config.js
├─ postcss.config.js
├─ vite.config.js
├─ public/
│  └─ camp.svg              # favicon / app mark
└─ src/
   ├─ main.jsx               # app entry, providers
   ├─ App.jsx
   ├─ index.css              # Tailwind layers + design tokens (cards, buttons, inputs...)
   ├─ api/
   │  ├─ axios.js            # shared instance + auth/refresh interceptors
   │  ├─ auth.js
   │  ├─ projects.js
   │  ├─ tasks.js
   │  ├─ notes.js
   │  └─ health.js
   ├─ context/
   │  ├─ AuthContext.jsx     # user, tokens, login/register/logout/refresh
   │  └─ ToastContext.jsx    # toast notifications
   ├─ hooks/
   │  ├─ useAuth.js
   │  ├─ useToast.js
   │  ├─ useDarkMode.js
   │  └─ useApi.js           # generic loading/error wrapper for async calls
   ├─ routes/
   │  └─ AppRoutes.jsx       # every route in the app
   ├─ components/            # Button, Input, Select, Modal, PageHeader, StatCard,
   │                         # ProjectCard, TaskCard, NoteCard, MemberTable, DarkModeToggle,
   │                         # Sidebar, Topbar, AppLayout, AuthLayout, ProtectedRoute,
   │                         # Skeleton loaders, EmptyState / ErrorState
   ├─ pages/                 # one file per page (see below)
   └─ utils/                 # format.js, status.js, validators.js
```

## Pages & routes

| Page                  | Route                                       |
|------------------------|---------------------------------------------|
| Login                  | `/login`                                     |
| Register                | `/register`                                  |
| Verify Email            | `/verify-email/:verificationToken`           |
| Forgot Password          | `/forgot-password`                           |
| Reset Password           | `/reset-password/:resetToken`                |
| Resend Verification      | `/resend-verification`                       |
| Dashboard               | `/dashboard`                                 |
| Projects                | `/projects`                                  |
| Project Details (incl. edit/delete project) | `/projects/:projectId`     |
| Project Members          | `/projects/:projectId/members`               |
| Tasks                   | `/projects/:projectId/tasks`                 |
| Task Detail (incl. edit/delete + subtasks)  | `/projects/:projectId/tasks/:taskId` |
| Notes                   | `/projects/:projectId/notes`                 |
| Note Detail              | `/projects/:projectId/notes/:noteId`         |
| Health / Status           | `/health`                                    |

`Create / Edit Project` and `Create / Edit Task` are implemented as modals on the
Projects/Project Details and Tasks/Task Detail pages respectively (matching section 10 of the
brief), rather than as separate routes — this keeps creation fast without a page reload.
Subtasks live inline on the Task Detail page.

## Auth flow

- `AuthContext` stores `user`, `accessToken`, `refreshToken` in state + `localStorage`.
- `src/api/axios.js` attaches the bearer token to every request and, on a 401, automatically
  calls `/auth/refresh-token`, retries the original request, and queues any other requests that
  came in during the refresh. If refresh fails, it clears the session and redirects to `/login`.
- `ProtectedRoute` guards every authenticated route and redirects unauthenticated users to
  `/login`, preserving the page they were headed to.

## Design notes

- Palette: violet (`brand`) + teal (`camp.teal`) accents on a slate base, with a subtle
  mountain/ridge motif (logo mark, gradient washes) tying back to the "Project Camp" name.
  Dark mode uses a deep indigo-black (`ink`) scale rather than plain gray.
  `Space Grotesk` for headings/numbers, `Inter` for body/UI text.
- Dark mode: toggled via the `dark` class on `<html>`, persisted to `localStorage`
  (`useDarkMode` hook), defaults to the OS preference on first visit.
- Smooth behavior: skeleton loaders on every list/detail page, inline form validation, toast
  notifications for success/error, and empty/error states with retry actions.

## Backend endpoints wired up

All endpoints from the brief are implemented in `src/api/*.js`: full auth lifecycle (register,
login, logout, current-user, refresh-token, change-password, verify-email, forgot/reset
password, resend verification), project CRUD + member management, task CRUD + subtasks, note
CRUD, and the health check.
