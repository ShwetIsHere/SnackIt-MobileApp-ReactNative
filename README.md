# 🍳 SnackIt - Smart Food Management & Recipe Discovery App

[![React Native](https://img.shields.io/badge/React_Native-0.81.4-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54.0.13-black.svg)](https://expo.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-2.38.4-green.svg)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue.svg)](https://www.typescriptlang.org/)

A comprehensive mobile application for managing groceries, discovering recipes, meal planning, and building a food-loving community. Powered by AI and real-time social features.

---

## 📱 Features

### 🏠 Home Screen
- **Quick Actions Dashboard**: Access all features with beautiful gradient cards
- **Pantry Overview**: See available items at a glance
- **Recent Recipes**: Quick access to popular and recent recipes
- **Personalized Recommendations**: AI-powered recipe suggestions based on your pantry

### 🛒 Grocery Management
- **Smart Inventory**: Add, edit, and manage grocery items
- **Barcode Scanning**: Quickly add items using barcode scanner
- **Expiry Tracking**: Monitor expiration dates to reduce food waste
- **Category Organization**: Organize items by categories (Vegetables, Fruits, Dairy, Meat, etc.)
- **Quantity Management**: Track quantities with multiple units (kg, g, l, ml, piece)
- **Smart Search**: Find items quickly with real-time search

### 👨‍🍳 Recipe Features
- **AI Recipe Generator**: Get 10 diverse recipes from Google Gemini AI
- **Ingredient-Based Search**: Generate recipes using available ingredients
- **Progressive Loading**: Recipes appear one by one as they're fetched
- **Detailed Instructions**: Step-by-step cooking guidance with timing
- **Nutrition Information**: Calorie and nutrient tracking
- **Multiple Cuisines**: Italian, Indian, Asian, American, Mexican, and more
- **Difficulty Levels**: Easy, Medium, Hard recipes
- **Cooking Time**: Filter by preparation time
- **Instant Recipes**: Quick fallback recipes when API is unavailable

### 👥 Community Features
- **Social Feed**: Share food photos and videos with the community
- **General & Following Tabs**: Toggle between all posts and posts from people you follow
- **Media Upload**: Share photos and videos (10MB limit for photos, 100MB for videos)
- **Post Interaction**: Like, comment, and engage with community posts
- **User Profiles**: View other users' profiles with their posts
- **Follow System**: 
  - Follow/Unfollow other food enthusiasts
  - Real-time follower/following counts
  - Unfollow confirmation dialog
  - Progressive button states (Follow → Following → Unfollow)
- **Post Detail View**: Full-screen post viewing with interactions
- **Real-time Updates**: Live updates for likes, comments, and follows
- **Grid View**: Instagram-style photo grid on profiles

### 📅 Meal Planning
- **Weekly Planner**: Plan meals for breakfast, lunch, dinner, and snacks
- **Drag & Drop**: Easy meal assignment
- **Recipe Integration**: Link recipes to specific meals
- **Calendar View**: Visualize your weekly meal plan

### 🛍️ Shopping List
- **Smart List**: Auto-generated from recipes and pantry needs
- **Category Grouping**: Organized by grocery sections
- **Check-off Items**: Mark items as purchased
- **Quantity Tracking**: Know exactly what to buy

### 👤 Profile & Settings
- **User Profile**: Manage your account information
- **Dietary Preferences**: Set diet type, allergies, dislikes
- **Preferred Cuisines**: Customize recipe recommendations
- **Avatar Customization**: Personalize your profile
- **Remember Me**: Stay logged in across sessions
- **Profile Statistics**: View post count, followers, and following

### 🔐 Authentication
- **Secure Login**: Email and password authentication via Supabase
- **Sign Up**: Quick account creation
- **Remember Me**: Optional auto-login feature
- **Profile Auto-Creation**: Automatic profile setup for new users
- **Session Management**: Secure token-based authentication

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Expo CLI** - Install globally: `npm install -g expo-cli`
- **Android Studio** (for Android) or **Xcode** (for iOS)
- **Expo Go App** (for testing on physical device)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SnackIt-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up Supabase**
   
   Create a Supabase project at [supabase.com](https://supabase.com)
   
   - Create a new project
   - Go to Project Settings → API
   - Copy your `Project URL` and `anon public` key

4. **Configure Environment Variables**
   
   Create a `.env` file in the root directory:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Set up Database**
   
   Run the SQL setup file in your Supabase SQL Editor:
   - Go to Supabase Dashboard → SQL Editor
   - Copy and paste the contents of `database/setup.sql`
   - Click "Run" to execute all queries

6. **Configure Storage Bucket**
   
   In Supabase Dashboard:
   - Go to Storage
   - The `community-media` bucket will be created automatically via SQL
   - Verify the bucket is public and policies are set

7. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

8. **Run on your device**
   - Scan the QR code with Expo Go (Android) or Camera (iOS)
   - Or press `a` for Android emulator
   - Or press `i` for iOS simulator

---

## 📦 Project Structure

```
SnackIt/
├── app/                          # Main application screens
│   ├── (auth)/                   # Authentication screens
│   │   ├── login.tsx            # Login screen
│   │   └── signup.tsx           # Sign up screen
│   ├── (tabs)/                   # Bottom tab navigation
│   │   ├── index.tsx            # Home screen
│   │   ├── groceries.tsx        # Grocery management
│   │   ├── recipes.tsx          # Recipe discovery
│   │   ├── community.tsx        # Social community feed
│   │   └── profile.tsx          # User profile
│   ├── _layout.tsx              # Root layout
│   ├── barcode-scanner.tsx      # Barcode scanning
│   ├── details.tsx              # Grocery item details
│   ├── edit-profile.tsx         # Profile editing
│   ├── post-detail.tsx          # Post detail view
│   ├── recipe-detail.tsx        # Recipe detail view
│   └── user-profile.tsx         # Other user profiles
├── components/                   # Reusable components
│   ├── Button.tsx
│   ├── Container.tsx
│   └── ...
├── contexts/                     # React contexts
│   └── AuthContext.tsx          # Authentication state
├── utils/                        # Utility functions
│   ├── supabase.ts              # Supabase client
│   ├── community.ts             # Community API functions
│   └── ...
├── database/                     # Database setup
│   └── setup.sql                # Complete database schema
├── types/                        # TypeScript type definitions
│   └── index.ts
├── assets/                       # Static assets
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🔧 Configuration

### Supabase Setup

The app uses Supabase for:
- **Authentication**: User sign up and login
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Storage**: Media file storage for community posts
- **Real-time**: Live updates for social features

### API Keys

The app uses Google Gemini AI for recipe generation:
- **API Key**: Already configured in `app/(tabs)/recipes.tsx`
- **Model**: `gemini-flash-latest`
- **Endpoint**: Google Generative Language API

---

## 🎨 Technologies Used

### Frontend
- **React Native 0.81.4**: Mobile app framework
- **Expo 54.0.13**: Development platform
- **TypeScript 5.9.2**: Type-safe JavaScript
- **NativeWind 4.1.21**: Tailwind CSS for React Native
- **Expo Router 6.0.12**: File-based routing

### Backend
- **Supabase 2.38.4**: Backend as a Service
  - PostgreSQL database
  - Authentication
  - Storage
  - Real-time subscriptions

### AI & APIs
- **Google Gemini AI**: Recipe generation
- **Expo Barcode Scanner**: Product scanning
- **Expo Camera**: Photo/video capture
- **Expo Image Picker**: Media selection

### UI Components
- **@expo/vector-icons**: Icon library (Ionicons)
- **React Native Gesture Handler**: Touch interactions
- **React Native Reanimated**: Smooth animations
- **React Native AV**: Video playback

---

## 📸 Screenshots

### Home Screen
Quick access to all features with beautiful gradient cards and recent recipes.

### Grocery Management
Track your pantry items with expiry dates, categories, and quantities.

### Recipe Discovery
Get AI-generated recipes based on your available ingredients with progressive loading.

### Community Feed
Share food photos and videos, follow other users, and engage with the community.

### User Profile
View profile statistics, posts in grid view, and manage follow relationships.

---

## 🔐 Security Features

- **Row Level Security (RLS)**: Database-level security policies
- **Authentication Required**: All write operations require authentication
- **User Isolation**: Users can only modify their own data
- **Secure Storage**: Media files with access control
- **Token-based Auth**: Secure session management
- **Input Validation**: Client and server-side validation

---

## 🐛 Troubleshooting

### Common Issues

**1. Metro Bundler Errors**
```bash
# Clear cache and restart
expo start -c
```

**2. Supabase Connection Issues**
- Verify your `.env` file has correct credentials
- Check Supabase project status
- Ensure RLS policies are set correctly

**3. Image Upload Fails**
- Check Supabase Storage bucket exists
- Verify storage policies are correct
- Ensure file size is within limits (10MB photos, 100MB videos)

**4. Recipe API Rate Limits**
- The app uses fallback recipes when API fails
- No action needed - fallbacks work automatically

**5. Real-time Updates Not Working**
- Restart the app
- Check Supabase Realtime is enabled in project settings
- Verify network connection

---

## 📱 Building for Production

### Android APK

```bash
# Configure Android build
eas build --platform android

# Or build locally
expo prebuild
cd android
./gradlew assembleRelease
```

### iOS App

```bash
# Configure iOS build
eas build --platform ios

# Or build locally
expo prebuild
cd ios
xcodebuild archive
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**SnackIt Development Team**

---

## 🙏 Acknowledgments

- **Supabase** for the amazing backend platform
- **Expo** for the development framework
- **Google Gemini AI** for recipe generation
- **React Native Community** for excellent packages
- **Unsplash** for food images

---

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

## 🔄 Version History

### v1.0.0 (Current)
- ✅ Complete grocery management system
- ✅ AI-powered recipe generator (10 recipes per search)
- ✅ Progressive recipe loading
- ✅ Social community features
- ✅ Follow/unfollow system with real-time updates
- ✅ Media upload (photos & videos)
- ✅ Post interactions (likes, comments)
- ✅ User profiles with statistics
- ✅ Remember me functionality
- ✅ Barcode scanning
- ✅ Meal planning
- ✅ Shopping list

---

**Made with ❤️ and 🍕**
