-- Add media_type column to community_posts table
ALTER TABLE community_posts
ADD COLUMN media_type TEXT CHECK (media_type IN ('photo', 'video')) DEFAULT NULL;

-- Add comment to document the column
COMMENT ON COLUMN community_posts.media_type IS 'Type of media uploaded: photo or video. NULL for text-only posts.';
