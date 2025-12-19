# 🚀 BinGo! Quick Reference Guide

## Installation & Running

```powershell
# Install dependencies
npm install

# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Demo Credentials
- **Email**: demo@bingo.com
- **Password**: demo123
- **Roles**: User or Collector

## Key Files Reference

### 🔐 Authentication
- `app/(auth)/login.tsx` - Login screen
- `app/(auth)/register.tsx` - Registration screen
- `stores/authStore.ts` - Auth state management

### 👤 User Module
- `app/(tabs-user)/home.tsx` - Main dashboard
- `app/(tabs-user)/map.tsx` - Smart bins map
- `app/(tabs-user)/history.tsx` - Request history
- `app/(tabs-user)/profile.tsx` - User profile
- `app/(tabs-user)/RequestPickupModal.tsx` - Pickup form

### 🚛 Collector Module
- `app/(tabs-collector)/dashboard.tsx` - Task management
- `app/(tabs-collector)/route.tsx` - Navigation map
- `app/(tabs-collector)/completed.tsx` - Task history
- `app/(tabs-collector)/profile.tsx` - Collector profile

### 🗃️ State Management
- `stores/authStore.ts` - User authentication
- `stores/binStore.ts` - Smart bin data
- `stores/taskStore.ts` - Tasks & requests

### 🧩 Reusable Components
- `components/Button.tsx` - Button variants
- `components/Card.tsx` - Card container
- `components/Input.tsx` - Form input
- `components/MapViewWrapper.tsx` - Map integration
- `components/BinMarkerCard.tsx` - Bin details
- `components/TaskCard.tsx` - Task display

### 🤖 IoT System
- `utils/iotSimulation.ts` - Smart bin simulation
- Auto-starts on app launch
- Updates bins every 10 seconds
- Creates alerts at 90% fill level

## Color Codes

### Status Colors
- 🟢 **Green** - Bin <50% full, Low priority
- 🟡 **Yellow** - Bin 50-80% full, Medium priority
- 🔴 **Red** - Bin >90% full, High priority

### Theme Colors
```typescript
primary: '#10B981'    // Emerald green
danger: '#EF4444'     // Red
warning: '#F59E0B'    // Yellow/Orange
success: '#10B981'    // Green
secondary: '#6B7280'  // Gray
```

## Testing Workflows

### Test User Flow
1. Login as User (demo@bingo.com)
2. View home dashboard
3. Check nearby bins on map
4. Request a pickup:
   - Select waste type
   - Enter address
   - Set weight
   - Submit request
5. Check history for request status

### Test Collector Flow
1. Login as Collector (demo@bingo.com)
2. View dashboard with tasks
3. Wait for critical bin alerts (30-60 sec)
4. Accept a task from "New" tab
5. View route on Route screen
6. Complete task
7. Check Completed tab for stats

### Test IoT Alerts
1. Login as Collector
2. Go to Dashboard
3. Watch for critical alerts banner (red)
4. Bins reaching 90%+ auto-create tasks
5. Alerts show in real-time

## TypeScript Types

```typescript
// User roles
type UserRole = 'user' | 'collector'

// Waste types
type WasteType = 'organic' | 'recyclable' | 'hazardous' | 'general'

// Request status
type RequestStatus = 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled'

// Task status
type TaskStatus = 'new' | 'in-progress' | 'completed'

// Priority levels
type Priority = 'low' | 'medium' | 'high'
```

## Zustand Store API

### Auth Store
```typescript
const { user, isAuthenticated, login, logout, register } = useAuthStore()
```

### Bin Store
```typescript
const { bins, updateBin, getNearbyBins, getCriticalBins } = useBinStore()
```

### Task Store
```typescript
const { tasks, addTask, updateTask, getTasksByStatus } = useTaskStore()
```

## Common Commands

```powershell
# Clear cache and restart
npm start -- --clear

# Check for errors
npm run typecheck

# Format code (if configured)
npm run lint

# Build for production
expo build:android
expo build:ios
```

## Navigation Structure

```
/
├── (auth)
│   ├── login
│   └── register
├── (tabs-user)          [if role = 'user']
│   ├── home
│   ├── map
│   ├── history
│   └── profile
└── (tabs-collector)     [if role = 'collector']
    ├── dashboard
    ├── route
    ├── completed
    └── profile
```

## Environment Setup

### Required
- Node.js 18+
- npm or yarn
- Expo CLI

### Optional
- Google Maps API key (for full map features)
- Android Studio (for Android emulator)
- Xcode (for iOS simulator, macOS only)

## Troubleshooting

### App won't start
```powershell
rm -r node_modules
rm package-lock.json
npm install
```

### Map not showing
- Add Google Maps API key in `app.json`
- Enable location permissions on device

### TypeScript errors
- Check `tsconfig.json` configuration
- Ensure all type definitions are installed

### IoT not simulating
- Check console for errors
- Verify `iotService.start()` is called in `app/_layout.tsx`

## Performance Tips

- IoT simulation runs every 10 seconds (adjustable in `iotSimulation.ts`)
- Bins stored in Zustand for fast access
- AsyncStorage for persistence
- Maps use custom minimal style for performance

## Key Features Checklist

✅ Role-based authentication
✅ User pickup requests
✅ Collector task management
✅ Real-time smart bin monitoring
✅ Critical alerts (90%+ full)
✅ Interactive maps
✅ Request/task history
✅ Performance statistics
✅ Beautiful UI/UX
✅ TypeScript type safety

## Support Links

- **Expo Docs**: https://docs.expo.dev/
- **React Native**: https://reactnative.dev/
- **NativeWind**: https://www.nativewind.dev/
- **Zustand**: https://docs.pmnd.rs/zustand/
- **React Native Maps**: https://github.com/react-native-maps/react-native-maps

---

**Happy Coding!** 🎉🗑️
