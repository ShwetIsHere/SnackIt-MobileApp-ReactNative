-- Enable Storage for Community Media
-- This script sets up the storage bucket for community posts media (photos and videos)

-- Create storage bucket for community media
INSERT INTO storage.buckets (id, name, public)
VALUES ('community-media', 'community-media', true)
ON CONFLICT (id) DO NOTHING;

-- Set up RLS policies for public read access (anyone can view)
CREATE POLICY "Public read access on community-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'community-media');

-- Set up RLS policy for authenticated users to upload
CREATE POLICY "Authenticated users can upload community media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'community-media' AND auth.role() = 'authenticated');

-- Set up RLS policy for users to delete their own media
CREATE POLICY "Users can delete their own community media"
ON storage.objects FOR DELETE
USING (bucket_id = 'community-media' AND auth.uid() = owner);

-- Set up RLS policy for users to update their own media
CREATE POLICY "Users can update their own community media"
ON storage.objects FOR UPDATE
USING (bucket_id = 'community-media' AND auth.uid() = owner);

-- Create index on bucket_id for faster queries
CREATE INDEX IF NOT EXISTS idx_storage_objects_bucket_community
ON storage.objects(bucket_id)
WHERE bucket_id = 'community-media';
