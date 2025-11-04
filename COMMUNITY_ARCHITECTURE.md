# Real-Time Community Feature Architecture

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                    (React Native + Expo)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Community Screen (app/(tabs)/community.tsx)           │  │
│  │  ├─ Posts Feed (List/Scroll)                          │  │
│  │  ├─ Create Post Modal                                 │  │
│  │  ├─ Comments Modal                                    │  │
│  │  ├─ Like/Unlike Functionality                         │  │
│  │  └─ Delete Post/Comment                               │  │
│  └─────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Community Utilities (utils/community.ts)              │  │
│  │  ├─ fetchCommunityPosts()                             │  │
│  │  ├─ createPost()                                      │  │
│  │  ├─ likePost() / unlikePost()                        │  │
│  │  ├─ addComment() / fetchPostComments()               │  │
│  │  └─ subscribeToPostsRealtime()                        │  │
│  └─────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Supabase Client (utils/supabase.ts)                   │  │
│  │  ├─ Authentication                                    │  │
│  │  ├─ Database Connection                               │  │
│  │  └─ Real-Time Subscriptions (WebSocket)              │  │
│  └─────────────────────────────────────────────────────────┘  │
│                              │                                  │
└──────────────────────────────┼──────────────────────────────────┘
                               │
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                      NETWORK LAYER                              │
│                    (HTTP + WebSocket)                           │
├──────────────────────────────────────────────────────────────────┤
│  ┌────────────────────┐        ┌──────────────────────────┐    │
│  │  REST API Calls    │        │  Real-Time WebSocket     │    │
│  ├────────────────────┤        ├──────────────────────────┤    │
│  │ POST /rpc/...     │        │ Subscribed Channels:    │    │
│  │ GET /rest/v1/...  │        │ - community_posts       │    │
│  │ DELETE /rest/v1...│        │ - post_comments         │    │
│  └────────────────────┘        └──────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
                               │
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                      SUPABASE BACKEND                            │
│                   (PostgreSQL + Real-time)                       │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Authentication Service                                │  │
│  │  ├─ User Login/Signup                                 │  │
│  │  ├─ Session Management                                │  │
│  │  └─ JWT Token Generation                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database                                   │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │  Profiles Table                                 │ │  │
│  │  │  ├─ id (UUID, PK)                              │ │  │
│  │  │  ├─ username (TEXT, UNIQUE)                    │ │  │
│  │  │  ├─ avatar_url (TEXT)                          │ │  │
│  │  │  └─ email (TEXT)                               │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │  Community Posts Table                          │ │  │
│  │  │  ├─ id (UUID, PK)                              │ │  │
│  │  │  ├─ user_id (UUID, FK → auth.users)            │ │  │
│  │  │  ├─ username (TEXT)                            │ │  │
│  │  │  ├─ user_avatar (TEXT)                         │ │  │
│  │  │  ├─ caption (TEXT)                             │ │  │
│  │  │  ├─ image_url (TEXT)                           │ │  │
│  │  │  ├─ likes_count (INTEGER)                      │ │  │
│  │  │  ├─ created_at (TIMESTAMPTZ)                   │ │  │
│  │  │  └─ updated_at (TIMESTAMPTZ)                   │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │  Post Likes Table (Junction)                    │ │  │
│  │  │  ├─ id (UUID, PK)                              │ │  │
│  │  │  ├─ post_id (UUID, FK)                         │ │  │
│  │  │  ├─ user_id (UUID, FK)                         │ │  │
│  │  │  ├─ created_at (TIMESTAMPTZ)                   │ │  │
│  │  │  └─ UNIQUE(post_id, user_id)                   │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │  Post Comments Table                            │ │  │
│  │  │  ├─ id (UUID, PK)                              │ │  │
│  │  │  ├─ post_id (UUID, FK)                         │ │  │
│  │  │  ├─ user_id (UUID, FK)                         │ │  │
│  │  │  ├─ username (TEXT)                            │ │  │
│  │  │  ├─ comment_text (TEXT)                        │ │  │
│  │  │  ├─ created_at (TIMESTAMPTZ)                   │ │  │
│  │  │  └─ updated_at (TIMESTAMPTZ)                   │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Database Triggers & Functions                         │  │
│  │  ├─ increment_post_likes()                            │  │
│  │  ├─ decrement_post_likes()                            │  │
│  │  ├─ update_updated_at_column()                        │  │
│  │  ├─ post_like_added (trigger)                         │  │
│  │  └─ post_like_removed (trigger)                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Row Level Security (RLS) Policies                     │  │
│  │  ├─ community_posts: Public read, AUTH write         │  │
│  │  ├─ post_likes: Public read, AUTH write/delete       │  │
│  │  ├─ post_comments: Public read, AUTH write/delete    │  │
│  │  └─ profiles: Each user reads/writes own             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Real-Time Engine (Postgres Changes)                  │  │
│  │  ├─ Monitors INSERT/UPDATE/DELETE                    │  │
│  │  ├─ Broadcasts changes via WebSocket                 │  │
│  │  ├─ Channels:                                         │  │
│  │  │  └─ community_posts (all changes)                │  │
│  │  │  └─ post_* (per-post subscriptions)              │  │
│  │  └─ Filters by RLS policies                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow Diagrams

### Create Post Flow
```
┌─────────────┐
│   User      │
│ (Tap Post)  │
└──────┬──────┘
       │
       ↓
┌─────────────────────────────┐
│ Community Screen            │
│ Show Create Post Modal      │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ User enters caption         │
│ Tap "Post" button           │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Validate input              │
│ ├─ Caption not empty?       │
│ └─ Length <= 500 chars?     │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ createPost()                │
│ ├─ Get auth user            │
│ ├─ Get user profile         │
│ └─ INSERT into DB           │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Supabase API                │
│ Sends to PostgreSQL         │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ PostgreSQL                  │
│ INSERT post                 │
│ TRIGGER: Notify subscribers │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Real-Time Engine            │
│ Broadcasts to all clients   │
│ via WebSocket               │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Subscribed Clients          │
│ Receive update              │
│ Re-render posts feed        │
└─────────────────────────────┘
```

### Like Post Flow
```
┌─────────────────┐
│   User          │
│ (Tap heart)     │
└────────┬────────┘
         │
         ↓
┌──────────────────────────────┐
│ handleToggleLike()           │
│ ├─ Check: liked_by_user?     │
│ ├─ Yes: call unlikePost()    │
│ └─ No: call likePost()       │
└────────┬─────────────────────┘
         │
         ├─────────────────────────────────────┐
         ↓                                     ↓
┌──────────────────┐              ┌──────────────────┐
│ likePost()       │              │ unlikePost()     │
│ INSERT into      │              │ DELETE from      │
│ post_likes       │              │ post_likes       │
└────────┬─────────┘              └──────────┬───────┘
         │                                   │
         ├──────────────┬────────────────────┤
         ↓              ↓                    ↓
    PostgreSQL      Trigger            Trigger
    POST LIKE       Fires               Fires
    ├─             │                    │
    │ INSERT        ├─ increment_      ├─ decrement_
    │    ↓          │   post_likes()   │   post_likes()
    │ TRIGGER       │   ↓              │   ↓
    │    ↓          │ UPDATE posts     │ UPDATE posts
    │ Notify        │ SET likes_count  │ SET likes_count
    │              └─ = likes_count+1  └─ = likes_count-1
    │
    └─ Real-Time Engine broadcasts
         │
         ↓
    All Clients receive update
         │
         ↓
    Update likes_count in UI
    Update heart icon color
```

### Comment Flow
```
┌──────────────────┐
│ User taps        │
│ comment icon     │
└────────┬─────────┘
         │
         ↓
┌──────────────────────────────┐
│ Open Comments Modal          │
│ ├─ Fetch existing comments   │
│ ├─ Show comments list        │
│ └─ Show input field          │
└────────┬─────────────────────┘
         │
         ↓
┌──────────────────────────────┐
│ User enters comment          │
│ Tap send button              │
└────────┬─────────────────────┘
         │
         ↓
┌──────────────────────────────┐
│ Validate input               │
│ └─ Comment not empty?        │
└────────┬─────────────────────┘
         │
         ↓
┌──────────────────────────────┐
│ addComment()                 │
│ ├─ Get auth user             │
│ ├─ Get username              │
│ └─ INSERT into DB            │
└────────┬─────────────────────┘
         │
         ↓
┌──────────────────────────────┐
│ PostgreSQL                   │
│ INSERT comment               │
│ TRIGGER: Notify subscribers  │
└────────┬─────────────────────┘
         │
         ↓
┌──────────────────────────────┐
│ Real-Time Engine             │
│ Broadcast to:                │
│ └─ Same post subscribers     │
└────────┬─────────────────────┘
         │
         ↓
┌──────────────────────────────┐
│ Comments Modal updates       │
│ ├─ New comment appears       │
│ ├─ Input cleared             │
│ └─ Auto-scroll to bottom     │
└──────────────────────────────┘
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────┐
│         User Layer (Authentication)                  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────────────────────────────────┐ │
│  │  Supabase Auth                               │ │
│  │  ├─ Email/Password                          │ │
│  │  ├─ Session Management                      │ │
│  │  ├─ JWT Token Generation                    │ │
│  │  └─ Token Refresh                           │ │
│  └──────────────────────────────────────────────┘ │
│                  │                                  │
│                  ↓                                  │
│  ┌──────────────────────────────────────────────┐ │
│  │  JWT Token                                   │ │
│  │  ├─ Claims: sub (user_id)                   │ │
│  │  ├─ Claims: role (authenticated)            │ │
│  │  └─ Expires: 1 hour                         │ │
│  └──────────────────────────────────────────────┘ │
│                  │                                  │
└──────────────────┼──────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────┐
│    Authorization Layer (Row Level Security)         │
├─────────────────────────────────────────────────────┤
│                                                     │
│  All Queries verified against RLS Policies         │
│                                                     │
│  ┌──────────────────────────────────────────────┐ │
│  │  SELECT Policy (Public)                      │ │
│  │  └─ USING: TRUE (Anyone can read)           │ │
│  └──────────────────────────────────────────────┘ │
│                                                     │
│  ┌──────────────────────────────────────────────┐ │
│  │  INSERT Policy (Authenticated Only)          │ │
│  │  └─ WITH CHECK: auth.uid() = user_id        │ │
│  │     (Can only create own records)            │ │
│  └──────────────────────────────────────────────┘ │
│                                                     │
│  ┌──────────────────────────────────────────────┐ │
│  │  UPDATE Policy (Own Records Only)            │ │
│  │  └─ USING: auth.uid() = user_id             │ │
│  │     (Can only update own records)            │ │
│  └──────────────────────────────────────────────┘ │
│                                                     │
│  ┌──────────────────────────────────────────────┐ │
│  │  DELETE Policy (Own Records Only)            │ │
│  │  └─ USING: auth.uid() = user_id             │ │
│  │     (Can only delete own records)            │ │
│  └──────────────────────────────────────────────┘ │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## 🔌 Real-Time Architecture

```
┌─────────────────────────────────────────────────────┐
│           React Native App                          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  useEffect(() => {                                 │
│    const subscription =                            │
│      supabase.channel('community_posts')           │
│      .on('postgres_changes', ...)                  │
│      .subscribe()                                  │
│  })                                                 │
│                                                     │
└────────────────────┬────────────────────────────────┘
                     │
        WebSocket Connection (Persistent)
                     │
┌────────────────────↓────────────────────────────────┐
│      Supabase Realtime Engine                       │
├─────────────────────────────────────────────────────┤
│                                                     │
│  WebSocket Server (Handles connections)            │
│       ↑                              ↓              │
│       │                              │              │
│  Client 1                      Postgres Monitor    │
│  (Connected)                                       │
│       ↓                              ↑              │
│  Client 2                      Database Events     │
│  (Connected)                                       │
│       ↓                                            │
│  Client 3                                          │
│  (Connected)                                       │
│                                                     │
└────────────────────┬────────────────────────────────┘
                     │
        PostgreSQL Logical Replication (LISTEN)
                     │
┌────────────────────↓────────────────────────────────┐
│      PostgreSQL Database                            │
├─────────────────────────────────────────────────────┤
│                                                     │
│  community_posts table                             │
│  post_likes table                                  │
│  post_comments table                               │
│                                                     │
│  Generates CHANGE events:                          │
│  ├─ INSERT: New post created                       │
│  ├─ UPDATE: Likes count updated                    │
│  ├─ DELETE: Post deleted                           │
│  └─ Broadcasts to subscribed clients               │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## 🚀 Performance Architecture

```
┌─────────────────────────────────────────────────────┐
│          Optimization Layers                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Layer 1: Database Optimization                    │
│  ├─ Indexes on frequently queried columns          │
│  │  ├─ idx_community_posts_created_at              │
│  │  ├─ idx_post_likes_post_id                      │
│  │  └─ idx_post_comments_post_id                   │
│  ├─ Proper column types (UUID, TEXT, etc)         │
│  └─ Foreign key constraints                        │
│                                                     │
│  Layer 2: Query Optimization                       │
│  ├─ Limit: Only load 50 posts at a time           │
│  ├─ Order: Sort by created_at DESC                │
│  ├─ Select: Only necessary columns                │
│  └─ Join: Minimal joins (flat structure)          │
│                                                     │
│  Layer 3: Client-Side Caching                      │
│  ├─ React state for posts list                     │
│  ├─ React state for comments                       │
│  └─ Local state management                         │
│                                                     │
│  Layer 4: Real-Time Efficiency                     │
│  ├─ WebSocket (not polling)                        │
│  ├─ Selective updates (only changed records)      │
│  └─ Batched updates where possible                │
│                                                     │
│  Layer 5: UI Optimization                          │
│  ├─ Lazy loading of images                         │
│  ├─ FlatList for efficient scrolling               │
│  ├─ Minimal re-renders                             │
│  └─ Optimized components                           │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Component Interaction Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    Community Screen                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Header                                               │ │
│  │  ├─ Title: "Community"                               │ │
│  │  └─ Button: "+ Post"                                 │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Posts Feed (ScrollView + RefreshControl)            │ │
│  │  ├─ Post Item 1                                      │ │
│  │  │  ├─ Header (username, time)                       │ │
│  │  │  ├─ Image (if available)                          │ │
│  │  │  ├─ Caption                                        │ │
│  │  │  └─ Actions (Like, Comment)                       │ │
│  │  ├─ Post Item 2                                      │ │
│  │  └─ Post Item N                                      │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↑                                    │
│              Real-Time Updates (WebSocket)                   │
│                          ↓                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Create Post Modal                                   │ │
│  │  ├─ Header                                           │ │
│  │  ├─ TextInput (Caption)                              │ │
│  │  └─ Actions (Cancel, Post)                           │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Comments Modal                                       │ │
│  │  ├─ Header                                            │ │
│  │  ├─ Comments List                                     │ │
│  │  └─ Comment Input                                     │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

---
*Architecture Documentation - Real-Time Community Feature*
*Updated: October 27, 2025*
