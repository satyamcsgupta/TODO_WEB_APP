# TO_DO SPACE

A responsive Express, EJS, and MongoDB todo app with authentication, password reset OTP email, task priorities, due dates, filters, and mobile-friendly layouts.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set your values.

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/todo_users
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
  - `EMAIL_USER`
  - `EMAIL_PASS`

Render provides `PORT` automatically, and the app reads it from the environment.
