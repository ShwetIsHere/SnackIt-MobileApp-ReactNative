# SnackIt Real-Time Community Feature - Setup Guide

## 📋 Overview
This guide explains how to set up and use the real-time community feature in SnackIt. Users can create posts, like posts, and comment on community posts in real-time.

## 🔧 Setup Instructions

### 1. Environment Variables
Your `.env.local` file has been configured with your Supabase credentials:
```
EXPO_PUBLIC_SUPABASE_URL=https://pecqlvtdmhzfeewpaxhc.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Database Setup
Run the SQL migration to create the necessary tables:

**Location**: `/database/create_community_posts.sql`

Steps:
1. Go to your Supabase dashboard
2. Navigate to the SQL Editor
3. Create a new query
4. Copy and paste the contents of `create_community_posts.sql`
5. Run the query

**Tables Created**:
- `community_posts` - Stores user posts
- `post_likes` - Stores like relationships
- `post_comments` - Stores comments on posts

### 3. Key Features Implemented

#### **Real-Time Posts**
- Users can create posts with captions and optional images
- Posts appear instantly across all connected clients
- Posts are automatically fetched and updated in real-time

#### **Like System**
- Users can like/unlike posts
- Like count updates in real-time
- Tracks which user liked which post

#### **Commenting System**
- Users can comment on posts
- Comments appear in real-time
- Comments display username and timestamp

#### **User Authentication**
- Only authenticated users can create posts
- User data (username, avatar) is pulled from the profiles table
- Each post is tied to the authenticated user

## 📁 File Structure

```
utils/
├── community.ts          # Community utility functions
├── supabase.ts          # Supabase client initialization
└── ...

database/
├── schema.sql           # Main database schema
├── create_community_posts.sql  # Community posts schema
└── ...

app/(tabs)/
├── community.tsx        # Community screen component
└── ...

contexts/
└── AuthContext.tsx      # Authentication context
```

## 🚀 Usage

### Create a Post
```typescript
import { createPost } from '../../utils/community';

const { data, error } = await createPost(caption, imageUrl);
```

### Fetch Posts
```typescript
import { fetchCommunityPosts } from '../../utils/community';

const { data: posts, error } = await fetchCommunityPosts(limit);
```

### Like a Post
```typescript
import { likePost, unlikePost } from '../../utils/community';

await likePost(postId);
await unlikePost(postId);
```

### Add Comment
```typescript
import { addComment } from '../../utils/community';

const { data, error } = await addComment(postId, commentText);
```

### Subscribe to Real-Time Updates
```typescript
import { subscribeToPostsRealtime } from '../../utils/community';

const subscription = subscribeToPostsRealtime(
  (posts) => {
    // Handle updated posts
  },
  (error) => {
    console.error('Subscription error:', error);
  }
);

// Cleanup
supabase.removeChannel(subscription);
```

## 🔐 Security (Row Level Security)

All tables have Row Level Security (RLS) enabled:

- **community_posts**: Public read, authenticated write (own posts only)
- **post_likes**: Public read, authenticated write/delete (own likes only)
- **post_comments**: Public read, authenticated write/delete (own comments only)

This ensures users can only modify their own data.

## 🎨 UI Components

### Community Screen Features
- **Header**: Title + Create Post button
- **Post Feed**: Scrollable list of all community posts
- **Post Actions**: Like and comment buttons
- **Create Post Modal**: Text input for creating new posts
- **Comments Modal**: View and add comments to posts

### Styling
- Dark theme (black background, green accents)
- Responsive layout using Tailwind CSS
- Icons from Expo Vector Icons

## 🧪 Testing

### Manual Testing Steps
1. **Create Post**: Tap "+ Post" button, enter caption, tap Post
2. **Like Post**: Tap heart icon on any post
3. **Comment**: Tap comment icon, enter comment, tap send
4. **Real-Time**: Open the app in multiple devices to see real-time updates
5. **Delete**: Swipe left on your own post or tap delete icon

### Expected Behavior
- Posts load within 2-3 seconds
- Likes update instantly (real-time)
- Comments appear without page refresh
- UI shows loading states during operations
- Error alerts display if operations fail

## 🐛 Troubleshooting

### Posts Not Loading
- Check internet connection
- Verify Supabase credentials in `.env.local`
- Check browser console for errors
- Ensure database tables are created

### Real-Time Updates Not Working
- Verify WebSocket connection is enabled in Supabase
- Check that subscriptions are properly cleaned up
- Ensure user is authenticated

### Cannot Create Post
- Verify user is logged in (check AuthContext)
- Ensure user has a profile in the profiles table
- Check that user_id matches auth.users table

### Images Not Displaying
- Verify image URL is accessible
- Check that CORS is enabled in Supabase storage

## 📦 Dependencies

The following packages are already installed:
- `@supabase/supabase-js` - Supabase client
- `react-native` - UI framework
- `expo-icons` - Icon library
- `nativewind` - Tailwind CSS for React Native

## 🔄 Real-Time Features

### WebSocket Connection
- Automatically connects when component mounts
- Subscribes to `community_posts` channel
- Unsubscribes when component unmounts

### Realtime Events
- `INSERT`: New post created
- `UPDATE`: Post updated (likes count)
- `DELETE`: Post deleted

## 📝 Database Schema Reference

### community_posts Table
```sql
- id (UUID, PK)
- user_id (UUID, FK to auth.users)
- username (TEXT)
- user_avatar (TEXT)
- caption (TEXT)
- image_url (TEXT)
- likes_count (INTEGER)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

### post_likes Table
```sql
- id (UUID, PK)
- post_id (UUID, FK)
- user_id (UUID, FK)
- created_at (TIMESTAMPTZ)
- UNIQUE(post_id, user_id)
```

### post_comments Table
```sql
- id (UUID, PK)
- post_id (UUID, FK)
- user_id (UUID, FK)
- username (TEXT)
- comment_text (TEXT)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

## 🎯 Next Steps

1. Run the database migration
2. Test with sample posts
3. Deploy to production
4. Monitor performance and user engagement

## ❓ FAQ

**Q: Can users edit their posts?**
A: Currently, only delete is supported. You can add edit functionality by updating the post and triggering an UPDATE event.

**Q: How many posts are loaded at once?**
A: Default is 50 posts. You can change this in the `fetchCommunityPosts(limit)` function.

**Q: Is there a limit on caption length?**
A: Yes, 500 characters maximum.

**Q: How are likes counted?**
A: Likes are counted via triggers that automatically update the `likes_count` field when records are added/deleted from `post_likes`.

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Supabase documentation: https://supabase.com/docs
3. Check React Native documentation: https://reactnative.dev

---
**Last Updated**: October 27, 2025
**Supabase Project**: pecqlvtdmhzfeewpaxhc
