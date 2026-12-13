# Secure Connect and Communication Platform — Lab 4

A beginner-friendly backend project implementing the Lab 4 requirements:
- Signup and login
- Password hashing with `bcrypt`
- JWT-based authentication
- Protected routes and role-based access
- Personal Notes API with Create, Read, Update and Delete
- Real-time chat using Socket.IO
- Event-driven logs using Node.js `EventEmitter`
- Environment configuration using `dotenv`

## Requirements
- Node.js 18 or newer
- npm

## Run the project
1. Extract the ZIP.
2. Open this project folder in VS Code.
3. Open **one** terminal in VS Code.
4. Run `npm install`.
5. Copy `.env.example` to a new file named `.env`.
6. Set a long random value for `JWT_SECRET`. Keep `.env` private.
7. Run `npm start`.
8. Open `http://localhost:5000` in your browser.

The project uses a small JSON-file database (`data/db.json`) so it can run without installing a database server. User passwords are stored as bcrypt hashes, not plain text.

## Admin / RBAC demo
Set `ADMIN_EMAIL` in `.env` to the email address you want to use for the admin account. Restart the server, then sign up using that email. The `/api/admin` route requires an admin JWT. All other signups receive the `user` role.

## API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/signup` | Public | Register |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/notes` | JWT | List your notes |
| POST | `/api/notes` | JWT | Create a note |
| PUT | `/api/notes/:id` | JWT | Update your note |
| DELETE | `/api/notes/:id` | JWT | Delete your note |
| GET | `/api/admin` | Admin JWT | RBAC demo |

For protected endpoints, add this header:
`Authorization: Bearer YOUR_TOKEN`

## Real-time chat
1. Sign up and log in through the browser page.
2. Click **Connect chat**.
3. Send a message. All connected authenticated users in the general room receive it.
4. Connection, disconnection and message events are logged in the server terminal.

## Example signup JSON
```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "123456"
}
```

## Notes
- This is an educational lab implementation, not a production-ready service.
- The JSON file database is suitable for a local practical/demo, not concurrent production traffic.
- Never share your `.env` file or JWT secret.
