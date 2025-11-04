# ✅ Undefined User Fix

## Problem
Profile screen crashed with UUID error when user signed out:
```
ERROR: invalid input syntax for type uuid: "undefined"
```

## Solution
Added guard to prevent loading profile when no user is logged in.

## What Changed
**File:** `app/(tabs)/profile.tsx`

**Added check:**
```tsx
if (!user?.id) {
  console.log('⚠️ No user logged in, skipping profile load');
  return;
}
```

## Result
✅ No more UUID errors on sign out
✅ Smooth sign out experience
✅ Proper redirect to login

## Test It
1. Sign in
2. Click "Sign Out"
3. Should see "⚠️ No user logged in, skipping profile load" (no errors!)
