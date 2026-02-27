# TripTogether Chat App

A production-ready React Native chat application built with Expo and Firebase.

## Features

- ✅ Phone number authentication with OTP
- ✅ Real-time messaging with Firebase Firestore
- ✅ User profiles
- ✅ Private and group chats (structure ready)
- ✅ Last message preview
- ✅ Timestamp and activity indicators
- ✅ Cross-platform (Android & iOS)

## Project Structure

```
TripTogether/
├── src/
│   ├── config/
│   │   └── firebase.ts                 # Firebase configuration
│   ├── navigation/
│   │   ├── RootNavigator.tsx          # Main navigation logic
│   │   ├── AuthNavigator.tsx          # Authentication stack
│   │   └── MainNavigator.tsx          # Main app stack
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── PhoneScreen.tsx        # Phone number entry
│   │   │   ├── OtpScreen.tsx          # OTP verification
│   │   │   └── ProfileSetupScreen.tsx # User profile setup
│   │   └── chat/
│   │       ├── ChatListScreen.tsx     # Chat list view
│   │       └── ChatScreen.tsx         # Individual chat view
│   ├── services/
│   │   ├── authService.ts            # Auth operations
│   │   ├── chatService.ts            # Chat operations
│   │   └── messageService.ts         # Message operations
│   ├── context/
│   │   └── AuthContext.tsx           # Authentication state
│   ├── types/
│   │   ├── User.ts
│   │   ├── Chat.ts
│   │   └── Message.ts
│   └── utils/
│       └── formatTime.ts             # Time formatting utilities
├── App.tsx                            # Main app component
├── app.json                          # Expo configuration
├── package.json                      # Dependencies
└── tsconfig.json                     # TypeScript configuration
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Firebase project

## Installation

### 1. Setup Node Modules

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable:
   - Authentication → Phone
   - Cloud Firestore
   - Cloud Storage
   - Cloud Messaging

4. Copy your Firebase config and create `.env` file:

```bash
cp .env.example .env
```

Then fill in your Firebase credentials in `.env`:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3. Setup Firestore Rules

Go to Firestore → Rules and replace with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /chats/{chatId} {
      allow read, write: if request.auth != null &&
        request.auth.uid in resource.data.members;

      match /messages/{messageId} {
        allow read, write: if request.auth != null &&
          request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.members;
      }
    }
  }
}
```

## Running the App

### Start Development Server

```bash
npm start
```

### Run on Android

```bash
npm run android
```

### Run on iOS

```bash
npm run ios
```

### Run on Web

```bash
npm run web
```

## Project Architecture

### Authentication Flow

```
PhoneScreen → OtpScreen → ProfileSetupScreen → ChatListScreen
```

### Data Model

#### Users Collection
```
users/{userId}
  ├── uid: string
  ├── name: string
  ├── phone: string
  ├── photoURL?: string
  ├── createdAt: Date
  ├── lastSeen?: Date
  └── status?: "online" | "offline"
```

#### Chats Collection
```
chats/{chatId}
  ├── type: "private" | "group"
  ├── members: string[]
  ├── groupName?: string
  ├── groupPhoto?: string
  ├── createdAt: Date
  ├── lastMessage?: string
  ├── lastMessageTime?: Date
  └── lastMessageSenderId?: string
```

#### Messages Subcollection
```
chats/{chatId}/messages/{messageId}
  ├── text: string
  ├── senderId: string
  ├── senderName: string
  ├── createdAt: Date
  ├── type: "text" | "image" | "video"
  └── seenBy: string[]
```

## Development Notes

### Adding Features

1. **New Services**: Add to `src/services/`
2. **New Screens**: Add to appropriate folder in `src/screens/`
3. **Type Definitions**: Add to `src/types/`
4. **Utilities**: Add to `src/utils/`

### Error Handling

All services include try-catch blocks with proper error logging. Check console for debugging.

### Testing

To test with phone auth, add test numbers in Firebase Console:
- Authentication → Phone → Add testing phone number

## Next Steps

After basic chat is working:

1. **Read Receipts** - Track message status
2. **Typing Indicators** - Show when user is typing
3. **Media Upload** - Images and videos
4. **Push Notifications** - Firebase Cloud Messaging
5. **User Presence** - Online/offline status
6. **Group Chat** - Create and manage groups
7. **Message Search** - Search message history
8. **Message Reactions** - Add emoji reactions

## Production Deployment

### Android APK/AAB

```bash
eas build --platform android
```

### iOS App

```bash
eas build --platform ios
```

See [Expo Documentation](https://docs.expo.dev/) for detailed deployment guide.

## Troubleshooting

### Firebase Authentication Issues

- Ensure phone number format: `+1234567890`
- Check Firebase Console for enabled Phone Auth
- Verify reCAPTCHA is properly configured

### Real-time Updates Not Working

- Check Firestore rules
- Verify user UID in chat members array
- Check browser console for errors

### Build Issues

- Clear cache: `expo prebuild --clean`
- Delete `node_modules` and reinstall
- Check Node version (should be v18+)

## Performance Optimization

- Messages are paginated (load 20 at a time)
- Real-time subscriptions unsubscribe on unmount
- Images are optimized before upload
- Firestore indexes created automatically

## License

MIT

## Support

For issues and questions, check:
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Docs](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
