import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../utils/supabase';
import { fetchUserPosts, likePost, unlikePost, CommunityPost } from '../../utils/community';
import { UserProfile } from '../../types';
import { router, useFocusEffect } from 'expo-router';

const { width } = Dimensions.get('window');
const imageSize = (width - 6) / 3;

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    full_name: '',
  });
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [activeTab, setActiveTab] = useState<'grid' | 'saved'>('grid');
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const loadFollowCounts = useCallback(async () => {
    if (!user?.id) return;

    try {
      // Get followers count (people who follow you)
      const { data: followers } = await supabase
        .from('follows')
        .select('id')
        .eq('following_id', user.id);

      // Get following count (people you follow)
      const { data: following } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user.id);

      setFollowersCount(followers?.length || 0);
      setFollowingCount(following?.length || 0);
      
      console.log('📊 Follow counts loaded:', {
        followers: followers?.length || 0,
        following: following?.length || 0
      });
    } catch (error) {
      console.error('❌ Error loading follow counts:', error);
    }
  }, [user?.id]);

  const loadProfile = useCallback(async () => {
    // Don't try to load profile if user is not logged in
    if (!user?.id) {
      console.log('⚠️ No user logged in, skipping profile load');
      setLoading(false);
      return;
    }

    try {
      console.log('📥 Loading profile for user:', user.id);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('❌ Error loading profile:', error);
      }

      if (data) {
        console.log('✅ Profile loaded successfully!');
        console.log('   - Username:', data.username || '(not set)');
        console.log('   - Full name:', data.full_name || '(not set)');
        console.log('   - Email:', data.email);
        setProfile(data);
      } else {
        console.log('⚠️ No profile found, using defaults');
        setProfile({
          username: '',
          full_name: '',
          email: user?.email || '',
        });
      }

      // Load community posts for this user
      const { data: posts } = await fetchUserPosts(user.id);
      setCommunityPosts(posts || []);
      
      // Load follow counts
      await loadFollowCounts();
    } catch (error) {
      console.error('❌ Error:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.email]);

  // Reload profile when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('👁️ Profile screen focused - reloading profile...');
      loadProfile();
    }, [loadProfile])
  );

  // Real-time subscription for follow changes
  useEffect(() => {
    if (!user?.id) return;

    console.log('🔔 Setting up real-time follow subscription for user:', user.id);

    // Subscribe to changes in follows table
    const followsChannel = supabase
      .channel('profile-follows-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'follows',
          filter: `follower_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('🔄 Follow change detected (you following someone):', payload);
          loadFollowCounts();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'follows',
          filter: `following_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('🔄 Follow change detected (someone following you):', payload);
          loadFollowCounts();
        }
      )
      .subscribe();

    return () => {
      console.log('🔕 Cleaning up follow subscription');
      supabase.removeChannel(followsChannel);
    };
  }, [user?.id, loadFollowCounts]);

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  // If no user, show message (should be redirected by layout)
  if (!user) {
    return (
      <View className="flex-1 justify-center items-center bg-black p-6">
        <Ionicons name="person-circle-outline" size={80} color="#6b7280" />
        <Text className="text-gray-400 text-center mt-4 text-lg">
          No user logged in
        </Text>
        <Text className="text-gray-500 text-center mt-2 text-sm">
          Redirecting to login...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <ScrollView>
        {/* Profile Header */}
        <View className="p-4">
          {/* Profile Info */}
          <View className="flex-row items-center mb-4">
            {/* Profile Picture */}
            <View className="w-20 h-20 rounded-full bg-gray-800 items-center justify-center mr-4">
              <Text className="text-white text-3xl">
                {(profile.username || profile.full_name || user?.email || 'U')[0].toUpperCase()}
              </Text>
            </View>

            {/* Stats */}
            <View className="flex-1 flex-row justify-around">
              <View className="items-center">
                <Text className="text-white font-bold text-base">{communityPosts.length}</Text>
                <Text className="text-gray-400 text-xs">Posts</Text>
              </View>
              <View className="items-center">
                <Text className="text-white font-bold text-base">{followersCount}</Text>
                <Text className="text-gray-400 text-xs">Followers</Text>
              </View>
              <View className="items-center">
                <Text className="text-white font-bold text-base">{followingCount}</Text>
                <Text className="text-gray-400 text-xs">Following</Text>
              </View>
            </View>
          </View>

          {/* Name and Bio */}
          <View className="mb-4">
            <Text className="text-white font-semibold text-base">
              {profile.username || profile.full_name || 'User'}
            </Text>
            <Text className="text-gray-400 text-xs mt-1">
              {profile.full_name || user?.email}
            </Text>

            <Text className="text-white text-sm mt-2">
              🍳 Food lover | Recipe creator
            </Text>
            <Text className="text-white text-sm">
              📍 Your kitchen adventures
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2 mb-4">
            <TouchableOpacity
              className="flex-1 bg-gray-800 rounded-lg py-2"
              onPress={() => router.push('../edit-profile')}
            >
              <Text className="text-white text-center font-semibold text-sm">
                Edit Profile
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-gray-800 rounded-lg py-2"
              onPress={handleSignOut}
            >
              <Text className="text-white text-center font-semibold text-sm">
                Sign Out
              </Text>
            </TouchableOpacity>
          </View>

          {/* Story Highlights - Removed as per user request */}
        </View>

        {/* Tabs */}
        <View className="flex-row border-t border-gray-800">
          <TouchableOpacity
            className="flex-1 py-3 items-center border-b-2"
            style={{ borderBottomColor: activeTab === 'grid' ? '#fff' : 'transparent' }}
            onPress={() => setActiveTab('grid')}
          >
            <Ionicons
              name="grid"
              size={24}
              color={activeTab === 'grid' ? '#fff' : '#6b7280'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 py-3 items-center border-b-2"
            style={{ borderBottomColor: activeTab === 'saved' ? '#fff' : 'transparent' }}
            onPress={() => setActiveTab('saved')}
          >
            <Ionicons
              name="bookmark"
              size={24}
              color={activeTab === 'saved' ? '#fff' : '#6b7280'}
            />
          </TouchableOpacity>
        </View>

        {/* Posts Grid */}
        <View>
          {communityPosts.length === 0 ? (
            <View className="py-12 items-center">
              <Ionicons name="images-outline" size={48} color="#666" />
              <Text className="text-gray-400 mt-4">No community posts yet</Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap">
              {communityPosts.map((post) => (
                <TouchableOpacity
                  key={post.id}
                  style={{
                    width: imageSize,
                    height: imageSize,
                    margin: 1,
                  }}
                  className="relative bg-black"
                  onPress={() => {
                    // Navigate to post detail
                    router.push({
                      pathname: '/post-detail',
                      params: { postId: post.id }
                    });
                  }}
                >
                  {post.media_type === 'video' ? (
                    <>
                      <Image
                        source={{ uri: post.image_url }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                      <View className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Ionicons name="play-circle" size={32} color="white" />
                      </View>
                    </>
                  ) : (
                    <Image
                      source={{ uri: post.image_url }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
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
