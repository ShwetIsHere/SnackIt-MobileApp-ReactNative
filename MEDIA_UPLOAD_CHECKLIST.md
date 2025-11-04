# Media Upload Feature - Setup Checklist

## ✅ Implementation Status

### Code Changes
- [x] Added `uploadMedia()` function to `utils/community.ts`
- [x] Updated `createPost()` to accept media URLs
- [x] Added media picker UI to `app/(tabs)/community.tsx`
- [x] Integrated photo/video selection with camera support
- [x] Added media preview in post creation modal
- [x] Added upload progress indicator
- [x] Added permission handling for camera and photo library
- [x] Added error handling for upload failures

### Dependencies
- [x] `expo-image-picker@17.0.8` - Already installed ✓
- [x] `@supabase/supabase-js@2.38.4` - Already installed ✓
- [x] React Native Image component - Available ✓

### Database Setup Required
- [ ] Execute `database/media_storage_setup.sql` in Supabase SQL Editor
  - Creates storage bucket `community-media`
  - Sets up RLS policies for public read, authenticated upload
  - Creates indexes for performance

### Testing Checklist

#### Basic Functionality
- [ ] App launches without errors
- [ ] Community tab is accessible
- [ ] "+ Post" button opens creation modal
- [ ] "Take Photo" button opens camera
- [ ] "Pick Photo" button opens photo library
- [ ] "Pick Video" button opens video library

#### Photo Upload
- [ ] Can take photo with camera
- [ ] Can pick photo from library
- [ ] Photo preview displays correctly
- [ ] Can remove photo with X button
- [ ] Can take different photo after removal
- [ ] Photo uploads successfully
- [ ] Post created with photo appears in feed

#### Video Upload
- [ ] Can pick video from library
- [ ] Video preview displays with type badge
- [ ] Can remove video with X button
- [ ] Can pick different video after removal
- [ ] Video uploads successfully
- [ ] Post created with video appears in feed

#### Post with Caption
- [ ] Caption is optional (media alone OK)
- [ ] Media is optional (caption alone OK)
- [ ] Both caption and media work together
- [ ] Post creation disables if neither selected

#### Post Creation
- [ ] Caption counter shows 0/500 initially
- [ ] Caption counter increments as typed
- [ ] Cannot exceed 500 character limit
- [ ] "Post" button disabled when no content
- [ ] "Post" button enabled when caption or media present
- [ ] Loading indicator shows during upload
- [ ] Success notification after creation
- [ ] Post appears in real-time feed

#### Real-Time Sync
- [ ] Posts from other users appear instantly
- [ ] Own posts appear immediately
- [ ] Like counts update in real-time
- [ ] Comments appear in real-time

#### Edge Cases
- [ ] Large photo uploads (test with >10MB)
- [ ] Large video uploads (test with >50MB)
- [ ] Poor network connection handling
- [ ] Canceling during upload
- [ ] Multiple rapid posts
- [ ] Switching apps during upload

#### Permissions
- [ ] First app launch prompts for camera permission
- [ ] First app launch prompts for media library permission
- [ ] Denying permissions shows error message
- [ ] Granting permissions enables features
- [ ] Restarting app after permission grant works

#### UI/UX
- [ ] Media buttons visible in post modal
- [ ] Media preview looks good on different screen sizes
- [ ] Close button easily accessible
- [ ] Loading states clear and visible
- [ ] Error messages are helpful
- [ ] Character counter is visible
- [ ] Modal closes on cancel without losing data

### Performance Checklist
- [ ] Photo picker responds quickly (<2 seconds)
- [ ] Video picker responds quickly (<2 seconds)
- [ ] Upload progress shown smoothly
- [ ] Feed loads without lag when posts have media
- [ ] Real-time updates don't cause visible freezing

### Security Checklist
- [ ] Users can only delete their own media
- [ ] Media URLs are publicly readable (intended)
- [ ] Authenticated users can upload
- [ ] Unauthenticated users cannot upload
- [ ] Files organized by user ID in storage

### Documentation
- [x] Created `MEDIA_UPLOAD_GUIDE.md` - User guide
- [ ] User tested and verified instructions
- [ ] API documentation in guide
- [ ] Troubleshooting guide complete
- [ ] Examples included

---

## Deployment Steps

### Step 1: Database Setup
```sql
-- Execute in Supabase SQL Editor
-- File: database/media_storage_setup.sql

-- This creates:
-- 1. Storage bucket 'community-media'
-- 2. RLS policies for access control
-- 3. Performance indexes
```

### Step 2: Testing
1. Run the checklist above
2. Test on multiple devices
3. Test with different file sizes
4. Test network interruptions

### Step 3: Deployment
1. Merge code changes
2. Deploy to production
3. Monitor error logs
4. Collect user feedback

---

## Quick Start for Users

After setup is complete, users can:

1. Go to Community tab
2. Click "+ Post"
3. Choose to:
   - Take a photo with camera
   - Pick a photo from library
   - Pick a video from library
4. Add optional caption (up to 500 characters)
5. Click "Post" to upload and create post

---

## Files Modified/Created

### Created
- `database/media_storage_setup.sql` (28 lines)
- `MEDIA_UPLOAD_GUIDE.md` (User guide and API reference)
- `MEDIA_UPLOAD_CHECKLIST.md` (This file)

### Modified
- `utils/community.ts` - Added `uploadMedia()` function
- `app/(tabs)/community.tsx` - Added media picker UI (+ 150 lines)

### No Changes Required
- `.env.local` - Existing Supabase credentials work
- `package.json` - All dependencies already installed
- `tsconfig.json` - Already configured

---

## Next Steps

1. **Review Code**
   - Check `app/(tabs)/community.tsx` media UI
   - Review `utils/community.ts` upload logic
   - Verify `database/media_storage_setup.sql` SQL

2. **Run Database Migration**
   - Open Supabase Dashboard
   - Go to SQL Editor
   - Copy `database/media_storage_setup.sql`
   - Execute in SQL Editor

3. **Test Locally**
   - Run `npm start`
   - Open web/Android/iOS version
   - Test all checklist items above

4. **Deploy to Production**
   - Merge to main branch
   - Deploy to cloud environment
   - Monitor error logs

---

## Support Contacts

- **App Issues**: Check error logs in Expo CLI
- **Supabase Issues**: Check Supabase Dashboard > Logs
- **Storage Issues**: Check Supabase Storage > Buckets
- **RLS Issues**: Check Supabase Storage > Policies

---

**Last Updated**: October 27, 2025
**Feature Status**: Ready for Testing ✅
**Estimated Testing Time**: 30-45 minutes
