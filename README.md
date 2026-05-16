# Telemedicine Backend

Production-oriented Node.js backend for a Flutter telemedicine app.

## Stack

- Node.js, Express.js
- MongoDB, Mongoose
- JWT access tokens and rotating refresh tokens
- Role-based access control for `admin`, `doctor`, and `patient`
- Socket.IO realtime chat and WebRTC signaling
- Multer with Cloudinary storage
- Firebase Cloud Messaging notifications
- Swagger docs, Docker, structured logging, validation, pagination, search, and filters

## Step-by-step setup

1. Install Node.js 20+ and Docker.
2. Copy `.env.example` to `.env`.
3. Fill `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, MongoDB URI, Cloudinary, and Firebase values.
4. Install packages:

```bash
npm install
```

5. Run locally:

```bash
npm run dev
```

6. Or run with Docker:

```bash
docker compose up --build
```

7. Open Swagger:

```text
http://localhost:5000/api-docs
```

## Folder structure

```text
src/
  config/          environment, MongoDB, Cloudinary, Firebase
  constants/       shared constants like roles
  docs/            Swagger/OpenAPI setup
  middlewares/     auth, validation, security, upload, errors
  modules/         domain modules: auth, users, doctors, patients, appointments, chat, notifications, admin
  routes/          API route composition
  sockets/         Socket.IO auth, chat, WebRTC signaling
  utils/           logger, async wrapper, errors, pagination helpers
```

## API flow

- Register/login using `/api/v1/auth`.
- Use the returned access token as `Authorization: Bearer <token>`.
- Rotate refresh tokens through `/api/v1/auth/refresh-token`.
- Patients create appointments with verified doctors.
- Appointment creation creates a chat conversation and a meeting room id.
- Socket clients authenticate with `{ auth: { token: accessToken } }`.
- Chat events: `conversation:join`, `message:send`, `message:read`.
- WebRTC events: `call:join`, `call:offer`, `call:answer`, `call:ice-candidate`, `call:leave`.

## Deployment notes

- Run behind HTTPS and a reverse proxy.
- Use strong JWT secrets from a secret manager.
- Use MongoDB Atlas or a managed replica set.
- Set `CORS_ORIGINS` to only trusted web/mobile gateway origins.
- Configure Cloudinary and Firebase service account values in environment variables.
- Add a TURN server for reliable WebRTC connectivity in production.
