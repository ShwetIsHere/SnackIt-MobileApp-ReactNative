import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../utils/supabase';
import {
  subscribeToPostsRealtime,
  fetchCommunityPosts,
  createPost,
  uploadMedia,
  likePost,
  unlikePost,
  addComment,
  fetchPostComments,
  deletePost,
  CommunityPost,
  PostComment,
} from '../../utils/community';

export default function CommunityScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<CommunityPost[]>([]);
  const [activeTab, setActiveTab] = useState<'general' | 'following'>('general');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostCaption, setNewPostCaption] = useState('');
  const [postingLoading, setPostingLoading] = useState(false);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentingLoading, setCommentingLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string; type: 'photo' | 'video' } | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [showMediaOptions, setShowMediaOptions] = useState(false);

  // Request permissions
  const requestPermissions = async () => {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    const mediaLibraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraPermission.status !== 'granted' || mediaLibraryPermission.status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to camera and media library');
      return false;
    }
    return true;
  };

  // Pick photo from library
  const pickPhoto = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled) {
        setSelectedMedia({
          uri: result.assets[0].uri,
          type: 'photo',
        });
      }
      setShowMediaOptions(false);
    } catch (error) {
      console.error('Error picking photo:', error);
      Alert.alert('Error', 'Failed to pick photo');
    }
  };

  // Pick video from library
  const pickVideo = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        quality: 0.7,
      });

      if (!result.canceled) {
        setSelectedMedia({
          uri: result.assets[0].uri,
          type: 'video',
        });
      }
      setShowMediaOptions(false);
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to pick video');
    }
  };

  // Take photo with camera
  const takePhoto = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled) {
        setSelectedMedia({
          uri: result.assets[0].uri,
          type: 'photo',
        });
      }
      setShowMediaOptions(false);
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  // Handle media upload
  const handleUploadMedia = async () => {
    if (!selectedMedia) return;

    try {
      setUploadingMedia(true);
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const { data, error } = await uploadMedia(
        selectedMedia.uri,
        fileName,
        selectedMedia.type
      );

      if (error) throw error;
      if (data) {
        setSelectedMedia(null);
        return data.publicUrl;
      }
    } catch (error) {
      console.error('Error uploading media:', error);
      Alert.alert('Error', 'Failed to upload media');
      return null;
    } finally {
      setUploadingMedia(false);
    }
  };

  // Handle create post with media
  const handleCreatePost = async () => {
    if (!newPostCaption.trim() && !selectedMedia) {
      Alert.alert('Error', 'Please enter a caption or add media');
      return;
    }

    try {
      setPostingLoading(true);
      let mediaUrl = null;

      // Upload media if selected
      if (selectedMedia) {
        mediaUrl = await handleUploadMedia();
        if (!mediaUrl && selectedMedia) {
          Alert.alert('Error', 'Failed to upload media');
          setPostingLoading(false);
          return;
        }
      }

      const { data, error } = await createPost(newPostCaption, mediaUrl || undefined, selectedMedia?.type);
      if (error) throw error;
      
      setNewPostCaption('');
      setSelectedMedia(null);
      setShowCreatePost(false);
      Alert.alert('Success', 'Post created!');
      await loadPosts();
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post');
    } finally {
      setPostingLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
    
    // Subscribe to real-time updates
    const subscription = subscribeToPostsRealtime(
      (updatedPosts) => {
        setPosts(updatedPosts);
      },
      (error) => {
        console.error('Real-time subscription error:', error);
      }
    );

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, []);

  // Filter posts based on active tab
  useEffect(() => {
    const filterPosts = async () => {
      if (activeTab === 'general') {
        setFilteredPosts(posts);
      } else {
        // Get list of users current user is following
        const { data: followingData } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user?.id);

        const followingIds = followingData?.map(f => f.following_id) || [];
        
        // Filter posts to only show from followed users
        const followingPosts = posts.filter(post => followingIds.includes(post.user_id));
        setFilteredPosts(followingPosts);
      }
    };

    filterPosts();
  }, [posts, activeTab, user?.id]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const { data, error } = await fetchCommunityPosts();
      if (error) throw error;
      if (data) setPosts(data);
    } catch (error) {
      console.error('Error loading posts:', error);
      Alert.alert('Error', 'Failed to load posts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPosts();
  };

  const handleToggleLike = async (post: CommunityPost) => {
    try {
      if (post.liked_by_user) {
        await unlikePost(post.id);
      } else {
        await likePost(post.id);
      }
      await loadPosts();
    } catch (error) {
      console.error('Error toggling like:', error);
      Alert.alert('Error', 'Failed to update like');
    }
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', onPress: () => {}, style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const { error } = await deletePost(postId);
            if (error) throw error;
            Alert.alert('Success', 'Post deleted');
            await loadPosts();
          } catch (error) {
            console.error('Error deleting post:', error);
            Alert.alert('Error', 'Failed to delete post');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleViewComments = async (post: CommunityPost) => {
    try {
      setSelectedPost(post);
      const { data, error } = await fetchPostComments(post.id);
      if (error) throw error;
      if (data) setComments(data);
      setShowComments(true);
    } catch (error) {
      console.error('Error loading comments:', error);
      Alert.alert('Error', 'Failed to load comments');
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedPost) return;

    try {
      setCommentingLoading(true);
      const { data, error } = await addComment(selectedPost.id, newComment);
      if (error) throw error;
      
      setNewComment('');
      const { data: updatedComments } = await fetchPostComments(selectedPost.id);
      if (updatedComments) setComments(updatedComments);
      Alert.alert('Success', 'Comment added!');
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setCommentingLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Header with Create Post Button */}
      <View className="border-b border-gray-800 px-4 py-3 flex-row items-center justify-between">
        <Text className="text-white text-xl font-bold">Community</Text>
        <TouchableOpacity
          onPress={() => setShowCreatePost(true)}
          className="bg-green-600 px-4 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">+ Post</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs: General / Following */}
      <View className="flex-row border-b border-gray-800">
        <TouchableOpacity
          className={`flex-1 py-3 items-center ${activeTab === 'general' ? 'border-b-2 border-green-500' : ''}`}
          onPress={() => setActiveTab('general')}
        >
          <Text className={`font-semibold ${activeTab === 'general' ? 'text-white' : 'text-gray-400'}`}>
            General
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-3 items-center ${activeTab === 'following' ? 'border-b-2 border-green-500' : ''}`}
          onPress={() => setActiveTab('following')}
        >
          <Text className={`font-semibold ${activeTab === 'following' ? 'text-white' : 'text-gray-400'}`}>
            Following
          </Text>
        </TouchableOpacity>
      </View>

      {/* Posts Feed */}
      <ScrollView
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#16a34a"
          />
        }
      >
        {filteredPosts.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <Ionicons name="images-outline" size={48} color="#666" />
            <Text className="text-gray-400 mt-4">
              {activeTab === 'following' ? 'No posts from people you follow' : 'No posts yet'}
            </Text>
          </View>
        ) : (
          filteredPosts.map((post: CommunityPost) => (
            <View key={post.id} className="mb-4 border-b border-gray-800">
              {/* Post Header */}
              <View className="flex-row items-center justify-between px-3 py-3">
                <TouchableOpacity 
                  className="flex-row items-center flex-1"
                  onPress={() => {
                    if (user?.id !== post.user_id) {
                      router.push({
                        pathname: '/user-profile',
                        params: { userId: post.user_id }
                      } as any);
                    }
                  }}
                >
                  <View className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 items-center justify-center mr-3">
                    <Text className="text-white text-sm font-bold">
                      {post.username[0].toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text className="text-white font-semibold">{post.username}</Text>
                    <Text className="text-gray-400 text-xs">
                      {new Date(post.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </TouchableOpacity>
                {user?.id === post.user_id && (
                  <TouchableOpacity onPress={() => handleDeletePost(post.id)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Post Media (Image or Video) */}
              {post.image_url && (
                <>
                  {post.media_type === 'video' ? (
                    <View className="w-full aspect-square bg-black">
                      <Video
                        source={{ uri: post.image_url }}
                        rate={1.0}
                        volume={1.0}
                        isMuted={false}
                        useNativeControls
                        style={{ width: '100%', height: '100%' }}
                      />
                    </View>
                  ) : (
                    <Image
                      source={{ uri: post.image_url }}
                      className="w-full aspect-square"
                      resizeMode="cover"
                    />
                  )}
                </>
              )}

              {/* Post Caption */}
              <View className="px-3 py-2">
                <Text className="text-white">
                  {post.caption}
                </Text>
              </View>

              {/* Post Actions */}
              <View className="flex-row items-center justify-between px-3 py-2 border-t border-gray-800">
                <View className="flex-row items-center space-x-4">
                  <TouchableOpacity 
                    className="flex-row items-center"
                    onPress={() => handleToggleLike(post)}
                  >
                    <Ionicons 
                      name={post.liked_by_user ? "heart" : "heart-outline"} 
                      size={24} 
                      color={post.liked_by_user ? "#dc2626" : "white"} 
                    />
                    <Text className="text-gray-400 text-sm ml-1">
                      {post.likes_count}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    className="flex-row items-center"
                    onPress={() => handleViewComments(post)}
                  >
                    <Ionicons name="chatbubble-outline" size={24} color="white" />
                    <Text className="text-gray-400 text-sm ml-1">
                      {comments.filter(c => c.post_id === post.id).length}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Create Post Modal */}
      <Modal
        visible={showCreatePost}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowCreatePost(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 bg-black"
        >
          <View className="flex-1">
            {/* Modal Header */}
            <View className="border-b border-gray-800 px-4 py-4 flex-row items-center justify-between">
              <TouchableOpacity onPress={() => {
                setShowCreatePost(false);
                setSelectedMedia(null);
              }}>
                <Text className="text-green-600 font-semibold">Cancel</Text>
              </TouchableOpacity>
              <Text className="text-white font-bold">New Post</Text>
              <TouchableOpacity
                onPress={handleCreatePost}
                disabled={postingLoading || uploadingMedia || (!newPostCaption.trim() && !selectedMedia)}
              >
                <Text className={`font-semibold ${
                  postingLoading || uploadingMedia || (!newPostCaption.trim() && !selectedMedia)
                    ? 'text-gray-500' 
                    : 'text-green-600'
                }`}>
                  Post
                </Text>
              </TouchableOpacity>
            </View>

            {/* Media Preview */}
            {selectedMedia && (
              <View className="mx-4 mt-4 relative">
                <Image
                  source={{ uri: selectedMedia.uri }}
                  className="w-full h-48 rounded-lg bg-gray-900"
                  resizeMode="cover"
                />
                <TouchableOpacity
                  onPress={() => setSelectedMedia(null)}
                  className="absolute top-2 right-2 bg-black rounded-full p-2"
                >
                  <Ionicons name="close" size={20} color="white" />
                </TouchableOpacity>
                <View className="absolute bottom-2 left-2 bg-black px-2 py-1 rounded">
                  <Text className="text-white text-xs font-semibold">
                    {selectedMedia.type.toUpperCase()}
                  </Text>
                </View>
              </View>
            )}

            {/* Input Area */}
            <View className="px-4 py-2 flex-1">
              <TextInput
                placeholder="What's on your mind?"
                placeholderTextColor="#666"
                value={newPostCaption}
                onChangeText={setNewPostCaption}
                multiline
                numberOfLines={2}
                maxLength={500}
                className="text-white text-sm bg-gray-900 p-3 rounded-lg mb-4"
                editable={!postingLoading && !uploadingMedia}
              />
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-gray-500 text-sm">
                  {newPostCaption.length}/500
                </Text>
                {(postingLoading || uploadingMedia) && (
                  <ActivityIndicator size="small" color="#16a34a" />
                )}
              </View>

              {/* Media Options */}
              <View className="border-t border-gray-800 pt-4">
                <Text className="text-gray-400 text-sm mb-3">Add Media</Text>
                <View className="flex-row space-x-3">
                  <TouchableOpacity
                    onPress={takePhoto}
                    disabled={postingLoading || uploadingMedia}
                    className="flex-1 bg-gray-900 py-3 rounded-lg items-center border border-gray-800"
                  >
                    <Ionicons name="camera" size={24} color="#16a34a" />
                    <Text className="text-white text-xs mt-1">Take Photo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={pickPhoto}
                    disabled={postingLoading || uploadingMedia}
                    className="flex-1 bg-gray-900 py-3 rounded-lg items-center border border-gray-800"
                  >
                    <Ionicons name="image" size={24} color="#16a34a" />
                    <Text className="text-white text-xs mt-1">Pick Photo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={pickVideo}
                    disabled={postingLoading || uploadingMedia}
                    className="flex-1 bg-gray-900 py-3 rounded-lg items-center border border-gray-800"
                  >
                    <Ionicons name="videocam" size={24} color="#16a34a" />
                    <Text className="text-white text-xs mt-1">Pick Video</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Comments Modal */}
      <Modal
        visible={showComments}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowComments(false)}
      >
        <View className="flex-1 bg-black">
          {/* Modal Header */}
          <View className="border-b border-gray-800 px-4 py-4 flex-row items-center">
            <TouchableOpacity onPress={() => setShowComments(false)}>
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white font-bold ml-4">Comments</Text>
          </View>

          {/* Comments List */}
          <ScrollView className="flex-1 px-4 py-4">
            {comments.map((comment) => (
              <View key={comment.id} className="mb-4 pb-4 border-b border-gray-800">
                <View className="flex-row items-start">
                  <View className="w-8 h-8 rounded-full bg-gray-700 items-center justify-center mr-3 mt-1">
                    <Text className="text-white text-xs font-bold">
                      {comment.username[0].toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-semibold">{comment.username}</Text>
                    <Text className="text-white mt-1">{comment.comment_text}</Text>
                    <Text className="text-gray-500 text-xs mt-2">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Comment Input */}
          <View className="border-t border-gray-800 px-4 py-3">
            <View className="flex-row items-center">
              <TextInput
                placeholder="Add a comment..."
                placeholderTextColor="#666"
                value={newComment}
                onChangeText={setNewComment}
                className="flex-1 text-white text-sm bg-gray-900 px-3 py-2 rounded-full"
                editable={!commentingLoading}
              />
              <TouchableOpacity
                onPress={handleAddComment}
                disabled={commentingLoading || !newComment.trim()}
                className="ml-2"
              >
                {commentingLoading ? (
                  <ActivityIndicator size="small" color="#16a34a" />
                ) : (
                  <Ionicons 
                    name="send" 
                    size={20} 
                    color={newComment.trim() ? "#16a34a" : "#666"} 
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
