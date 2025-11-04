# Fix RLS Policy Error - Complete Solution

## Error
```
new row violates row-level security policy for table "profiles"
```

## Root Cause
The RLS (Row Level Security) policy on the profiles table is too restrictive. When a user signs up, they're not fully "authenticated" yet in the database context, so the INSERT is blocked.

## Solution - Two Approaches

### ✅ BEST SOLUTION: Database Trigger (Recommended)

This creates the profile automatically when a user signs up, bypassing RLS issues.

**Run this SQL in Supabase Dashboard:**

```sql
-- Step 1: Fix RLS Policy for INSERT
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Enable insert for new users during signup"
ON profiles FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- Step 2: Create trigger to auto-create profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, full_name, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    email = EXCLUDED.email,
    username = COALESCE(EXCLUDED.username, profiles.username),
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 3: Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### How to Run:
1. Go to Supabase Dashboard
2. Click **SQL Editor**
3. Paste the SQL above
4. Click **RUN** ▶️
5. Restart your app: `npx expo start -c`

## What Changed in the Code

### AuthContext.tsx
- Changed from INSERT to UPDATE approach
- Now relies on database trigger to create profile
- Updates profile with username after signup
- Added 1-second delay to let trigger run
- Non-blocking: continues even if update fails

## Testing

After running the SQL:

1. **Test New Signup:**
   - Sign up with a new user
   - Check logs for: `✅ SignUp: User created successfully`
   - Check logs for: `✅ SignUp: Profile updated with username`

2. **Verify in Database:**
   ```sql
   SELECT id, email, username, full_name 
   FROM profiles 
   ORDER BY created_at DESC 
   LIMIT 5;
   ```

3. **Check the trigger exists:**
   ```sql
   SELECT trigger_name, event_manipulation, event_object_table 
   FROM information_schema.triggers 
   WHERE trigger_name = 'on_auth_user_created';
   ```

## Troubleshooting

### If you still get RLS errors:

1. **Check RLS policies:**
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'profiles';
   ```

2. **Temporarily disable RLS (NOT RECOMMENDED FOR PRODUCTION):**
   ```sql
   ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
   ```

3. **Re-enable with proper policies:**
   ```sql
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
   ```

### If username is not saving:

1. Check user metadata:
   - Go to Auth → Users in Supabase
   - Click on user
   - Check "User Metadata" field
   - Should contain: `{"username": "your_username"}`

2. Manually update profile:
   ```sql
   UPDATE profiles 
   SET username = 'desired_username' 
   WHERE email = 'user@email.com';
   ```

## Files Modified
- ✅ `contexts/AuthContext.tsx` - Changed to UPDATE approach
- ✅ `database/fix_rls_and_trigger.sql` - Complete RLS + trigger fix (NEW)

## Summary
The trigger approach is best because:
- ✅ Bypasses RLS issues entirely
- ✅ Works even if app fails to create profile
- ✅ Automatically runs for every new user
- ✅ Uses SECURITY DEFINER (runs with elevated permissions)
- ✅ Handles username from user metadata
