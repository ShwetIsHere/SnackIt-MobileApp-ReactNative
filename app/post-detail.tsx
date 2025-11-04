import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabase';
import {
  fetchCommunityPosts,
  likePost,
  unlikePost,
  addComment,
  fetchPostComments,
  deletePost,
  CommunityPost,
  PostComment,
} from '../utils/community';

export default function PostDetailScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { postId } = useLocalSearchParams();
  const [post, setPost] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentingLoading, setCommentingLoading] = useState(false);

  useEffect(() => {
    if (postId) {
      loadPost();
      loadComments();
    }
  }, [postId]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const { data: posts } = await fetchCommunityPosts(1000);
      const foundPost = posts?.find((p: CommunityPost) => p.id === postId);
      setPost(foundPost || null);
    } catch (error) {
      console.error('Error loading post:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const { data } = await fetchPostComments(postId as string);
      setComments(data || []);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const handleToggleLike = async () => {
    if (!post) return;

    try {
      if (post.liked_by_user) {
        await unlikePost(post.id);
      } else {
        await likePost(post.id);
      }
      await loadPost();
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !post) return;

    try {
      setCommentingLoading(true);
      await addComment(post.id, newComment.trim());
      setNewComment('');
      await loadComments();
      await loadPost();
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setCommentingLoading(false);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;

    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePost(post.id);
              Alert.alert('Success', 'Post deleted');
              router.back();
            } catch (error) {
              console.error('Error deleting post:', error);
              Alert.alert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  if (!post) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <Ionicons name="alert-circle-outline" size={48} color="#666" />
        <Text className="text-gray-400 mt-4">Post not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-green-500">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      className="flex-1 bg-black"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-800">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold">Post</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView className="flex-1">
          {/* Post Header */}
          <View className="flex-row items-center justify-between px-4 py-3">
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
              <TouchableOpacity onPress={handleDeletePost}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </TouchableOpacity>
            )}
          </View>

          {/* Media */}
          {post.image_url && (
            <View className="w-full aspect-square bg-gray-900">
              {post.media_type === 'video' ? (
                <Video
                  source={{ uri: post.image_url }}
                  style={{ width: '100%', height: '100%' }}
                  useNativeControls
                  resizeMode={ResizeMode.COVER}
                  isLooping
                />
              ) : (
                <Image
                  source={{ uri: post.image_url }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              )}
            </View>
          )}

          {/* Actions */}
          <View className="flex-row items-center px-4 py-3">
            <TouchableOpacity onPress={handleToggleLike} className="mr-4">
              <Ionicons
                name={post.liked_by_user ? 'heart' : 'heart-outline'}
                size={28}
                color={post.liked_by_user ? '#ef4444' : 'white'}
              />
            </TouchableOpacity>
            <TouchableOpacity className="mr-4">
              <Ionicons name="chatbubble-outline" size={26} color="white" />
            </TouchableOpacity>
            <TouchableOpacity>
              <Ionicons name="paper-plane-outline" size={26} color="white" />
            </TouchableOpacity>
          </View>

          {/* Likes Count */}
          <Text className="text-white font-semibold px-4 pb-2">
            {post.likes_count} {post.likes_count === 1 ? 'like' : 'likes'}
          </Text>

          {/* Caption */}
          {post.caption && (
            <View className="px-4 pb-3">
              <Text className="text-white">
                <Text className="font-semibold">{post.username}</Text>{' '}
                {post.caption}
              </Text>
            </View>
          )}

          {/* Comments */}
          <View className="px-4 pb-4">
            <Text className="text-gray-400 text-sm mb-3">
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </Text>
            {comments.map((comment) => (
              <View key={comment.id} className="mb-3">
                <Text className="text-white">
                  <Text className="font-semibold">{comment.username}</Text>{' '}
                  {comment.comment_text}
                </Text>
                <Text className="text-gray-500 text-xs mt-1">
                  {new Date(comment.created_at).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Comment Input */}
        <View className="border-t border-gray-800 px-4 py-3 flex-row items-center">
          <TextInput
            className="flex-1 bg-gray-800 text-white px-4 py-2 rounded-full mr-2"
            placeholder="Add a comment..."
            placeholderTextColor="#6b7280"
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity 
            onPress={handleAddComment}
            disabled={!newComment.trim() || commentingLoading}
          >
            <Ionicons 
              name="send" 
              size={24} 
              color={newComment.trim() && !commentingLoading ? '#22c55e' : '#6b7280'} 
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
