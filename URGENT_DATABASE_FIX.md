# URGENT FIX: Add Username Column to Database

## Error
```
Could not find the 'username' column of 'profiles' in the schema cache
```

## Solution - Run This SQL NOW

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project: `pecqlvtdmhzfeewpaxhc`
3. Click on "SQL Editor" in the left sidebar

### Step 2: Run This SQL

Copy and paste this SQL and click **RUN**:

```sql
-- Add username column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Add comment
COMMENT ON COLUMN profiles.username IS 'Unique username for the user';
```

### Step 3: Verify the Column Was Added

Run this query to verify:

```sql
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
  AND column_name = 'username';
```

You should see:
```
column_name | data_type | is_nullable
username    | text      | YES
```

### Step 4: Restart Your App

After running the SQL:
1. Stop your Metro bundler (Ctrl+C in terminal)
2. Clear cache: `npx expo start -c`
3. Try signing up again

## Alternative: Run All Schema Files

If you want to ensure everything is set up correctly, run these files in order:

1. **schema.sql** - Creates all tables
2. **add_username_column.sql** - Adds username column (in case schema.sql didn't have it)
3. **create_profile_trigger.sql** - Auto-creates profiles

## Quick Test

After running the SQL, try this query:
```sql
SELECT * FROM profiles LIMIT 5;
```

You should see a `username` column in the results.

## Still Having Issues?

If you still get the error:
1. Make sure you're running the SQL in the correct project
2. Try refreshing the schema cache by going to Table Editor → profiles → Refresh
3. Check RLS policies allow INSERT on profiles table
