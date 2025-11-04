# Media Upload Feature - User Guide

## Overview
Users can now upload photos and videos to their community posts on SnackIt. This feature allows for rich media sharing and better community engagement.

## Features Implemented

### 📸 Photo Upload Options
- **Take Photo**: Capture a photo directly using device camera
- **Pick Photo**: Select a photo from device photo library
- Both options support image editing/cropping before upload

### 🎬 Video Upload
- **Pick Video**: Select a video from device video library
- Videos are compressed at 0.7 quality for optimal storage

### 🎯 Media Preview
- Selected media is displayed in the post creation screen
- Shows media type badge (PHOTO/VIDEO)
- Easy removal option with close button

### 💾 Storage
- Media files are stored in Supabase Storage bucket: `community-media`
- Files are organized by user ID: `userId/timestamp-filename`
- Public URL is generated for display in posts
- Automatic caching with 3600-second cache control

## How to Use

### Creating a Post with Media

1. **Open Community Tab**
   - Navigate to the Community section

2. **Click "+ Post" Button**
   - Opens the New Post creation modal

3. **Add Media (Optional)**
   - Choose one of three options:
     - **Take Photo**: Opens camera for real-time capture
     - **Pick Photo**: Browse photo library
     - **Pick Video**: Browse video library

4. **Preview & Confirm**
   - Selected media appears as preview
   - Click X button to remove and select different media

5. **Add Caption (Optional)**
   - Type your post caption (up to 500 characters)
   - Character counter shows usage

6. **Post**
   - Tap "Post" button to upload
   - Media file uploads and post is created
   - Success notification appears

### Permissions

The app requires the following permissions:
- **Camera**: To take photos directly
- **Media Library/Photos**: To select photos and videos

You'll be prompted to grant these permissions on first use.

## Technical Details

### Supported Formats
- **Photos**: JPEG, PNG, WebP (via ImagePicker)
- **Videos**: MP4, MOV, and other standard formats

### File Size Limits
- **Photos**: Recommended max 50MB (compressed to 70% quality)
- **Videos**: Recommended max 100MB

### Performance
- Media files are compressed before upload
- Photos use 70% quality compression
- Uploads happen asynchronously
- Loading indicator shows upload progress

### Security
- All media files are stored in authenticated bucket
- Row Level Security (RLS) policies enforce access control
- Only authenticated users can upload
- Users can only delete their own media
- All media is publicly readable (intentional for community sharing)

## Database Changes Required

Run the following SQL migration in Supabase SQL Editor:

**File**: `database/media_storage_setup.sql`

This creates:
- Storage bucket: `community-media`
- RLS policies for upload, read, delete, update
- Index for performance optimization

## File Structure

### New Files
- `database/media_storage_setup.sql` - Storage and RLS setup

### Modified Files
- `utils/community.ts` - Added `uploadMedia()` function
- `app/(tabs)/community.tsx` - Added media picker UI and upload handling

### Dependencies Used
- `expo-image-picker@17.0.8` (already installed)
- `@supabase/supabase-js@2.38.4` (already installed)

## Troubleshooting

### Permission Denied
- Grant camera and photo library permissions in device settings
- Restart app after granting permissions

### Upload Failed
- Check internet connection
- Verify media file isn't corrupted
- Check device storage space
- Verify Supabase SQL migration was executed

### Media Not Showing in Post
- Verify media was uploaded (check loading indicator)
- Check network connectivity
- Ensure Supabase Storage bucket was created

### Large File Upload Slow
- Videos are automatically compressed at 70% quality
- Reduce video resolution before selecting
- Try uploading over WiFi instead of mobile data

## Next Steps

1. **Run Database Migration**
   - Execute `database/media_storage_setup.sql` in Supabase
   - This enables the storage bucket and RLS policies

2. **Test Media Upload**
   - Take a photo with device camera
   - Create a test post with the photo
   - Verify photo appears in community feed

3. **Test Video Upload**
   - Select a video from device
   - Create a test post with the video
   - Verify video appears in community feed

4. **Multi-Device Testing**
   - Create post on Device A
   - Verify it appears real-time on Device B

## API Reference

### uploadMedia()
```typescript
export const uploadMedia = async (
  fileUri: string,
  fileName: string,
  mediaType: 'photo' | 'video'
): Promise<{
  data: {
    filePath: string;
    publicUrl: string;
  } | null;
  error: any;
}>
```

**Parameters:**
- `fileUri`: Local device file URI from ImagePicker
- `fileName`: Name for the file
- `mediaType`: Type of media ('photo' or 'video')

**Returns:**
- `filePath`: Storage path (e.g., `userId/timestamp-filename.jpg`)
- `publicUrl`: Publicly accessible URL for media
- `error`: Error object if upload fails

### createPost() - Enhanced
```typescript
export const createPost = async (
  caption: string,
  imageUrl?: string
): Promise<{ data: any; error: any }>
```

**Parameters:**
- `caption`: Post caption text
- `imageUrl`: (Optional) Media URL from uploadMedia()

## Example Usage

```typescript
// Pick photo from library
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.7,
});

if (!result.canceled) {
  // Upload media
  const { data, error } = await uploadMedia(
    result.assets[0].uri,
    `photo-${Date.now()}`,
    'photo'
  );

  if (data) {
    // Create post with media URL
    await createPost('Check out this photo!', data.publicUrl);
  }
}
```

## Performance Optimization

- Media picker is non-blocking (runs async)
- Upload status shown with loading indicator
- Real-time sync notifies all users of new posts instantly
- Media files cached on client side

## Future Enhancements

Possible improvements:
- Image/video compression options
- Photo filters before upload
- Multiple media per post (carousel)
- Video thumbnail preview
- Adaptive quality based on network speed
- Media analytics (views, engagement)
- CDN integration for faster delivery
- Lazy loading for media in feed

## Support

For issues or questions:
1. Check this guide's Troubleshooting section
2. Review error messages in app console
3. Verify all database migrations were executed
4. Check Supabase dashboard for bucket creation
