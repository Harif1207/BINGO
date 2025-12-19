# 🗺️ BinGo! Visual Guide & User Flows

## 📱 Application Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    BinGo! Application                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Splash Screen   │
                    │   (Auto-start    │
                    │  IoT Simulation) │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Check Auth      │
                    │  (AsyncStorage)  │
                    └──────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
        ┌──────────────┐           ┌──────────────┐
        │ Not Logged   │           │   Logged In  │
        │      In      │           │              │
        └──────────────┘           └──────────────┘
                │                           │
                ▼                           │
        ┌──────────────┐                   │
        │ Login/       │                   │
        │ Register     │                   │
        │ Screen       │                   │
        └──────────────┘                   │
                │                           │
                │    [Login Success]        │
                └───────────┬───────────────┘
                            ▼
                ┌───────────────────────┐
                │   Role Detection      │
                └───────────────────────┘
                            │
        ┌───────────────────┴───────────────────┐
        ▼                                       ▼
┌───────────────┐                     ┌───────────────┐
│  USER MODULE  │                     │   COLLECTOR   │
│               │                     │    MODULE     │
└───────────────┘                     └───────────────┘
        │                                       │
        ▼                                       ▼
[Bottom Tabs]                           [Bottom Tabs]
┌──────────┐                           ┌──────────┐
│  Home    │                           │Dashboard │
│  Map     │                           │  Route   │
│ History  │                           │Completed │
│ Profile  │                           │ Profile  │
└──────────┘                           └──────────┘
```

## 🔄 User Journey - Citizen (User Role)

```
1. LOGIN/REGISTER
   └─► Select "Citizen" role
       └─► Enter credentials
           └─► Login Success
               │
2. HOME DASHBOARD
   │  ├─► View active requests count
   │  ├─► View total waste collected
   │  ├─► See nearby smart bins preview
   │  └─► View environmental impact
   │
   ├─► TAP "Request Pickup" Button
   │   │
   │   └─► PICKUP REQUEST MODAL
   │       ├─► Select Waste Type
   │       │   • Organic (🥬)
   │       │   • Recyclable (♻️)
   │       │   • Hazardous (⚠️)
   │       │   • General (🗑️)
   │       ├─► Enter Pickup Address
   │       ├─► Enter Estimated Weight
   │       ├─► (Optional) Add Photo
   │       └─► SUBMIT
   │           ├─► "Finding Collector..." animation
   │           └─► Request Created ✓
   │               └─► Task added to Collector Dashboard
   │
3. MAP VIEW
   │  ├─► See all smart bins on map
   │  ├─► Color-coded by fill level:
   │  │   • Green (<50%)
   │  │   • Yellow (50-80%)
   │  │   • Red (>90%)
   │  └─► Tap marker to view bin details
   │
4. HISTORY
   │  └─► View all pickup requests
   │      ├─► Pending (🟡)
   │      ├─► Assigned (🔵)
   │      ├─► Completed (🟢)
   │      └─► Cancelled (🔴)
   │
5. PROFILE
    └─► View stats & settings
        └─► Logout
```

## 🚛 User Journey - Collector (Driver Role)

```
1. LOGIN/REGISTER
   └─► Select "Collector" role
       └─► Enter credentials
           └─► Login Success
               │
2. DASHBOARD
   │  ┌─────────────────────────────────┐
   │  │  CRITICAL ALERTS (If any)       │
   │  │  🚨 Bins at 90%+ full           │
   │  │  • Auto-generated high priority │
   │  └─────────────────────────────────┘
   │
   │  ┌─────────────────────────────────┐
   │  │  TASK TABS                      │
   │  ├─► NEW                           │
   │  │   ├─► User pickup requests      │
   │  │   ├─► Smart bin alerts          │
   │  │   └─► [ACCEPT TASK] Button      │
   │  │       └─► Moves to "In Progress"│
   │  │                                  │
   │  ├─► IN PROGRESS                   │
   │  │   ├─► Active tasks              │
   │  │   └─► [COMPLETE TASK] Button    │
   │  │       └─► Moves to "Completed"  │
   │  │                                  │
   │  └─► COMPLETED                     │
   │      └─► Task history              │
   └─────────────────────────────────────┘
   │
3. ROUTE VIEW
   │  ├─► See all active tasks on map
   │  ├─► Next Stop Card:
   │  │   ├─► Address
   │  │   ├─► Distance (km)
   │  │   ├─► Estimated time (min)
   │  │   └─► Priority indicator
   │  └─► [START NAVIGATION] Button
   │      └─► Opens external navigation
   │
4. COMPLETED
   │  ├─► Performance Stats
   │  │   ├─► Total Collections
   │  │   └─► Total Waste Collected (kg)
   │  └─► Completed Task List
   │
5. PROFILE
    └─► View stats & settings
        └─► Logout
```

## 🤖 IoT Simulation Flow

```
┌──────────────────────────────────────────────┐
│  App Launches → IoT Service Starts          │
└──────────────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────┐
│  Initialize 5 Smart Bins                     │
│  • Market St (45% full)                      │
│  • Mission St (75% full)                     │
│  • Folsom St (92% full) → CRITICAL!          │
│  • Howard St (30% full)                      │
│  • Valencia St (88% full)                    │
└──────────────────────────────────────────────┘
                    │
                    ▼
        ┌──────────────────────┐
        │  Every 10 seconds:   │
        └──────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────┐
│  1. Random increase (0-5%) to each bin       │
│  2. Update bin fill level                    │
│  3. Check if crossed 90% threshold           │
└──────────────────────────────────────────────┘
                    │
                    ├─► If < 90%: Continue
                    │
                    └─► If ≥ 90%:
                        │
                        ▼
        ┌─────────────────────────────┐
        │  CREATE PRIORITY ALERT       │
        │  • Type: Smart Bin Alert     │
        │  • Priority: HIGH            │
        │  • Status: NEW               │
        │  • Show in Collector         │
        │    Dashboard                 │
        └─────────────────────────────┘
                        │
                        ▼
        ┌─────────────────────────────┐
        │  Collector Accepts Task      │
        │  → Status: IN PROGRESS       │
        └─────────────────────────────┘
                        │
                        ▼
        ┌─────────────────────────────┐
        │  Collector Completes Task    │
        │  → Bin emptied (0%)          │
        │  → Status: COMPLETED         │
        └─────────────────────────────┘
```

## 📊 Data Flow Architecture

```
┌─────────────────────────────────────────────────────┐
│                    USER ACTIONS                      │
└─────────────────────────────────────────────────────┘
        │                           │
        │                           │
        ▼                           ▼
┌──────────────┐           ┌──────────────┐
│   UI Layer   │           │   UI Layer   │
│  (Screens)   │           │  (Screens)   │
└──────────────┘           └──────────────┘
        │                           │
        │                           │
        ▼                           ▼
┌──────────────────────────────────────────┐
│         ZUSTAND STATE STORES             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │  Auth    │ │   Bin    │ │   Task   ││
│  │  Store   │ │  Store   │ │  Store   ││
│  └──────────┘ └──────────┘ └──────────┘│
└──────────────────────────────────────────┘
        │                           │
        │                           │
        ▼                           ▼
┌──────────────┐           ┌──────────────┐
│ AsyncStorage │           │     IoT      │
│ (Persist)    │           │  Simulation  │
└──────────────┘           └──────────────┘
```

## 🎨 Component Hierarchy

```
App (_layout.tsx)
│
├── Auth Flow
│   ├── Login Screen
│   │   ├── Input (Email)
│   │   ├── Input (Password)
│   │   ├── Button (Login)
│   │   └── Role Selection Cards
│   │
│   └── Register Screen
│       ├── Input (Name, Email, Password)
│       ├── Button (Register)
│       └── Role Selection Cards
│
├── User Module (tabs-user)
│   ├── Home
│   │   ├── Card (Stats)
│   │   ├── Card (Nearby Bins)
│   │   └── RequestPickupModal
│   │       ├── Input (Address, Weight)
│   │       ├── Waste Type Cards
│   │       └── Button (Submit)
│   │
│   ├── Map
│   │   ├── MapViewWrapper
│   │   │   └── Markers (Smart Bins)
│   │   └── BinMarkerCard (Selected)
│   │
│   ├── History
│   │   └── Cards (Request List)
│   │
│   └── Profile
│       ├── Card (Stats)
│       └── Button (Logout)
│
└── Collector Module (tabs-collector)
    ├── Dashboard
    │   ├── Card (Critical Alerts)
    │   ├── Tab Navigation
    │   ├── TaskCard (List)
    │   └── Button (Accept/Complete)
    │
    ├── Route
    │   ├── MapViewWrapper
    │   │   └── Markers (Tasks)
    │   └── Card (Next Stop Info)
    │
    ├── Completed
    │   ├── Card (Performance Stats)
    │   └── TaskCard (List)
    │
    └── Profile
        ├── Card (Stats)
        └── Button (Logout)
```

## 🎯 Screen Features Matrix

| Screen | Authentication | Map | Forms | Lists | Real-time |
|--------|---------------|-----|-------|-------|-----------|
| Login | ✅ | ❌ | ✅ | ❌ | ❌ |
| Register | ✅ | ❌ | ✅ | ❌ | ❌ |
| User Home | ❌ | ❌ | ❌ | ✅ | ✅ |
| User Map | ❌ | ✅ | ❌ | ❌ | ✅ |
| User History | ❌ | ❌ | ❌ | ✅ | ❌ |
| User Profile | ❌ | ❌ | ❌ | ❌ | ❌ |
| Collector Dashboard | ❌ | ❌ | ❌ | ✅ | ✅ |
| Collector Route | ❌ | ✅ | ❌ | ❌ | ✅ |
| Collector Completed | ❌ | ❌ | ❌ | ✅ | ❌ |
| Collector Profile | ❌ | ❌ | ❌ | ❌ | ❌ |

## 📱 Screen Mockup Descriptions

### Login Screen
```
┌─────────────────────┐
│   🗑️ BinGo!        │
│   Smart Waste Mgmt  │
├─────────────────────┤
│  Welcome Back       │
│  Sign in to cont... │
│                     │
│  I am a:            │
│  [Citizen][Collect.]│
│                     │
│  📧 Email           │
│  [_____________]    │
│                     │
│  🔒 Password        │
│  [_____________]    │
│                     │
│  [  Sign In  ]      │
│                     │
│  Don't have account?│
│  Register           │
└─────────────────────┘
```

### User Home Dashboard
```
┌─────────────────────┐
│ Welcome, John       │
│ [🔔]                │
│                     │
│ [2] Active          │
│     Requests        │
│ [15kg] Waste        │
│        Collected    │
├─────────────────────┤
│ [Request Pickup]    │
│      [+]            │
├─────────────────────┤
│ Nearby Smart Bins   │
│ 📍 Market St  45%   │
│ ▓▓░░░░░░░░          │
│                     │
│ 📍 Mission St 75%   │
│ ▓▓▓▓▓▓▓░░░          │
│                     │
│ [View Map →]        │
├─────────────────────┤
│ Your Impact 🏆      │
│ 15kg collected      │
│ +15% this month     │
└─────────────────────┘
```

### Collector Dashboard
```
┌─────────────────────┐
│ Welcome, Driver     │
│ [New][Active][Done] │
├─────────────────────┤
│ 🚨 CRITICAL ALERT   │
│ 2 bins require      │
│ immediate attention │
│                     │
│ Folsom St - 92% 🔴  │
│ Valencia St - 88%🟡 │
├─────────────────────┤
│ 📍 Pickup Request   │
│ Market St           │
│ 5kg Recyclable      │
│ [HIGH] [NEW]        │
│ [Accept Task]       │
├─────────────────────┤
│ 🗑️ Smart Bin Alert │
│ Mission St          │
│ 95% Full - Urgent   │
│ [HIGH] [NEW]        │
│ [Accept Task]       │
└─────────────────────┘
```

---

**This visual guide helps understand the complete application flow!** 🎨📱
