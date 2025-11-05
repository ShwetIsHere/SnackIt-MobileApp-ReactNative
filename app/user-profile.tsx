import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabase';
import {
  fetchUserProfile,
  fetchUserPosts,
  toggleFollowUser,
  likePost,
  unlikePost,
  CommunityPost,
} from '../utils/community';

export default function UserProfileScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { userId } = useLocalSearchParams();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    console.log('👤 User profile screen loaded with userId:', userId, 'currentUserId:', user?.id);
    if (userId) {
      loadUserProfile();
      setupRealtimeSubscriptions();
    } else {
      console.error('❌ No userId provided');
      setLoading(false);
    }

    // Cleanup subscriptions on unmount
    return () => {
      supabase.channel('user-profile-follows').unsubscribe();
      supabase.channel('user-profile-posts').unsubscribe();
    };
  }, [userId, user?.id]);

  const setupRealtimeSubscriptions = () => {
    // Subscribe to follow changes
    supabase
      .channel('user-profile-follows')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'follows',
          filter: `following_id=eq.${userId}`,
        },
        async (payload) => {
          console.log('🔄 Follow change detected, reloading counts...', payload);
          
          // Small delay to ensure database transaction is complete
          setTimeout(async () => {
            // Reload follower counts
            const { data: followers } = await supabase
              .from('follows')
              .select('id')
              .eq('following_id', userId as string);
            
            const { data: following } = await supabase
              .from('follows')
              .select('id')
              .eq('follower_id', userId as string);

            setFollowersCount(followers?.length || 0);
            setFollowingCount(following?.length || 0);

            // Update isFollowing status
            const { data: profileData } = await fetchUserProfile(userId as string);
            const newFollowingState = profileData?.isFollowing || false;
            console.log('🔄 Real-time update: Setting isFollowing to', newFollowingState);
            setIsFollowing(newFollowingState);
          }, 500);
        }
      )
      .subscribe();

    // Subscribe to post changes (likes, comments)
    supabase
      .channel('user-profile-posts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_posts',
          filter: `user_id=eq.${userId}`,
        },
        async () => {
          console.log('🔄 Post change detected, reloading posts...');
          const { data: updatedPosts } = await fetchUserPosts(userId as string);
          setPosts(updatedPosts || []);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_likes',
        },
        async () => {
          console.log('🔄 Like change detected, reloading posts...');
          const { data: updatedPosts } = await fetchUserPosts(userId as string);
          setPosts(updatedPosts || []);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_comments',
        },
        async () => {
          console.log('🔄 Comment change detected, reloading posts...');
          const { data: updatedPosts } = await fetchUserPosts(userId as string);
          setPosts(updatedPosts || []);
        }
      )
      .subscribe();
  };

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      console.log('📊 Loading profile - userId:', userId, 'type:', typeof userId);
      console.log('📊 Current user ID:', user?.id, 'type:', typeof user?.id);
      
      const { data: profileData } = await fetchUserProfile(userId as string);
      console.log('🔍 Profile data received:', profileData);
      console.log('🔍 isFollowing from API:', profileData?.isFollowing);
      
      // Fetch posts first to get the user name from post data if profile is missing
      const { data: postsData } = await fetchUserPosts(userId as string);
      setPosts(postsData || []);

      // Fetch follower/following counts
      const { data: followers } = await supabase
        .from('follows')
        .select('id')
        .eq('following_id', userId as string);
      
      const { data: following } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', userId as string);

      setFollowersCount(followers?.length || 0);
      setFollowingCount(following?.length || 0);

      console.log('📊 Follower counts:', {
        followers: followers?.length || 0,
        following: following?.length || 0
      });

      // Double check if current user follows this user
      const { data: followCheck } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user?.id)
        .eq('following_id', userId as string);
      
      const actuallyFollowing = followCheck && followCheck.length > 0;
      console.log('🔍 Direct follow check:', {
        currentUserId: user?.id,
        targetUserId: userId,
        followRecords: followCheck?.length || 0,
        actuallyFollowing
      });

      // If we have posts, get the name from the first post
      let finalProfile = profileData;
      if (postsData && postsData.length > 0 && (!profileData?.full_name || profileData?.full_name === 'User')) {
        finalProfile = {
          ...profileData,
          full_name: postsData[0].username // Use the username from post which has full_name
        };
      }
      
      setProfile(finalProfile);
      
      // Use the direct database check result
      setIsFollowing(actuallyFollowing || false);
      
      console.log('✅ Profile loaded - userId:', userId, 'currentUserId:', user?.id);
      console.log('🔍 Final isFollowing state:', actuallyFollowing);
      console.log('🔍 Should show Follow button:', String(user?.id) !== String(userId));
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFollow = async () => {
    if (followLoading) {
      console.log('⏳ Follow action already in progress, ignoring...');
      return;
    }

    const previousFollowState = isFollowing;
    const previousFollowerCount = followersCount;
    
    try {
      setFollowLoading(true);
      console.log('🎯 Starting follow toggle - current state:', isFollowing);
      console.log('📊 Before update - Followers:', followersCount, 'Following:', followingCount);
      
      // Optimistically update UI immediately
      const newFollowState = !isFollowing;
      setIsFollowing(newFollowState);
      
      // Update THEIR follower count (the person you're following/unfollowing)
      const newFollowerCount = newFollowState ? followersCount + 1 : Math.max(0, followersCount - 1);
      setFollowersCount(newFollowerCount);
      
      console.log('✨ Optimistic update applied - isFollowing:', newFollowState, 'Followers:', newFollowerCount);
      
      const { error } = await toggleFollowUser(userId as string, newFollowState);
      
      if (error) {
        console.error('❌ Follow error:', error);
        // Revert optimistic update on error
        setIsFollowing(previousFollowState);
        setFollowersCount(previousFollowerCount);
        Alert.alert('Error', 'Failed to update follow status. Please try again.');
        setFollowLoading(false);
        return;
      }
      
      console.log('✅ Follow toggle successful in database');
      
      // Wait a bit for database to fully commit
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Verify the state from database
      const { data: profileData } = await fetchUserProfile(userId as string);
      const { data: followers } = await supabase
        .from('follows')
        .select('id')
        .eq('following_id', userId as string);
      
      const { data: following } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', userId as string);

      console.log('📊 Database verification:', {
        isFollowing: profileData?.isFollowing,
        followers: followers?.length,
        following: following?.length
      });

      // Update with actual database state
      const finalFollowState = profileData?.isFollowing || false;
      setIsFollowing(finalFollowState);
      setFollowersCount(followers?.length || 0);
      setFollowingCount(following?.length || 0);
      
      console.log('✨ Final state - Button shows:', finalFollowState ? 'Following' : 'Follow');
    } catch (error) {
      console.error('❌ Error toggling follow:', error);
      // Revert optimistic update on error
      setIsFollowing(previousFollowState);
      setFollowersCount(previousFollowerCount);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setFollowLoading(false);
    }
  };

  // Log whenever isFollowing state changes
  useEffect(() => {
    console.log('🔄 isFollowing state changed to:', isFollowing);
  }, [isFollowing]);

  const handleUnfollow = () => {
    Alert.alert(
      'Unfollow',
      `Are you sure you want to unfollow ${profile?.full_name || 'this user'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unfollow',
          style: 'destructive',
          onPress: handleToggleFollow,
        },
      ]
    );
  };

  const handleLikePost = async (post: CommunityPost) => {
    try {
      if (post.liked_by_user) {
        await unlikePost(post.id);
      } else {
        await likePost(post.id);
      }
      
      // Refresh posts
      const { data: updatedPosts } = await fetchUserPosts(userId as string);
      setPosts(updatedPosts || []);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <ScrollView>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold flex-1 ml-2">Profile</Text>
        </View>

        {/* Profile Info */}
        <View className="px-4 py-6 border-b border-gray-800">
          {/* Profile Picture and Stats */}
          <View className="flex-row items-start mb-6">
            <View className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 items-center justify-center mr-6 border-4 border-green-500">
              <Text className="text-white text-5xl font-bold">
                {profile?.full_name?.[0].toUpperCase() || '?'}
              </Text>
            </View>
            
            {/* Stats */}
            <View className="flex-1 flex-row justify-around">
              <View className="items-center">
                <Text className="text-white text-2xl font-bold">{posts.length}</Text>
                <Text className="text-gray-400 text-xs mt-1">Posts</Text>
              </View>
              <View className="items-center">
                <Text className="text-white text-2xl font-bold">{followersCount}</Text>
                <Text className="text-gray-400 text-xs mt-1">Followers</Text>
              </View>
              <View className="items-center">
                <Text className="text-white text-2xl font-bold">{followingCount}</Text>
                <Text className="text-gray-400 text-xs mt-1">Following</Text>
              </View>
            </View>
          </View>

          {/* Name and Bio */}
          <View className="mb-6">
            <Text className="text-white text-2xl font-bold">{profile?.full_name || 'User'}</Text>
            {profile?.email && (
              <Text className="text-gray-400 text-sm mt-1">{profile.email}</Text>
            )}
            {profile?.bio && (
              <Text className="text-gray-300 text-sm mt-3">{profile.bio}</Text>
            )}
          </View>

          {/* Follow/Share Buttons */}
          <View className="flex-row gap-2">
            {String(user?.id) !== String(userId) ? (
              <>
                {!isFollowing ? (
                  <TouchableOpacity
                    onPress={handleToggleFollow}
                    disabled={followLoading}
                    className="flex-1 py-3 px-4 rounded-lg bg-green-500"
                  >
                    <Text className="text-center font-bold text-base text-white">
                      {followLoading ? 'Loading...' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <>
                    <TouchableOpacity
                      className="flex-1 py-3 px-4 rounded-lg bg-gray-800 border-2 border-gray-600"
                      disabled
                    >
                      <Text className="text-center font-bold text-base text-gray-300">
                        Following
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleUnfollow}
                      disabled={followLoading}
                      className="py-3 px-4 rounded-lg bg-red-500"
                    >
                      <Ionicons name="person-remove" size={20} color="white" />
                    </TouchableOpacity>
                  </>
                )}
                <TouchableOpacity className="py-3 px-4 rounded-lg bg-gray-800">
                  <Ionicons name="share-social" size={20} color="#22c55e" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity 
                  className="flex-1 py-3 px-4 rounded-lg bg-gray-800"
                  onPress={() => router.push('/edit-profile')}
                >
                  <Text className="text-center font-bold text-white text-base">Edit Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity className="py-3 px-4 rounded-lg bg-gray-800">
                  <Ionicons name="share-social" size={20} color="#22c55e" />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Posts Grid */}
        <View className="border-t border-gray-800">
          {/* Tab Icons */}
          <View className="flex-row border-b border-gray-800">
            <TouchableOpacity className="flex-1 py-4 items-center border-b-2 border-green-500">
              <Ionicons name="grid" size={24} color="#22c55e" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-4 items-center">
              <Ionicons name="bookmark-outline" size={24} color="#666" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-4 items-center">
              <Ionicons name="heart-outline" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Posts Grid */}
          {posts.length === 0 ? (
            <View className="py-12 items-center">
              <Ionicons name="images-outline" size={48} color="#666" />
              <Text className="text-gray-400 mt-4">No posts yet</Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap">
              {posts.map((post) => (
                <TouchableOpacity
                  key={post.id}
                  className="w-1/3 aspect-square bg-gray-900 border border-gray-800 relative"
                  onPress={() => {
                    // Navigate to post detail
                    router.push({
                      pathname: '/post-detail',
                      params: { postId: post.id }
                    });
                  }}
                >
                  {post.image_url && (
                    <>
                      <Image
                        source={{ uri: post.image_url }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                      {post.media_type === 'video' && (
                        <View className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <Ionicons name="play-circle" size={40} color="white" />
                        </View>
                      )}
                    </>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
