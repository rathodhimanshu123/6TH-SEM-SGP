# 🎨 DSA Learning System - Frontend

React TypeScript frontend with Material-UI for the AI-Powered DSA Learning System.

## 🚀 Features

- ✅ **Beautiful UI** - Modern, responsive design with Material-UI
- ✅ **Authentication** - Login & Registration with JWT
- ✅ **Dashboard** - Stats, progress tracking, and quick actions
- ✅ **Protected Routes** - Secure pages with authentication
- ✅ **Redux State Management** - Centralized state with Redux Toolkit
- ✅ **TypeScript** - Type-safe code
- ✅ **Responsive** - Works on all devices

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── Login.tsx          # Login page
│   │   └── Register.tsx       # Multi-step registration
│   ├── common/
│   │   ├── Navbar.tsx         # Navigation bar
│   │   └── ProtectedRoute.tsx # Route guard
│   └── dashboard/
├── pages/
│   └── Dashboard.tsx          # Main dashboard
├── services/
│   ├── api.ts                 # Axios instance
│   └── authService.ts         # Auth API calls
├── store/
│   ├── authSlice.ts           # Auth state
│   └── store.ts               # Redux store
├── types/
│   └── index.ts               # TypeScript types
├── utils/
│   └── constants.ts           # App constants
├── App.tsx                    # Main app component
└── index.tsx                  # Entry point
```

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
cd "FRONT END"
npm install
```

### 2. Configure Environment

The `.env` file is already created with:
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Start Development Server

```bash
npm start
```

The app will open at `http://localhost:3000`

## 📦 Dependencies

- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI** - Component library
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Axios** - HTTP client
- **React Hook Form** - Form handling

## 🎨 Pages

### Public Pages
- `/login` - Login page
- `/register` - Multi-step registration

### Protected Pages
- `/dashboard` - Main dashboard (default)
- `/call-history` - Call history (to be implemented)
- `/progress` - Learning progress (to be implemented)
- `/doubts` - Doubt queries (to be implemented)
- `/settings` - User settings (to be implemented)

## 🔐 Authentication Flow

1. User registers with email, phone, password
2. Selects preferred language and call time
3. Backend creates account
4. User logs in
5. JWT token stored in localStorage
6. Token sent with all API requests
7. Protected routes check authentication

## 🎯 Key Features

### Login Page
- Email & password authentication
- Password visibility toggle
- Error handling
- Beautiful gradient design
- Responsive layout

### Register Page
- Multi-step form (3 steps)
- Form validation
- Phone number validation
- Password confirmation
- Language selection
- Call time selection
- Progress stepper
- Success confirmation

### Dashboard
- Welcome message
- Next call alert
- Stats cards:
  - Total calls
  - Current streak
  - Topics completed
  - Learning time
- Overall progress bar
- Recent topics
- Quick actions
- Achievement display

### Navbar
- Responsive design
- Mobile drawer
- User menu
- Navigation links
- Logout functionality

## 🔧 Development

### Run Development Server
```bash
npm start
```

### Build for Production
```bash
npm run build
```

### Run Tests
```bash
npm test
```

## 🌐 API Integration

All API calls go through the `api.ts` service which:
- Adds JWT token to requests
- Handles 401 errors (logout)
- Provides centralized error handling

Example API call:
```typescript
import api from './services/api';

const response = await api.get('/users/profile');
```

## 🎨 Theme

Custom Material-UI theme with:
- Primary color: `#667eea` (Purple)
- Secondary color: `#764ba2` (Dark Purple)
- Font: Inter
- Rounded corners
- Gradient buttons

## 📱 Responsive Design

- Desktop: Full navbar with all links
- Tablet: Responsive grid layout
- Mobile: Drawer menu, stacked cards

## 🔒 Security

- JWT tokens in localStorage
- Protected routes
- Automatic logout on 401
- Token refresh (to be implemented)

## 🚀 Next Steps

To complete the frontend:
1. ✅ Login & Register - DONE
2. ✅ Dashboard - DONE
3. ⏳ Call History page
4. ⏳ Progress page
5. ⏳ Doubts page
6. ⏳ Settings page
7. ⏳ API integration (when backend is ready)

## 💡 Tips

- Keep backend running on port 5000
- Frontend runs on port 3000
- CORS is handled by backend
- Check browser console for errors

## 🎉 Ready to Use!

The frontend is now ready for testing. Start the backend first, then start the frontend:

```bash
# Terminal 1 - Backend
cd "BACK END"
npm run dev

# Terminal 2 - Frontend
cd "FRONT END"
npm start
```

Visit `http://localhost:3000` and enjoy! 🚀
