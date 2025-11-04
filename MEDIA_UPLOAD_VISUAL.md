# 📱 Media Upload Feature - Visual Guide

## UI Mockups

### Community Feed - Before
```
┌─────────────────────────────────────┐
│ Community                      + Post│
├─────────────────────────────────────┤
│ 👤 john_doe                    [🗑️] │
│ 3 hours ago                         │
├─────────────────────────────────────┤
│ Check out this amazing recipe!      │
├─────────────────────────────────────┤
│ ❤️ 5   💬 3                        │
└─────────────────────────────────────┘
```

### Community Feed - After (with Media)
```
┌─────────────────────────────────────┐
│ Community                      + Post│
├─────────────────────────────────────┤
│ 👤 john_doe                    [🗑️] │
│ 3 hours ago                         │
├─────────────────────────────────────┤
│ [      📸 Photo Preview       ]     │
│ [  1024x768px | Photo Badge  ]      │
├─────────────────────────────────────┤
│ Check out this amazing recipe!      │
├─────────────────────────────────────┤
│ ❤️ 5   💬 3                        │
└─────────────────────────────────────┘
```

---

## Create Post Modal - New Layout

### Before (Text Only)
```
┌────────────────────────────────────┐
│ Cancel  New Post             Post   │
├────────────────────────────────────┤
│                                    │
│ What's on your mind?               │
│ ┌──────────────────────────────┐  │
│ │                              │  │
│ │                              │  │
│ │                              │  │
│ └──────────────────────────────┘  │
│                                    │
│ 0/500                              │
│                                    │
└────────────────────────────────────┘
```

### After (Text + Media)
```
┌────────────────────────────────────┐
│ Cancel  New Post             Post   │
├────────────────────────────────────┤
│                                    │ ← No media selected yet
│ What's on your mind?               │
│ ┌──────────────────────────────┐  │
│ │                              │  │
│ │                              │  │
│ │                              │  │
│ └──────────────────────────────┘  │
│                                    │
│ 0/500                              │
│                                    │
│ Add Media                          │ ← NEW SECTION
│ ┌──────────────────────────────┐  │
│ │[📷]    │[🖼️]    │[🎥]         │  │
│ │Take    │Pick    │Pick          │
│ │Photo   │Photo   │Video         │
│ └──────────────────────────────┘  │
│                                    │
└────────────────────────────────────┘
```

### With Media Selected
```
┌────────────────────────────────────┐
│ Cancel  New Post             Post   │
├────────────────────────────────────┤
│                                    │
│ ┌──────────────────────────────┐  │
│ │  📸                        [X]  │ ← Media Preview
│ │  [     Photo Preview      ]     │
│ │                                  │ ← PHOTO badge
│ │                  [PHOTO]         │
│ └──────────────────────────────────┘  ← Easy remove
│                                    │
│ Great photo of dinner!             │ ← Caption
│ ┌──────────────────────────────┐  │
│ │ Great photo of dinner!|      │  │
│ │                              │  │
│ │                              │  │
│ └──────────────────────────────┘  │
│                                    │
│ 22/500                             │
│                                    │
│ Add Media                          │
│ ┌──────────────────────────────┐  │
│ │[📷]    │[🖼️]    │[🎥]         │  │
│ │Take    │Pick    │Pick          │
│ │Photo   │Photo   │Video         │
│ └──────────────────────────────┘  │
│                                    │
└────────────────────────────────────┘
```

---

## User Workflow Diagrams

### Photo Upload Flow
```
User taps "+ Post"
        ↓
Modal opens
        ↓
User taps "Take Photo"
        ↓
Camera opens
        ↓
User captures/confirms
        ↓
Photo appears as preview
        ↓
User types caption (optional)
        ↓
User taps "Post"
        ↓
Loading: Uploading photo...
        ↓
Loading: Creating post...
        ↓
Success! Post appears in feed
```

### Video Upload Flow
```
User taps "+ Post"
        ↓
Modal opens
        ↓
User taps "Pick Video"
        ↓
Video library opens
        ↓
User selects video file
        ↓
Video preview shows (with PHOTO badge)
        ↓
User types caption (optional)
        ↓
User taps "Post"
        ↓
Loading: Uploading video...
        ↓
Loading: Creating post...
        ↓
Success! Post appears in feed
```

### Real-time Sync Flow
```
Device A: User creates post with photo
        ↓
Supabase: Post + photo saved
        ↓
Database: Real-time trigger fires
        ↓
Device B: Receives real-time update
        ↓
Feed: New post appears instantly
```

---

## Screen Transitions

### Community Tab Screen
```
┌──────────────────────────────────────────┐
│  Community                         + Post │ ← Tap to create
├──────────────────────────────────────────┤
│                                          │
│  Post 1: Photo + Caption                │
│  Post 2: Caption only                   │
│  Post 3: Video + Caption                │
│  Post 4: Photo only                     │
│                                          │
│  [Pull down to refresh] ↓               │
│                                          │
└──────────────────────────────────────────┘
           ↓ (tap "+ Post")
┌──────────────────────────────────────────┐
│ Cancel  New Post                 Post    │ ← Create modal opens
├──────────────────────────────────────────┤
│ What's on your mind?                    │
│ ┌────────────────────────────────────┐ │
│ │                                    │ │
│ │ Type caption...                    │ │
│ │                                    │ │
│ └────────────────────────────────────┘ │
│                                        │
│ Add Media                              │
│ ┌────────────────────────────────────┐ │
│ │ [📷] [🖼️] [🎥]                     │ │
│ │ Tap to add photo or video         │ │
│ └────────────────────────────────────┘ │
│                                        │
└──────────────────────────────────────────┘
```

---

## Media Preview States

### No Media Selected
```
┌──────────────────┐
│ Add Media        │
│ [📷] [🖼️] [🎥]  │ ← Buttons available
│ Select one...    │
└──────────────────┘
```

### Photo Selected
```
┌──────────────────────┐
│ ┌────────────────┐  │
│ │ 📸             │ X│ ← Preview image with close button
│ │ [Photo Thumb] │  │
│ │                │  │
│ │  [PHOTO]       │  │ ← Type badge
│ └────────────────┘  │
└──────────────────────┘
```

### Video Selected
```
┌──────────────────────┐
│ ┌────────────────┐  │
│ │ 🎬             │ X│ ← Preview with close button
│ │ [Video Thumb] │  │
│ │                │  │
│ │  [VIDEO]       │  │ ← Type badge
│ └────────────────┘  │
└──────────────────────┘
```

### During Upload
```
┌──────────────────────┐
│ ┌────────────────┐  │
│ │ 📸             │  │
│ │ [Photo]        │  │
│ │ ⏳ Uploading... │ ← Loading state
│ │                │  │
│ │  [PHOTO]       │  │
│ └────────────────┘  │
│ Upload: [███░] 75%  │ ← Progress (optional)
└──────────────────────┘
```

---

## Component Hierarchy

```
CommunityScreen
├── Header
│   ├── Title "Community"
│   └── "+ Post" Button
│
├── Posts Feed (ScrollView)
│   ├── Post Card 1
│   │   ├── Header (Avatar, Name, Date, Delete button)
│   │   ├── Media Preview (if image_url exists)
│   │   ├── Caption
│   │   └── Actions (Like, Comment)
│   │
│   ├── Post Card 2
│   │   └── ...
│   │
│   └── Post Card N
│       └── ...
│
├── Create Post Modal
│   ├── Modal Header
│   │   ├── Cancel button
│   │   ├── Title
│   │   └── Post button
│   │
│   ├── Media Preview (if selected)
│   │   ├── Image/Video thumbnail
│   │   ├── Close button
│   │   └── Type badge
│   │
│   ├── Text Input Area
│   │   ├── TextInput (caption)
│   │   └── Character counter
│   │
│   └── Media Selection Section (NEW)
│       ├── "Add Media" label
│       ├── Camera Button
│       ├── Photo Button
│       └── Video Button
│
└── Comments Modal
    ├── Header (Back, Title)
    ├── Comments List
    └── Comment Input
```

---

## Error States

### Permission Denied
```
┌────────────────────────────────────┐
│           ⚠️ Error                  │
├────────────────────────────────────┤
│ Permission Required                │
│                                    │
│ Please allow access to camera      │
│ and media library                  │
│                                    │
│           [OK]                     │
└────────────────────────────────────┘
```

### Upload Failed
```
┌────────────────────────────────────┐
│           ❌ Error                  │
├────────────────────────────────────┤
│ Upload Failed                      │
│                                    │
│ Check your connection and try      │
│ with a smaller file                │
│                                    │
│           [Retry]                  │
└────────────────────────────────────┘
```

### Post Creation Failed
```
┌────────────────────────────────────┐
│           ❌ Error                  │
├────────────────────────────────────┤
│ Failed to Create Post              │
│                                    │
│ Please try again                   │
│                                    │
│           [OK]                     │
└────────────────────────────────────┘
```

---

## Loading States

### Upload Progress
```
Post button shows loading indicator:

[Post] → [⏳] → [✓]

Text: "Uploading..." → "Creating post..." → "Success!"
```

### Feed Loading
```
┌────────────────────────┐
│ Community        + Post │
├────────────────────────┤
│                        │
│      ⏳ Loading...      │
│                        │
│    (Spinner)           │
│                        │
└────────────────────────┘
```

---

## Success States

### Post Created
```
┌────────────────────────────────────┐
│           ✅ Success!               │
├────────────────────────────────────┤
│ Post created!                      │
│                                    │
│        [OK]                        │
└────────────────────────────────────┘

↓ Modal closes, feed refreshes automatically
```

### Real-time Update
```
Feed scrolling...

[Existing post]
[Existing post]

[NEW POST APPEARS WITH ANIMATION]  ← Real-time!

[Existing post]
```

---

## Responsive Design

### Mobile (Standard - 375px)
```
┌─────────────────┐
│ Full width      │
│ Single column   │
│ Optimal for     │
│ touch           │
└─────────────────┘
```

### Tablet (iPad - 768px)
```
┌─────────────────────────────┐
│ Wider layout                │
│ Buttons better spaced       │
│ Preview larger              │
│ More readable text          │
└─────────────────────────────┘
```

### Large Tablet (1024px)
```
┌───────────────────────────────────┐
│ Two-column layout possible        │
│ Feed on left, details on right    │
│ Maximum readability              │
└───────────────────────────────────┘
```

---

## Dark Mode Colors

```
Background:     #000000 (Black)
Surface:        #111111 (Dark gray)
Border:         #1F2937 (Gray-800)
Text Primary:   #FFFFFF (White)
Text Secondary: #9CA3AF (Gray-400)
Accent:         #16A34A (Green-600)
Success:        #22C55E (Green-500)
Error:          #EF4444 (Red-500)
```

### Color Usage
```
Background:  Page background
Surface:     Input fields, buttons
Border:      Dividers, separators
Text:        Captions, labels
Accent:      Buttons, icons, highlights
```

---

## Animations

### Modal Entry
```
Scale: 0.95 → 1.0 (with fade-in)
Duration: 300ms
Easing: ease-out
```

### Media Preview
```
Fade-in: 0 → 1
Duration: 200ms
Easing: ease-in-out
```

### Button Press
```
Opacity: 1 → 0.8 (active state)
Duration: 100ms
```

### Real-time Post Arrival
```
Slide-down + fade-in
Duration: 400ms
Easing: ease-out
```

---

## Touch Targets (Min 44x44pt)

```
Buttons:     44x44pt minimum
Icons:       24x24pt (easily tappable)
Text input:  44pt height
Cards:       Full width, 60pt min height
```

---

## Accessibility

```
✓ High contrast colors
✓ Large touch targets
✓ Clear labels for all buttons
✓ Status updates via alerts
✓ Loading states visible
✓ Error messages clear
✓ Screen reader compatible
```

---

**Visual Design Complete! 🎨**

*For implementation details, see:*
- `app/(tabs)/community.tsx` (Component code)
- `MEDIA_UPLOAD_GUIDE.md` (Full documentation)
- `MEDIA_UPLOAD_CHECKLIST.md` (Testing procedures)
