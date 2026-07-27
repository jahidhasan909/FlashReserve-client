# FlashReserve — Client Application

Interactive React frontend for the **Concert X Flash Sale Seat Reservation System**.

---

## 📁 Directory & File Structure

```
FlashReserve-client/
├── public/                   # Static public assets
├── src/
│   ├── App.jsx               # Main React application component (Seat Grid, Status, Reservation form)
│   ├── App.css               # Application custom CSS styles
│   ├── index.css             # Tailwind CSS & base theme styles
│   └── main.jsx              # React DOM render root
├── .env                      # Environment configuration (VITE_API_URL)
├── env.example               # Environment variables template
├── eslint.config.js          # ESLint code style configuration
├── index.html                # Main HTML entry document
├── package.json              # Client dependencies and npm scripts
├── vite.config.js            # Vite bundler configuration
└── README.md                 # Frontend documentation
```

---

## 📦 NPM Packages Used

### Production Dependencies
- **`react`** (`^19.2.7`): UI framework for rendering component state.
- **`react-dom`** (`^19.2.7`): DOM renderer for React.
- **`lucide-react`** (`^1.27.0`): Icon library for UI badges, search icons, ticket icons, and spinners.
- **`tailwindcss`** (`^4.3.3`): Utility-first CSS framework for modern styling.
- **`@tailwindcss/vite`** (`^4.3.3`): Vite plugin for Tailwind CSS integration.
- **`canvas-confetti`** (`^1.9.4`): Confetti animation effect triggered upon successful ticket confirmation.

### Development Dependencies
- **`vite`** (`^8.1.1`): Lightning-fast frontend build tool and dev server.
- **`@vitejs/plugin-react`** (`^6.0.3`): Official Vite plugin for React JSX compilation.
- **`eslint`** (`^10.6.0`): Linter tool for identifying JavaScript code quality issues.
- **`eslint-plugin-react-hooks`** (`^7.1.1`): Linter rules enforcing React Hooks best practices.
- **`eslint-plugin-react-refresh`** (`^0.5.3`): Linter support for Vite React Fast Refresh (HMR).
- **`globals`** (`^17.7.0`): List of global variables for ESLint environment definition.
- **`@types/react`** (`^19.2.17`): TypeScript definitions for React.
- **`@types/react-dom`** (`^19.2.3`): TypeScript definitions for React DOM.

---

## ✨ Features
- **Live Seat Inventory Breakdown**: Real-time counter of Available, Held, and Confirmed seats with 3-second auto-polling.
- **30-Seat Grid Visualization**: Interactive visual representation of all 30 concert seats with distinct status indicators:
  - 🟢 **Confirmed**: Glowing green badge showing booked seats.
  - 🟡 **Held**: Amber badge for active 2-minute temporary holds.
  - ⬛ **Available**: Dark box ready for reservation.
  - ⚪ **User Seat**: Bright glowing white highlight for the user's reserved seat.
- **Email Lookup & Idempotency**: Look up existing reservations or holds at any time.
- **2-Minute Live Countdown Timer**: Active hold timer with single-click confirmation.
- **Error Handling**: Friendly alerts for sold out, expired hold, and already confirmed scenarios.
