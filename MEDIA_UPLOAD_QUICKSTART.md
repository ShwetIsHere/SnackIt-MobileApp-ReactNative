# 🚀 Media Upload - Quick Start

## What's New?
Users can now **upload photos 📸 and videos 🎬** in community posts!

## 3-Step Setup

### Step 1: Run Database Migration (5 minutes)
```sql
-- Supabase Dashboard → SQL Editor → New Query
-- Paste and run: database/media_storage_setup.sql
```

This creates the storage bucket and permissions.

### Step 2: Start App (2 minutes)
```bash
npm start
```

Press `w` for web, `a` for Android, `i` for iOS, or scan QR with Expo Go.

### Step 3: Test Media Upload (5 minutes)
1. Community tab → "+ Post"
2. Click "Take Photo" or "Pick Photo"
3. Select/capture media
4. Add caption (optional)
5. Click "Post" ✓

---

## User Features

| Feature | How |
|---------|-----|
| 📷 Take Photo | "+ Post" → "Take Photo" → capture → Post |
| 🖼️ Pick Photo | "+ Post" → "Pick Photo" → select → Post |
| 🎥 Pick Video | "+ Post" → "Pick Video" → select → Post |
| ✏️ Caption | Optional, up to 500 chars |
| 👀 Preview | See media before posting |
| ❌ Remove | Click X to pick different media |

---

## Files Created/Changed

| File | Status | Notes |
|------|--------|-------|
| `database/media_storage_setup.sql` | ✨ New | Run this in Supabase |
| `utils/community.ts` | 📝 Updated | Added uploadMedia() |
| `app/(tabs)/community.tsx` | 📝 Updated | Added media UI |
| `MEDIA_UPLOAD_GUIDE.md` | ✨ New | Full documentation |
| `MEDIA_UPLOAD_CHECKLIST.md` | ✨ New | Testing checklist |
| `MEDIA_UPLOAD_SUMMARY.md` | ✨ New | Technical overview |

---

## Code Examples

### For Developers

**Upload Media:**
```typescript
import { uploadMedia } from '../../utils/community';

const { data, error } = await uploadMedia(
  fileUri,           // From ImagePicker
  'photo-123',       // File name
  'photo'            // Type: 'photo' | 'video'
);

if (data) {
  console.log('Upload successful!', data.publicUrl);
}
```

**Create Post with Media:**
```typescript
import { createPost } from '../../utils/community';

const { data, error } = await createPost(
  'Great photo!',    // Caption
  mediaUrl           // From uploadMedia()
);
```

---

## Permissions

The app requests:
- 📷 **Camera**: To take photos directly
- 🖼️ **Photo Library**: To pick photos/videos

User grants on first use.

---

## File Size Limits

| Type | Max | Notes |
|------|-----|-------|
| 📸 Photos | 50 MB | Compressed 70% |
| 🎥 Videos | 100 MB | Auto-compressed |

---

## Error Messages & Solutions

| Error | Fix |
|-------|-----|
| Permission Denied | Grant in Settings → Apps → SnackIt |
| Upload Failed | Check internet, try smaller file |
| Media not showing | Verify SQL migration was run |
| Button disabled | Add caption or select media |

---

## Testing Checklist (Quick)

- [ ] Database migration executed
- [ ] App starts without errors
- [ ] Can take photo with camera
- [ ] Can pick photo from library
- [ ] Can pick video from library
- [ ] Photo appears in community feed
- [ ] Video appears in community feed
- [ ] Works on multiple devices simultaneously

---

## Performance

⚡ **Fast!**
- Async uploads (UI not blocked)
- Auto image compression
- Smart caching
- Real-time sync

---

## Security

✅ **Secure!**
- Only authenticated users upload
- Users only delete their own media
- All files isolated by user ID
- Public viewing (intentional for community)

---

## Troubleshooting

### Photo picker doesn't open
```
Fix: Grant camera/photo permission in device settings
```

### Upload very slow
```
Fix: Check network, videos auto-compress at 70% quality
```

### Photo not in post
```
Fix: 1. Check network 2. Verify migration ran 3. Restart app
```

### "Post" button won't enable
```
Fix: Add caption OR select media (can't be completely empty)
```

---

## Architecture Overview

```
User Phone
    ↓
ImagePicker (Camera/Library)
    ↓
File Upload
    ↓
Supabase Storage
    ↓
Get Public URL
    ↓
Create Post with URL
    ↓
Database: community_posts
    ↓
Real-time sync
    ↓
Feed Updates on All Devices
```

---

## What's Under the Hood?

### Storage Structure
```
Bucket: community-media
  └── userId/
      ├── 1729970000000-photo-1.jpg
      └── 1729970015000-video-1.mp4
```

### Post Schema
```typescript
{
  caption: string,        // User text
  image_url: string,      // Media URL
  likes_count: number,    // Like counter
  created_at: timestamp   // When posted
  // ... plus existing fields
}
```

### Permissions (RLS)
- Public: Read any media
- Users: Upload their own
- Users: Delete their own
- Users: Update their own

---

## Next: Advanced Features (Future)

- Multiple photos per post (carousel)
- Video trimming
- Image filters
- Media analytics
- CDN integration
- Story-like posts

---

## Support

**Questions?** Check:
1. This guide (you're reading it!)
2. `MEDIA_UPLOAD_GUIDE.md` (detailed)
3. `MEDIA_UPLOAD_CHECKLIST.md` (testing)
4. App logs in console

**Issues?** Check:
1. Network connection
2. Permissions granted
3. Database migration ran
4. Supabase dashboard health

---

## Summary

| What | Status |
|------|--------|
| Code Ready | ✅ |
| Dependencies | ✅ (already installed) |
| Database Setup | ⏳ Run SQL migration |
| Testing | ⏳ Follow checklist |
| Deployment | ⏳ Push when ready |

**You're 1 SQL migration away from media uploads! 🎉**

---

**v1.0 - October 27, 2025**
