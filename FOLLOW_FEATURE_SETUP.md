# Follow Feature Setup Guide

## Issue
Follow button shows "Loading" but nothing happens when clicked.

## Root Cause
The `follows` table might not exist in your Supabase database or RLS policies are not configured.

## Solution - Execute SQL in Supabase

1. **Go to Supabase Dashboard**
   - Open https://supabase.com
   - Select your project
   - Go to "SQL Editor" in the left sidebar

2. **Create the follows table** - Copy and paste this SQL:

```sql
-- Create follows table for user relationships
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS follows_follower_id_idx ON follows(follower_id);
CREATE INDEX IF NOT EXISTS follows_following_id_idx ON follows(following_id);

-- Enable RLS
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view follows" ON follows;
DROP POLICY IF EXISTS "Users can follow others" ON follows;
DROP POLICY IF EXISTS "Users can unfollow" ON follows;

-- Create RLS policy for selecting follows (anyone can see follow relationships)
CREATE POLICY "Anyone can view follows"
  ON follows FOR SELECT
  USING (true);

-- Create RLS policy for inserting follows (users can only follow for themselves)
CREATE POLICY "Users can follow others"
  ON follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

-- Create RLS policy for deleting follows (users can only unfollow their own follows)
CREATE POLICY "Users can unfollow"
  ON follows FOR DELETE
  USING (auth.uid() = follower_id);
```

3. **Click "Run"** to execute the SQL

4. **Verify the table** - Run this query to check:

```sql
SELECT * FROM follows;
```

## Testing

After running the SQL:

1. Restart your Expo app
2. Navigate to another user's profile
3. Click the "Follow" button
4. You should see:
   - Success alert: "Followed successfully"
   - Button changes to "Following"
   - Follower count increases
   - User's posts appear in "Following" tab

## Debugging

Check the console logs for these messages:
- `🔄 Toggle follow:` - Shows the operation starting
- `📊 Existing follow check:` - Shows if already following
- `✅ Follow inserted:` - Success message
- `❌ Insert follow error:` - Error message if it fails

## Common Issues

### 1. "User not authenticated"
- Make sure you're logged in
- Check if `auth.uid()` returns a valid user ID

### 2. "Cannot follow yourself"
- You're trying to follow your own profile
- This is prevented by the app logic

### 3. Duplicate key error
- You're already following this user
- The app checks for this and should skip the insert

### 4. RLS policy error
- Run the SQL script above to ensure policies are correct
- Check if `auth.uid()` matches the `follower_id`
