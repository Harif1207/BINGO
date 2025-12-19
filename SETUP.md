# BinGo! Setup Instructions

## Prerequisites

- Node.js 18+ installed
- Expo CLI installed globally: `npm install -g expo-cli`
- For Android: Android Studio with Android SDK
- For iOS: Xcode (macOS only)
- Expo Go app on your mobile device (for testing)

## Installation Steps

### 1. Install Dependencies

```powershell
cd "c:\BinGo!"
npm install
```

### 2. Set Up Google Maps API Key (Optional but Recommended)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Maps SDK for Android and iOS
4. Create API credentials (API Key)
5. Update `app.json`:
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key

### 3. Start Development Server

```powershell
npm start
```

This will start the Expo development server. You'll see a QR code in the terminal.

### 4. Run on Device/Emulator

**Option A: Physical Device**
- Install Expo Go from App Store (iOS) or Play Store (Android)
- Scan the QR code from the terminal
- The app will load on your device

**Option B: Android Emulator**
```powershell
npm run android
```

**Option C: iOS Simulator (macOS only)**
```powershell
npm run ios
```

## Project Features

### User Module (Citizen)
- **Home**: Dashboard with quick stats and nearby smart bins
- **Map**: Interactive map showing all smart bins with color-coded fill levels
- **Request Pickup**: Modal to request waste collection
- **History**: View all past pickup requests
- **Profile**: User settings and statistics

### Collector Module (Driver)
- **Dashboard**: View new, in-progress, and completed tasks
- **Critical Alerts**: Priority notifications for bins ≥90% full
- **Route**: Map view with navigation to next pickup location
- **Completed**: History of completed tasks with performance stats
- **Profile**: Collector settings and performance metrics

### IoT Simulation
- Smart bins automatically update fill levels every 10 seconds
- Critical alerts (90%+ full) automatically create high-priority tasks
- Real-time updates across all screens

## Demo Credentials

**Quick Login:**
- Email: `demo@bingo.com`
- Password: `demo123`
- Role: Select either User or Collector

**Or create a new account** using the Register screen.

## Key Technologies Used

- **React Native + Expo**: Cross-platform mobile framework
- **TypeScript**: Type-safe JavaScript
- **Expo Router**: File-based navigation
- **NativeWind**: TailwindCSS for React Native
- **Zustand**: State management
- **react-native-maps**: Interactive maps
- **Lucide React Native**: Beautiful icons

## Troubleshooting

### Metro Bundler Issues
```powershell
npm start -- --clear
```

### Module Not Found Errors
```powershell
rm -r node_modules
npm install
```

### Android Build Issues
```powershell
cd android
./gradlew clean
cd ..
npm run android
```

## Project Structure

```
BinGo!
├── app/
│   ├── (auth)/           # Login/Register screens
│   ├── (tabs-user)/      # User module screens
│   ├── (tabs-collector)/ # Collector module screens
│   ├── _layout.tsx       # Root layout
│   └── index.tsx         # Entry point
├── components/           # Reusable UI components
├── stores/              # Zustand state stores
├── types/               # TypeScript type definitions
├── utils/               # Utilities & services
└── global.css           # Global styles

```

## Next Steps

1. ✅ Install dependencies
2. ✅ Add Google Maps API key (optional)
3. ✅ Start development server
4. ✅ Test on device/emulator
5. 🎉 Explore the app!

## Notes

- The app uses mock authentication (no real backend)
- IoT simulation runs automatically on app start
- Location permissions are required for maps functionality
- Smart bin data is simulated with mock locations (San Francisco area)

## Support

For issues or questions:
- Check Expo documentation: https://docs.expo.dev/
- React Native Maps: https://github.com/react-native-maps/react-native-maps
- NativeWind: https://www.nativewind.dev/

Happy coding! 🚀🗑️
