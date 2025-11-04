-- Fix RLS Policy and Add Trigger for Profile Creation

-- Step 1: Drop existing restrictive INSERT policy
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Step 2: Create a more permissive INSERT policy for new signups
CREATE POLICY "Enable insert for new users during signup"
ON profiles FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- OR use this alternative that checks the user ID:
-- CREATE POLICY "Users can insert own profile"
-- ON profiles FOR INSERT
-- WITH CHECK (auth.uid() = id);

-- Step 3: Create trigger function to auto-create profile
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

-- Step 4: Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 5: Verify existing policies
-- Run this to see all policies on profiles table:
-- SELECT * FROM pg_policies WHERE tablename = 'profiles';
