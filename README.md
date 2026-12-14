# 🎬 iMovies – Online Movie Ticket Booking Platform

A full-stack movie ticket booking application. Users can browse movies, pick a theatre and showtime, select seats, complete a (demo) payment, and manage their bookings and watchlist. An admin panel manages movies, theatres and shows.

## ✨ Features

- User registration and login with JWT authentication and hashed passwords
- Movie listing, with posters fetched from Wikipedia
- Theatre and showtime selection
- Seat map with Silver, Gold and Platinum pricing tiers
- Checkout with UPI, Card, Net Banking and Wallet options (simulated)
- Booking dashboard with cancellation and printable e-ticket
- Watchlist, reviews and ratings
- In-app booking confirmation banner
- Admin panel for movies, theatres, shows and overview statistics

## 📸 Screenshots

### Movies & Booking

![Movies & Booking](screenshots/home.png)

### Login / Register

![Login / Register](screenshots/auth.png)

### Seat Selection

![Seat Selection](screenshots/seats.png)

### Payment

![Payment](screenshots/payment.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Admin Panel

![Admin Panel](screenshots/admin.png)

### Admin Shows & Bookings

![Admin Shows & Bookings](screenshots/admin-shows-bookings.png)

### Add Movie

![Add Movie](screenshots/add-movie.png)

### Add Show

![Add Show](screenshots/add-show.png)

### Add Theatre

![Add Theatre](screenshots/add-theatre.png)

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 | UI library |
| | React Router 7 | Client-side routing |
| | Axios | HTTP requests |
| | Tailwind CSS 4 + custom CSS | Styling |
| | Vite 8 | Dev server and build tool |
| Backend | Node.js | Runtime |
| | Express 5 | REST API |
| | Socket.io 4 | Seat booked/released events |
| Database | MongoDB (Atlas or local) | Data storage |
| | Mongoose 9 | Schemas and data modelling |
| Auth & security | JSON Web Token | Token-based authentication |
| | bcryptjs | Password hashing |
| | CORS | Cross-origin requests |
| Payments | Razorpay SDK | Order creation and signature verification (demo mode without keys) |
| External API | Wikipedia REST / Action API | Movie posters |
| Tooling | npm, dotenv, nodemon, Oxlint | Packages, configuration, reload, linting |

> **Integration status:** the server emits Socket.io events and exposes Razorpay endpoints. The matching client code is in `client/src/pages/movieBooking.jsx`, which is not yet connected to the app's routes. The booking screen currently in use is inside `App.jsx` and simulates payment.

## 🏗️ Architecture

```mermaid
flowchart TB
    U([👤 User / Admin])

    subgraph Client["💻 Client · React + Vite"]
        P["Pages<br/>Home · Booking · Auth<br/>Dashboard · Admin"]
        H["Axios + movie helpers"]
        P --> H
    end

    subgraph Server["⚙️ Server · Node.js + Express"]
        R["REST routes /api/*"]
        M["JWT middleware<br/>(booking routes)"]
        L["Route handlers<br/>and controllers"]
        O["Mongoose models"]
        S["Socket.io server"]
        R --> M --> L
        R --> L
        L --> O
        L -- "seats-booked<br/>seats-released" --> S
    end

    DB[("🍃 MongoDB")]
    RZ["💳 Razorpay API"]
    W["🌐 Wikipedia API"]

    U --> P
    H -- "HTTP / JSON" --> R
    O --> DB
    L -. "if keys are set" .-> RZ
    H -- "posters" --> W
    S -. "WebSocket (client not yet wired)" .-> P
```

### Booking flow

```mermaid
sequenceDiagram
    actor User
    participant C as React client
    participant A as Express API
    participant DB as MongoDB

    User->>C: Log in
    C->>A: POST /api/auth/login
    A->>DB: Find user, compare password
    A-->>C: JWT (valid 1 day)
    User->>C: Choose movie, showtime, seats
    User->>C: Confirm demo payment
    C->>A: POST /api/bookings (Bearer token)
    A->>DB: Save booking
    A-->>C: 201 Created
    A--)C: Broadcast seats-booked
    C->>A: POST /api/notifications/booking-alert
    A-->>C: Confirmation message
```

## 🗂️ ER Diagram

```mermaid
erDiagram
    USER ||--o{ BOOKING : makes
    USER ||--o{ FAVORITE : saves
    MOVIE ||--o{ BOOKING : "booked in"
    MOVIE ||--o{ FAVORITE : "listed in"
    MOVIE ||--o{ REVIEW : receives
    MOVIE ||--o{ SHOW : "screened as"
    THEATRE ||--o{ SHOW : hosts

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hash"
    }
    MOVIE {
        ObjectId _id PK
        string title
        string genre
        string duration
        number price
        string[] showtimes
        string posterUrl
        string description
        string releaseDate
        string certification
        string trailerUrl
    }
    THEATRE {
        ObjectId _id PK
        string name
        string city
        string address
        number screens
        string[] amenities
    }
    SHOW {
        ObjectId _id PK
        ObjectId movie FK
        ObjectId theatre FK
        number screenNumber
        string showDate
        string showTime
        number basePrice
        string[] bookedSeats
    }
    BOOKING {
        ObjectId _id PK
        ObjectId user FK
        ObjectId movie FK
        string showtime
        string[] seats
        number totalPrice
    }
    FAVORITE {
        ObjectId _id PK
        ObjectId user FK
        ObjectId movie FK
    }
    REVIEW {
        ObjectId _id PK
        ObjectId movie FK
        string userName
        number rating "1 to 5"
        string comment
    }
```

Every collection also stores `createdAt` and `updatedAt`. `FAVORITE` has a unique index on (`user`, `movie`).

## 📁 Project Structure

```text
iMovies/
├── client/                      # React + Vite frontend
│   ├── public/                  # favicon, icons
│   ├── src/
│   │   ├── assets/              # images
│   │   ├── components/          # NotificationBanner, Navbar, Sidebar, Footer,
│   │   │                        # ProtectedRoute, AdminDashboard
│   │   ├── context/             # AuthContext
│   │   ├── pages/               # MoviesHome, Dashboard, AdminMovies,
│   │   │                        # movieBooking, LoginForm, RegisterForm
│   │   ├── utils/               # movieHelpers (API base, seats, posters)
│   │   ├── App.jsx              # Routes, booking and auth screens
│   │   ├── main.jsx             # Entry point
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/                      # Express backend
│   ├── controllers/             # theatreController
│   ├── middleware/              # authMiddleware
│   ├── models/                  # User, Movie, Theatre, Show, Booking,
│   │                            # favouriteModel, reviewModel
│   ├── routes/                  # auth, movie, theatre, show, booking, payment,
│   │                            # favourite, review, notification, admin
│   ├── seedMovies.js            # Sample movie data
│   ├── server.js                # Entry point
│   └── package.json
├── screenshots/                 # App screenshots used in this README
├── package.json
└── README.md
```

## 🚀 Getting Started

**Prerequisites:** Node.js 20.19+ or 22.12+, npm, and a MongoDB instance.

```bash
git clone https://github.com/Saumyapandey023/iMovies.git
cd iMovies
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret

# Optional: omit for demo payment mode
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

Start the backend:

```bash
cd server
npm install
node seedMovies.js      # optional sample data
npx nodemon server.js
```

In a second terminal, start the frontend:

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173` and calls the API at `http://localhost:5000`.

## 🔌 API Endpoints

| Base route | Methods | Description |
|---|---|---|
| `/api/auth` | `POST /register`, `POST /login` | Authentication |
| `/api/movies` | `GET`, `POST`, `DELETE /:id` | Movies |
| `/api/theatres` | `GET`, `POST`, `DELETE /:id` | Theatres |
| `/api/shows` | `GET`, `GET /:id`, `POST`, `DELETE /:id` | Show schedules |
| `/api/bookings` 🔒 | `GET`, `POST`, `DELETE /:id` | Bookings |
| `/api/payment` | `POST /create-order`, `POST /verify` | Payments |
| `/api/favorites` | `GET`, `POST`, `DELETE /:id` | Watchlist |
| `/api/reviews` | `GET`, `POST` | Reviews |
| `/api/notifications` | `POST /booking-alert` | Booking alert |
| `/api/admin` | `GET /overview`, `/users`, `/bookings`, `/reviews`; `PATCH /bookings/:id`; `DELETE /reviews/:id` | Admin |

🔒 = requires `Authorization: Bearer <token>`

## 🔮 Future Enhancements

- Role-based access control for the admin panel
- Connect the Razorpay checkout and live seat updates to the booking screen
- Email and SMS delivery of booking confirmations
- Search and filters by city, language and genre
- Online deployment with a live demo link

## 🤝 Contributing

Suggestions and improvements are welcome. Fork the repository, create a branch, commit your changes and open a pull request.

## ⭐ Support

If you like this project, consider giving it a star on GitHub.

## 👩‍💻 Author

**Saumya Pandey** · [@Saumyapandey023](https://github.com/Saumyapandey023)