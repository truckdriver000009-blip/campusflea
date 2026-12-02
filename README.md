# CampusFlea

Discover, join and manage college events and clubs in one place.

## Features
- Browse and search events by category (Cultural, Technical, Sports, Workshop)
- Register for events with name, college email and student ID
- Student sign-up / login
- Organizer and admin roles for submitting events (admin approval)
- Clubs directory

## Project structure
- `index.html` – page markup
- `styles.css` – styling
- `app.js` – frontend logic (talks to the `/api` backend)
- Backend (API server) – add its folder/files here

## Running locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and fill in values (never commit `.env`)
3. Start the server: `npm start`
4. Open http://localhost:3000

## Security notes
- Passwords must be hashed (bcrypt/argon2) on the server
- All validation and role checks are enforced server-side
- Secrets live in environment variables, not in the repository

## License
Add a license of your choice (e.g. MIT).
