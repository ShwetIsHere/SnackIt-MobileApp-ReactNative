-- Check if username exists for this user
SELECT id, email, username, full_name 
FROM profiles 
WHERE email = 'jaiswaljay321@gmail.com';

-- If username is null, update it
UPDATE profiles 
SET username = 'jay', 
    full_name = 'Jay Jaiswal',
    updated_at = NOW()
WHERE email = 'jaiswaljay321@gmail.com';

-- Verify the update
SELECT id, email, username, full_name 
FROM profiles 
WHERE email = 'jaiswaljay321@gmail.com';
