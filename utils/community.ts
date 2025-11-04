import { supabase } from './supabase';

export interface CommunityPost {
  id: string;
  user_id: string;
  username: string;
  user_avatar?: string;
  caption: string;
  image_url?: string;
  media_type?: 'photo' | 'video';
  likes_count: number;
  created_at: string;
  updated_at: string;
  liked_by_user?: boolean;
  comments_count?: number;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  username: string;
  comment_text: string;
  created_at: string;
}

// Fetch all community posts with real-time updates
export const subscribeToPostsRealtime = (
  callback: (posts: CommunityPost[]) => void,
  onError: (error: Error) => void
) => {
  const subscription = supabase
    .channel('community_posts_realtime')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'community_posts',
      },
      async (_payload: any) => {
        // Fetch fresh data whenever there's a change
        try {
          const { data } = await fetchCommunityPosts();
          if (data) callback(data);
        } catch (error) {
          onError(error as Error);
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'post_likes',
      },
      async (_payload: any) => {
        // Refresh posts when likes change
        try {
          console.log('❤️ Like change detected, refreshing posts...');
          const { data } = await fetchCommunityPosts();
          if (data) callback(data);
        } catch (error) {
          onError(error as Error);
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'post_comments',
      },
      async (_payload: any) => {
        // Refresh posts when comments change
        try {
          console.log('💬 Comment change detected, refreshing posts...');
          const { data } = await fetchCommunityPosts();
          if (data) callback(data);
        } catch (error) {
          onError(error as Error);
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'follows',
      },
      async (_payload: any) => {
        // Refresh posts when follow relationships change
        try {
          console.log('👥 Follow change detected, refreshing posts...');
          const { data } = await fetchCommunityPosts();
          if (data) callback(data);
        } catch (error) {
          onError(error as Error);
        }
      }
    )
    .subscribe();

  return subscription;
};

// Fetch community posts
export const fetchCommunityPosts = async (limit: number = 50) => {
  try {
    const { data: posts, error } = await supabase
      .from('community_posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    // Get current user
    const { data: authData } = await supabase.auth.getUser();
    const currentUserId = authData?.user?.id;

    // Check which posts are liked by current user
    if (currentUserId && posts) {
      const postIds = posts.map((p: any) => p.id);
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .in('post_id', postIds)
        .eq('user_id', currentUserId);

      const likedPostIds = new Set(likes?.map((l: any) => l.post_id) || []);
      
      return {
        data: posts.map((post: any) => ({
          ...post,
          liked_by_user: likedPostIds.has(post.id),
        })),
        error: null,
      };
    }

    return { data: posts, error: null };
  } catch (error) {
    console.error('Error fetching community posts:', error);
    return { data: null, error };
  }
};

// Upload media to storage
export const uploadMedia = async (
  fileUri: string,
  fileName: string,
  mediaType: 'photo' | 'video'
) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    // Determine file extension and content type
    const ext = mediaType === 'photo' ? 'jpg' : 'mp4';
    const contentType = mediaType === 'photo' ? 'image/jpeg' : 'video/mp4';
    
    // Create a unique file path: posts/userId/timestamp-filename
    const timestamp = Date.now();
    const uniqueFileName = `${user.id}/${timestamp}-${fileName}.${ext}`;

    // Create FormData to upload file
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      name: `${fileName}.${ext}`,
      type: contentType,
    } as any);

    // Upload to storage using the posts bucket
    const { data, error } = await supabase.storage
      .from('posts')
      .upload(uniqueFileName, formData, {
        cacheControl: '3600',
        upsert: false,
        contentType: contentType,
      });

    if (error) throw error;

    // Get public URL
    const { data: publicUrl } = supabase.storage
      .from('posts')
      .getPublicUrl(uniqueFileName);

    return {
      data: {
        filePath: uniqueFileName,
        publicUrl: publicUrl.publicUrl,
      },
      error: null,
    };
  } catch (error) {
    console.error('Error uploading media:', error);
    return { data: null, error };
  }
};

// Create a new post
export const createPost = async (
  caption: string,
  imageUrl?: string,
  mediaType?: 'photo' | 'video'
) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    // Get user profile info - create if doesn't exist
    let { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', user.id)
      .single();

    // If profile doesn't exist, create one with default values
    if (!profile || profileError) {
      console.log('⚠️ Profile not found, creating default profile...');
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert([{
          id: user.id,
          email: user.email,
          full_name: user.email?.split('@')[0] || 'User',
          username: user.email?.split('@')[0] || 'user',
          updated_at: new Date().toISOString(),
        }])
        .select('full_name, avatar_url')
        .single();

      if (createError) {
        console.error('❌ Error creating profile:', createError);
        // Use fallback values if creation fails
        profile = {
          full_name: user.email?.split('@')[0] || 'User',
          avatar_url: null
        };
      } else {
        profile = newProfile;
        console.log('✅ Default profile created successfully');
      }
    }

    const { data, error } = await supabase
      .from('community_posts')
      .insert([
        {
          user_id: user.id,
          username: profile.full_name || user.email,
          user_avatar: profile.avatar_url,
          caption,
          image_url: imageUrl,
          media_type: mediaType || null,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating post:', error);
    return { data: null, error };
  }
};

// Delete a post
export const deletePost = async (postId: string) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('community_posts')
      .delete()
      .eq('id', postId)
      .eq('user_id', user.id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting post:', error);
    return { error };
  }
};

// Like a post
export const likePost = async (postId: string) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('post_likes')
      .insert([
        {
          post_id: postId,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error liking post:', error);
    return { data: null, error };
  }
};

// Unlike a post
export const unlikePost = async (postId: string) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', user.id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error unliking post:', error);
    return { error };
  }
};

// Add a comment
export const addComment = async (postId: string, commentText: string) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    // Get user profile info
    const { data: profile } = await supabase
      .from('profiles')
      .select('username')
      .eq('id', user.id)
      .single();

    if (!profile) throw new Error('User profile not found');

    const { data, error } = await supabase
      .from('post_comments')
      .insert([
        {
          post_id: postId,
          user_id: user.id,
          username: profile.username || user.email,
          comment_text: commentText,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error adding comment:', error);
    return { data: null, error };
  }
};

// Fetch comments for a post
export const fetchPostComments = async (postId: string) => {
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching comments:', error);
    return { data: null, error };
  }
};

// Subscribe to comments for a post
export const subscribeToCommentsRealtime = (
  postId: string,
  callback: (comments: PostComment[]) => void,
  onError: (error: Error) => void
) => {
  const subscription = supabase
    .channel(`post_${postId}_comments`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'post_comments',
        filter: `post_id=eq.${postId}`,
      },
      async (_payload: any) => {
        try {
          const { data } = await fetchPostComments(postId);
          if (data) callback(data);
        } catch (error) {
          onError(error as Error);
        }
      }
    )
    .subscribe();

  return subscription;
};

// Delete a comment
export const deleteComment = async (commentId: string) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('post_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', user.id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting comment:', error);
    return { error };
  }
};

// Fetch user profile with follow status
export const fetchUserProfile = async (userId: string) => {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);

    if (error && error.code !== 'PGRST116') throw error;

    if (!profile || profile.length === 0) {
      return { 
        data: { 
          id: userId,
          full_name: 'User',
          email: '',
          isFollowing: false 
        }, 
        error: null 
      };
    }

    const userProfile = profile[0];

    // Get current user
    const { data: authData } = await supabase.auth.getUser();
    const currentUserId = authData?.user?.id;

    // Check if current user follows this user
    let isFollowing = false;
    if (currentUserId && currentUserId !== userId) {
      const { data: followData } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', currentUserId)
        .eq('following_id', userId);
      
      isFollowing = (followData && followData.length > 0) || false;
      console.log('👥 Follow status check:', {
        currentUserId,
        targetUserId: userId,
        followRecords: followData?.length,
        isFollowing
      });
    }

    return { data: { ...userProfile, isFollowing }, error: null };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return { data: null, error };
  }
};

// Fetch user's posts
export const fetchUserPosts = async (userId: string) => {
  try {
    const { data: posts, error } = await supabase
      .from('community_posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Get current user
    const { data: authData } = await supabase.auth.getUser();
    const currentUserId = authData?.user?.id;

    // Check which posts are liked by current user
    if (currentUserId && posts) {
      const postIds = posts.map((p: any) => p.id);
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .in('post_id', postIds)
        .eq('user_id', currentUserId);

      const likedPostIds = new Set(likes?.map((l: any) => l.post_id) || []);
      
      return {
        data: posts.map((post: any) => ({
          ...post,
          liked_by_user: likedPostIds.has(post.id),
        })),
        error: null,
      };
    }

    return { data: posts, error: null };
  } catch (error) {
    console.error('Error fetching user posts:', error);
    return { data: null, error };
  }
};

// Toggle follow user
export const toggleFollowUser = async (userId: string, follow: boolean) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const currentUserId = authData?.user?.id;

    console.log('🔄 Toggle follow:', { currentUserId, userId, follow });

    if (!currentUserId) throw new Error('User not authenticated');
    if (currentUserId === userId) throw new Error('Cannot follow yourself');

    if (follow) {
      // Check if already following to avoid duplicate key error
      const { data: existingFollow } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', currentUserId)
        .eq('following_id', userId)
        .maybeSingle();

      console.log('📊 Existing follow check:', existingFollow);

      // Only insert if not already following
      if (!existingFollow) {
        const { data, error } = await supabase
          .from('follows')
          .insert([{
            follower_id: currentUserId,
            following_id: userId,
          }])
          .select();
        
        if (error) {
          console.error('❌ Insert follow error:', error);
          throw error;
        }
        console.log('✅ Follow inserted:', data);
      } else {
        console.log('⚠️ Already following');
      }
    } else {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', currentUserId)
        .eq('following_id', userId);
      
      if (error) {
        console.error('❌ Delete follow error:', error);
        throw error;
      }
      console.log('✅ Unfollow successful');
    }

    return { error: null };
  } catch (error) {
    console.error('❌ Error toggling follow:', error);
    return { error };
  }
};
