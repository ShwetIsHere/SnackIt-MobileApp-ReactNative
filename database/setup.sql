-- ========================================
-- SnackIt Complete Database Setup
-- ========================================
-- This file contains all required SQL queries to set up the SnackIt database
-- Run this script in your Supabase SQL Editor
-- 
-- Instructions:
-- 1. Go to your Supabase Dashboard
-- 2. Navigate to SQL Editor
-- 3. Copy and paste this entire file
-- 4. Click "Run" to execute all queries
-- ========================================

-- Enable Required Extensions
-- ========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ========================================
-- PROFILES TABLE
-- ========================================
-- Stores user profile information
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT NOT NULL,
    username TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    dietary_preferences JSONB DEFAULT '{
        "diet_type": "any",
        "allergies": [],
        "dislikes": [],
        "preferred_cuisines": []
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Anyone can view profiles"
    ON profiles FOR SELECT
    USING (TRUE);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = id);


-- ========================================
-- GROCERIES TABLE
-- ========================================
-- Stores user grocery items with expiry tracking
CREATE TABLE IF NOT EXISTS groceries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity NUMERIC DEFAULT 1,
    unit TEXT DEFAULT 'piece',
    expiry_date DATE,
    barcode TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE groceries ENABLE ROW LEVEL SECURITY;

-- Groceries Policies
CREATE POLICY "Users can view own groceries"
    ON groceries FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own groceries"
    ON groceries FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own groceries"
    ON groceries FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own groceries"
    ON groceries FOR DELETE
    USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_groceries_user_id ON groceries(user_id);
CREATE INDEX IF NOT EXISTS idx_groceries_category ON groceries(category);


-- ========================================
-- RECIPES TABLE
-- ========================================
-- Stores recipe information
CREATE TABLE IF NOT EXISTS recipes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    cuisine_type TEXT NOT NULL,
    cooking_time INTEGER NOT NULL, -- in minutes
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    servings INTEGER DEFAULT 4,
    ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
    instructions JSONB NOT NULL DEFAULT '[]'::jsonb,
    nutrition_info JSONB,
    tags TEXT[] DEFAULT '{}',
    created_by UUID REFERENCES auth.users(id),
    is_local BOOLEAN DEFAULT FALSE,
    location TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

-- Recipes Policies
CREATE POLICY "Anyone can view recipes"
    ON recipes FOR SELECT
    TO authenticated
    USING (TRUE);

CREATE POLICY "Authenticated users can create recipes"
    ON recipes FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own recipes"
    ON recipes FOR UPDATE
    TO authenticated
    USING (auth.uid() = created_by);

CREATE POLICY "Users can delete own recipes"
    ON recipes FOR DELETE
    TO authenticated
    USING (auth.uid() = created_by);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_recipes_cuisine ON recipes(cuisine_type);
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_recipes_cooking_time ON recipes(cooking_time);


-- ========================================
-- FAVORITE RECIPES TABLE
-- ========================================
-- Stores user's favorite recipes
CREATE TABLE IF NOT EXISTS favorite_recipes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, recipe_id)
);

-- Enable Row Level Security
ALTER TABLE favorite_recipes ENABLE ROW LEVEL SECURITY;

-- Favorite Recipes Policies
CREATE POLICY "Users can view own favorites"
    ON favorite_recipes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can add favorites"
    ON favorite_recipes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove favorites"
    ON favorite_recipes FOR DELETE
    USING (auth.uid() = user_id);

-- Create index
CREATE INDEX IF NOT EXISTS idx_favorite_recipes_user_id ON favorite_recipes(user_id);


-- ========================================
-- MEAL PLANS TABLE
-- ========================================
-- Stores user meal planning
CREATE TABLE IF NOT EXISTS meal_plans (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, date, meal_type)
);

-- Enable Row Level Security
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;

-- Meal Plans Policies
CREATE POLICY "Users can view own meal plans"
    ON meal_plans FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create meal plans"
    ON meal_plans FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update meal plans"
    ON meal_plans FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete meal plans"
    ON meal_plans FOR DELETE
    USING (auth.uid() = user_id);

-- Create index
CREATE INDEX IF NOT EXISTS idx_meal_plans_user_date ON meal_plans(user_id, date);


-- ========================================
-- SHOPPING LIST TABLE
-- ========================================
-- Stores user shopping list items
CREATE TABLE IF NOT EXISTS shopping_list (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    quantity NUMERIC DEFAULT 1,
    unit TEXT DEFAULT 'piece',
    category TEXT NOT NULL,
    is_purchased BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE shopping_list ENABLE ROW LEVEL SECURITY;

-- Shopping List Policies
CREATE POLICY "Users can view own shopping list"
    ON shopping_list FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can add to shopping list"
    ON shopping_list FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update shopping list"
    ON shopping_list FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete from shopping list"
    ON shopping_list FOR DELETE
    USING (auth.uid() = user_id);

-- Create index
CREATE INDEX IF NOT EXISTS idx_shopping_list_user_id ON shopping_list(user_id);


-- ========================================
-- COMMUNITY POSTS TABLE
-- ========================================
-- Stores community social media posts
CREATE TABLE IF NOT EXISTS community_posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    username TEXT NOT NULL,
    user_avatar TEXT,
    caption TEXT NOT NULL,
    image_url TEXT,
    media_type TEXT CHECK (media_type IN ('photo', 'video')) DEFAULT 'photo',
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

-- Community Posts Policies
CREATE POLICY "Anyone can view community posts"
    ON community_posts FOR SELECT
    USING (TRUE);

CREATE POLICY "Authenticated users can create posts"
    ON community_posts FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
    ON community_posts FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
    ON community_posts FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_community_posts_user_id ON community_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON community_posts(created_at DESC);


-- ========================================
-- POST LIKES TABLE
-- ========================================
-- Stores likes on community posts
CREATE TABLE IF NOT EXISTS post_likes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

-- Post Likes Policies
CREATE POLICY "Anyone can view post likes"
    ON post_likes FOR SELECT
    USING (TRUE);

CREATE POLICY "Authenticated users can like posts"
    ON post_likes FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike their likes"
    ON post_likes FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON post_likes(user_id);


-- ========================================
-- POST COMMENTS TABLE
-- ========================================
-- Stores comments on community posts
CREATE TABLE IF NOT EXISTS post_comments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    username TEXT NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;

-- Post Comments Policies
CREATE POLICY "Anyone can view post comments"
    ON post_comments FOR SELECT
    USING (TRUE);

CREATE POLICY "Authenticated users can comment on posts"
    ON post_comments FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
    ON post_comments FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
    ON post_comments FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_user_id ON post_comments(user_id);


-- ========================================
-- FOLLOWS TABLE
-- ========================================
-- Stores user follow relationships
CREATE TABLE IF NOT EXISTS follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

-- Enable Row Level Security
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Follows Policies
CREATE POLICY "Anyone can view follows"
    ON follows FOR SELECT
    USING (TRUE);

CREATE POLICY "Users can follow others"
    ON follows FOR INSERT
    WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow"
    ON follows FOR DELETE
    USING (auth.uid() = follower_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS follows_follower_id_idx ON follows(follower_id);
CREATE INDEX IF NOT EXISTS follows_following_id_idx ON follows(following_id);


-- ========================================
-- FUNCTIONS AND TRIGGERS
-- ========================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_groceries_updated_at ON groceries;
CREATE TRIGGER update_groceries_updated_at
    BEFORE UPDATE ON groceries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_recipes_updated_at ON recipes;
CREATE TRIGGER update_recipes_updated_at
    BEFORE UPDATE ON recipes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_community_posts_updated_at ON community_posts;
CREATE TRIGGER update_community_posts_updated_at
    BEFORE UPDATE ON community_posts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_post_comments_updated_at ON post_comments;
CREATE TRIGGER update_post_comments_updated_at
    BEFORE UPDATE ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to increment likes_count when a like is added
CREATE OR REPLACE FUNCTION increment_post_likes()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE community_posts 
    SET likes_count = likes_count + 1
    WHERE id = NEW.post_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to decrement likes_count when a like is removed
CREATE OR REPLACE FUNCTION decrement_post_likes()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE community_posts 
    SET likes_count = GREATEST(likes_count - 1, 0)
    WHERE id = OLD.post_id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Triggers for like count updates
DROP TRIGGER IF EXISTS post_like_added ON post_likes;
CREATE TRIGGER post_like_added
    AFTER INSERT ON post_likes
    FOR EACH ROW
    EXECUTE FUNCTION increment_post_likes();

DROP TRIGGER IF EXISTS post_like_removed ON post_likes;
CREATE TRIGGER post_like_removed
    AFTER DELETE ON post_likes
    FOR EACH ROW
    EXECUTE FUNCTION decrement_post_likes();

-- Function to increment comments_count when a comment is added
CREATE OR REPLACE FUNCTION increment_post_comments()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE community_posts 
    SET comments_count = comments_count + 1
    WHERE id = NEW.post_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to decrement comments_count when a comment is removed
CREATE OR REPLACE FUNCTION decrement_post_comments()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE community_posts 
    SET comments_count = GREATEST(comments_count - 1, 0)
    WHERE id = OLD.post_id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Triggers for comment count updates
DROP TRIGGER IF EXISTS post_comment_added ON post_comments;
CREATE TRIGGER post_comment_added
    AFTER INSERT ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION increment_post_comments();

DROP TRIGGER IF EXISTS post_comment_removed ON post_comments;
CREATE TRIGGER post_comment_removed
    AFTER DELETE ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION decrement_post_comments();


-- ========================================
-- STORAGE BUCKET SETUP
-- ========================================

-- Create storage bucket for community media (photos and videos)
INSERT INTO storage.buckets (id, name, public)
VALUES ('community-media', 'community-media', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Storage Policies for community-media bucket
DROP POLICY IF EXISTS "Public read access on community-media" ON storage.objects;
CREATE POLICY "Public read access on community-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'community-media');

DROP POLICY IF EXISTS "Authenticated users can upload community media" ON storage.objects;
CREATE POLICY "Authenticated users can upload community media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'community-media' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete their own community media" ON storage.objects;
CREATE POLICY "Users can delete their own community media"
ON storage.objects FOR DELETE
USING (bucket_id = 'community-media' AND auth.uid() = owner);

DROP POLICY IF EXISTS "Users can update their own community media" ON storage.objects;
CREATE POLICY "Users can update their own community media"
ON storage.objects FOR UPDATE
USING (bucket_id = 'community-media' AND auth.uid() = owner);

-- Create index on bucket_id for faster queries
CREATE INDEX IF NOT EXISTS idx_storage_objects_bucket_community
ON storage.objects(bucket_id)
WHERE bucket_id = 'community-media';


-- ========================================
-- REALTIME CONFIGURATION
-- ========================================
-- Enable Realtime for tables that need live updates

-- Enable realtime for community_posts
ALTER PUBLICATION supabase_realtime ADD TABLE community_posts;

-- Enable realtime for post_likes
ALTER PUBLICATION supabase_realtime ADD TABLE post_likes;

-- Enable realtime for post_comments
ALTER PUBLICATION supabase_realtime ADD TABLE post_comments;

-- Enable realtime for follows
ALTER PUBLICATION supabase_realtime ADD TABLE follows;


-- ========================================
-- SAMPLE DATA (OPTIONAL)
-- ========================================
-- Uncomment the following to insert sample recipes for testing

/*
INSERT INTO recipes (title, description, cuisine_type, cooking_time, difficulty, servings, ingredients, instructions, nutrition_info, tags) VALUES
(
    'Classic Margherita Pizza',
    'A simple and delicious Italian pizza with fresh mozzarella, tomatoes, and basil',
    'Italian',
    30,
    'easy',
    4,
    '[
        {"name": "Pizza dough", "quantity": 1, "unit": "piece"},
        {"name": "Tomato sauce", "quantity": 200, "unit": "ml"},
        {"name": "Mozzarella cheese", "quantity": 200, "unit": "g"},
        {"name": "Fresh basil", "quantity": 10, "unit": "leaves"},
        {"name": "Olive oil", "quantity": 2, "unit": "tbsp"}
    ]'::jsonb,
    '[
        {"step": 1, "description": "Preheat oven to 475°F (245°C)"},
        {"step": 2, "description": "Roll out pizza dough on a floured surface"},
        {"step": 3, "description": "Spread tomato sauce evenly over dough"},
        {"step": 4, "description": "Add mozzarella cheese on top"},
        {"step": 5, "description": "Bake for 12-15 minutes until crust is golden"},
        {"step": 6, "description": "Top with fresh basil and olive oil before serving"}
    ]'::jsonb,
    '{"calories": 280, "protein": 12, "carbs": 35, "fat": 10}'::jsonb,
    ARRAY['quick', 'vegetarian', 'italian', 'pizza']
),
(
    'Chicken Tikka Masala',
    'Rich and creamy Indian curry with tender chicken pieces',
    'Indian',
    45,
    'medium',
    4,
    '[
        {"name": "Chicken breast", "quantity": 500, "unit": "g"},
        {"name": "Yogurt", "quantity": 100, "unit": "g"},
        {"name": "Tomato puree", "quantity": 400, "unit": "ml"},
        {"name": "Heavy cream", "quantity": 200, "unit": "ml"},
        {"name": "Garam masala", "quantity": 2, "unit": "tsp"},
        {"name": "Ginger", "quantity": 1, "unit": "tbsp"},
        {"name": "Garlic", "quantity": 3, "unit": "cloves"},
        {"name": "Onion", "quantity": 1, "unit": "piece"}
    ]'::jsonb,
    '[
        {"step": 1, "description": "Marinate chicken in yogurt and spices for 30 minutes"},
        {"step": 2, "description": "Grill or pan-fry chicken until cooked"},
        {"step": 3, "description": "Sauté onions, ginger, and garlic"},
        {"step": 4, "description": "Add tomato puree and spices, simmer"},
        {"step": 5, "description": "Add cream and cooked chicken"},
        {"step": 6, "description": "Simmer until sauce thickens, serve with rice or naan"}
    ]'::jsonb,
    '{"calories": 420, "protein": 35, "carbs": 18, "fat": 25}'::jsonb,
    ARRAY['indian', 'curry', 'spicy', 'main course']
);
*/


-- ========================================
-- SETUP COMPLETE!
-- ========================================
-- Your SnackIt database is now ready to use!
-- 
-- Next steps:
-- 1. Verify all tables were created in the Table Editor
-- 2. Check that the community-media bucket exists in Storage
-- 3. Test authentication by signing up a new user
-- 4. Verify RLS policies are working correctly
-- 
-- For any issues, check the Supabase logs or documentation
-- ========================================
