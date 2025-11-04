# Community Feature - Developer Quick Reference

## 🚀 Quick Start

### 1. Database Migration (First Time Only)
```bash
# Copy and run the SQL from: database/create_community_posts.sql
# In Supabase Dashboard → SQL Editor → Paste → Run
```

### 2. Verify Credentials
```env
EXPO_PUBLIC_SUPABASE_URL=https://pecqlvtdmhzfeewpaxhc.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Start the App
```bash
npm start
```

## 📱 Community Screen Location
**Path**: `app/(tabs)/community.tsx`

## 🔌 API Functions

### Posts

#### Fetch Posts
```typescript
const { data, error } = await fetchCommunityPosts(50);
// Returns: Array of CommunityPost objects with liked_by_user flag
```

#### Create Post
```typescript
const { data, error } = await createPost(caption, imageUrl?);
// Creates post for authenticated user
// Automatically pulls username from profiles table
```

#### Delete Post
```typescript
const { error } = await deletePost(postId);
// Only works for own posts (enforced by RLS)
```

### Likes

#### Like Post
```typescript
const { data, error } = await likePost(postId);
// Creates a like record and triggers likes_count increment
```

#### Unlike Post
```typescript
const { error } = await unlikePost(postId);
// Deletes the like record and triggers likes_count decrement
```

### Comments

#### Add Comment
```typescript
const { data, error } = await addComment(postId, commentText);
// Creates comment for authenticated user
```

#### Fetch Comments
```typescript
const { data, error } = await fetchPostComments(postId);
// Returns: Array of PostComment objects
```

#### Delete Comment
```typescript
const { error } = await deleteComment(commentId);
// Only works for own comments
```

## 🔄 Real-Time Subscriptions

### Subscribe to Posts
```typescript
const subscription = subscribeToPostsRealtime(
  (posts) => setPosts(posts),
  (error) => console.error(error)
);

// Cleanup
supabase.removeChannel(subscription);
```

### Subscribe to Comments
```typescript
const subscription = subscribeToCommentsRealtime(
  postId,
  (comments) => setComments(comments),
  (error) => console.error(error)
);

// Cleanup
supabase.removeChannel(subscription);
```

## 🎯 Common Patterns

### Load Posts on Component Mount
```typescript
useEffect(() => {
  loadPosts();
  
  const subscription = subscribeToPostsRealtime(
    (posts) => setPosts(posts),
    (error) => console.error(error)
  );

  return () => supabase.removeChannel(subscription);
}, []);
```

### Handle Like Toggle
```typescript
const toggleLike = async (post: CommunityPost) => {
  try {
    if (post.liked_by_user) {
      await unlikePost(post.id);
    } else {
      await likePost(post.id);
    }
    await loadPosts(); // Refresh to get updated count
  } catch (error) {
    Alert.alert('Error', 'Failed to update like');
  }
};
```

### Create Post Flow
```typescript
const handleCreatePost = async () => {
  try {
    setLoading(true);
    const { data, error } = await createPost(caption, imageUrl);
    if (error) throw error;
    
    // Reset state
    setCaption('');
    setImageUrl(null);
    setShowModal(false);
    
    // Refresh posts
    await loadPosts();
  } catch (error) {
    Alert.alert('Error', 'Failed to create post');
  } finally {
    setLoading(false);
  }
};
```

## 🔒 Security Notes

- Only authenticated users can create posts/comments
- Users can only modify their own posts/comments/likes
- All tables have RLS enabled
- Data is validated on client and server

## 🧪 Testing Tips

### Local Testing
1. Open app in iOS Simulator
2. Create a post
3. Open same app in Android Emulator
4. You should see the post appear in real-time

### Multiple Devices
1. Build to two physical devices
2. Both logged in with different accounts
3. Create post on one device
4. Should appear instantly on other device

## 📊 Performance Tips

- Limit fetches: Use pagination instead of loading all posts
- Cache posts locally: Use React state or async storage
- Optimize images: Compress before uploading
- Clean up subscriptions: Always unsubscribe on unmount

## 🐛 Debug Mode

Add logging to track real-time events:
```typescript
supabase
  .channel('community_posts')
  .on('postgres_changes', {event: '*', schema: 'public', table: 'community_posts'}, (payload) => {
    console.log('Real-time event:', payload.eventType, payload.new);
  })
  .subscribe();
```

## 📋 Checklist Before Production

- [ ] Run database migration
- [ ] Test on iOS and Android
- [ ] Test real-time with multiple devices
- [ ] Verify error handling
- [ ] Check image upload functionality
- [ ] Load test with dummy data
- [ ] Monitor Supabase logs for errors
- [ ] Test with slow network (DevTools)
- [ ] Verify user authentication flow
- [ ] Check RLS policies are working

## 🎨 UI/UX Enhancements Ideas

- [ ] Add image upload functionality
- [ ] Add reactions/emojis to posts
- [ ] Add follow/unfollow users
- [ ] Add user profiles
- [ ] Add search posts by caption
- [ ] Add filter by category
- [ ] Add share post functionality
- [ ] Add save/bookmark posts
- [ ] Add post notifications
- [ ] Add story feature

## 🔗 Useful Links

- **Supabase Docs**: https://supabase.com/docs
- **React Native**: https://reactnative.dev
- **Expo**: https://expo.dev
- **TypeScript**: https://www.typescriptlang.org/docs/

## 📝 Type Definitions

```typescript
interface CommunityPost {
  id: string;
  user_id: string;
  username: string;
  user_avatar?: string;
  caption: string;
  image_url?: string;
  likes_count: number;
  created_at: string;
  updated_at: string;
  liked_by_user?: boolean;
  comments_count?: number;
}

interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  username: string;
  comment_text: string;
  created_at: string;
}
```

---
**Keep this file handy for quick reference during development!**
