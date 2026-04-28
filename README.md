# TO_DO SPACE

A responsive Express, EJS, and MongoDB todo app with authentication, password reset OTP email, task priorities, due dates, filters, and mobile-friendly layouts.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set your values.

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todo_users?retryWrites=true&w=majority
MONGODB_DB_NAME=todo_space_mvp
SESSION_SECRET=replace-this-with-a-random-string-of-at-least-32-characters
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-gmail-app-password
NODE_ENV=development
```

3. Start the app:

```bash
npm run dev
```

Open `http://localhost:8080`.

## Render Deployment

Use the included `render.yaml` blueprint or create a Web Service manually.

- Build command: `npm install`
- Start command: `npm start`
- Runtime: Node
- Required environment variables:
  - `NODE_ENV=production`
  - `MONGODB_URI`
  - `MONGODB_DB_NAME=todo_space_mvp`
  - `SESSION_SECRET`
  - `EMAIL_USER`
  - `EMAIL_PASS`

Render provides `PORT` automatically, and the app reads it from the environment.

Generate `SESSION_SECRET` with a long random value and keep it private. Do not commit your real `.env` file.
