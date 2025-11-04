# Real-Time Community Feature - Deployment Guide

## 🚀 Pre-Deployment Checklist

### Database
- [x] SQL migration file created: `database/create_community_posts.sql`
- [x] Tables created in Supabase
- [x] RLS policies enabled
- [x] Indexes created for performance
- [x] Triggers configured for likes_count

### Application Code
- [x] Community utilities: `utils/community.ts`
- [x] Community screen: `app/(tabs)/community.tsx`
- [x] Environment variables configured: `.env.local`
- [x] TypeScript configuration updated: `tsconfig.json`

### Testing
- [ ] Tested on iOS
- [ ] Tested on Android
- [ ] Tested real-time sync with multiple devices
- [ ] Tested error handling
- [ ] Tested with slow network
- [ ] Tested authentication flow

## 📋 Step-by-Step Deployment

### Phase 1: Database Setup (One-Time)

1. **Access Supabase Dashboard**
   - Go to: https://app.supabase.com
   - Select project: `pecqlvtdmhzfeewpaxhc`

2. **Run Migration**
   - Navigate to: SQL Editor
   - Create new query
   - Copy entire content from `database/create_community_posts.sql`
   - Execute the query
   - Verify tables are created:
     - `community_posts`
     - `post_likes`
     - `post_comments`

3. **Verify RLS Policies**
   - Go to: Authentication → Policies
   - Confirm all policies are listed
   - Test policies are enforced

4. **Check Realtime Status**
   - Go to: Database → Replication
   - Ensure `community_posts`, `post_likes`, `post_comments` have realtime enabled

### Phase 2: Application Deployment

#### Development Environment
```bash
# 1. Install dependencies
npm install

# 2. Configure environment
# .env.local should contain:
EXPO_PUBLIC_SUPABASE_URL=https://pecqlvtdmhzfeewpaxhc.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 3. Start development server
npm start

# 4. Test on simulators
npm run ios
npm run android
```

#### Production Build

**For iOS**
```bash
# Build
eas build --platform ios --auto-submit

# OR local build
npm run prebuild
npm run ios -- --release
```

**For Android**
```bash
# Build
eas build --platform android --auto-submit

# OR local build
npm run prebuild
npm run android -- --release
```

### Phase 3: Testing in Production

1. **Functional Testing**
   - Create a post
   - Like a post
   - Comment on a post
   - Delete own post
   - View comments in real-time

2. **Real-Time Testing**
   - Open app on Device A
   - Open app on Device B
   - Create post on Device A
   - Verify immediate appearance on Device B

3. **Error Scenarios**
   - Test offline mode
   - Test with expired auth token
   - Test with invalid post ID
   - Test network disconnection

4. **Performance Testing**
   - Load 100+ posts
   - Check scroll performance
   - Monitor memory usage
   - Check battery drain

### Phase 4: Monitoring

#### Key Metrics to Monitor

**Real-Time Sync**
- Latency: Time from post creation to appearing on other devices (target: <2 seconds)
- Success rate: % of operations that succeed
- Active subscriptions: Number of active WebSocket connections

**Performance**
- Post load time: Time to fetch posts list
- Comment load time: Time to fetch comments
- Like operation time: Time to toggle like

**Errors**
- Failed operations: Posts/comments that fail
- Network errors: Connection failures
- Auth errors: Authentication failures

#### Monitoring Setup

1. **Supabase Logging**
   - Go to: Logs → Database Events
   - Monitor for errors or slow queries
   - Set up alerts for high error rates

2. **Analytics**
   - Track daily active users
   - Track posts created per day
   - Track engagement metrics (likes, comments)

3. **Error Tracking**
   - Integrate Sentry for crash reporting
   - Monitor console errors
   - Track failed API calls

## 🔧 Troubleshooting Guide

### Issue: Posts not appearing in real-time

**Symptoms**: Post created but doesn't appear on other devices

**Solutions**:
1. Check Supabase Realtime is enabled
   ```sql
   -- In Supabase SQL Editor
   SELECT * FROM pg_publication WHERE pubname = 'supabase_realtime';
   ```

2. Verify WebSocket connection
   ```typescript
   // In browser console
   console.log(supabase.realtime.connection.state);
   ```

3. Check RLS policies
   ```sql
   -- Query should work without auth
   SELECT * FROM community_posts LIMIT 1;
   ```

### Issue: Likes not updating immediately

**Symptoms**: Like count updates with delay or not at all

**Solutions**:
1. Verify triggers are created
   ```sql
   SELECT * FROM pg_trigger WHERE tgname LIKE '%post_like%';
   ```

2. Check trigger function
   ```sql
   SELECT * FROM pg_proc WHERE proname = 'increment_post_likes';
   ```

3. Monitor trigger execution
   ```bash
   # Check Supabase logs for trigger errors
   # Go to: Logs → Postgres Logs
   ```

### Issue: Authentication failing

**Symptoms**: Cannot create posts, showing auth errors

**Solutions**:
1. Verify user is logged in
   ```typescript
   const { data: session } = await supabase.auth.getSession();
   console.log('Session:', session);
   ```

2. Check user profile exists
   ```sql
   SELECT * FROM profiles WHERE id = '<user_id>';
   ```

3. Verify RLS policies allow user
   ```sql
   -- Test INSERT with specific user
   SET request.jwt.claims = '{"sub":"<user_id>"}';
   INSERT INTO community_posts (user_id, username, caption) 
   VALUES ('<user_id>', 'test', 'test caption');
   ```

### Issue: Slow performance with many posts

**Symptoms**: App lags when scrolling, slow post load

**Solutions**:
1. Implement pagination
   ```typescript
   const pageSize = 20;
   const offset = page * pageSize;
   // Use .range(offset, offset + pageSize)
   ```

2. Optimize queries
   ```typescript
   // Add index on frequently queried columns
   CREATE INDEX idx_community_posts_created_at ON community_posts(created_at DESC);
   ```

3. Lazy load comments
   ```typescript
   // Don't load comments until user clicks
   // Only fetch when modal opens
   ```

## 📦 Deployment Checklist

### Pre-Launch
- [ ] Database migration executed successfully
- [ ] All 3 tables created (posts, likes, comments)
- [ ] RLS policies verified
- [ ] Environment variables set correctly
- [ ] App builds without errors
- [ ] All tests passing

### Launch Week
- [ ] Monitor error rates
- [ ] Monitor performance metrics
- [ ] Check real-time latency
- [ ] Review user feedback
- [ ] Monitor server logs

### Post-Launch
- [ ] Set up automated monitoring
- [ ] Plan for scaling if needed
- [ ] Gather user feedback
- [ ] Plan feature enhancements
- [ ] Document any learnings

## 🎯 Success Criteria

- ✅ Posts created within 1 second
- ✅ Real-time sync within 2 seconds
- ✅ Like operations complete within 500ms
- ✅ 99%+ success rate for operations
- ✅ No authentication errors
- ✅ Smooth scroll performance (60 FPS)
- ✅ <5% error rate on operations
- ✅ <100ms average API response time

## 📞 Rollback Plan

If critical issues occur:

1. **Immediate Actions**
   - Disable real-time subscriptions in app
   - Fall back to polling (fetch every 5 seconds)
   - Show warning banner to users

2. **Quick Fix Steps**
   ```typescript
   // In community.tsx - disable realtime
   // Keep polling as fallback
   useEffect(() => {
     const interval = setInterval(loadPosts, 5000);
     return () => clearInterval(interval);
   }, []);
   ```

3. **If Database Issue**
   - Restore from backup
   - Re-run migration
   - Test on staging first

4. **Communication**
   - Notify users of incident
   - Provide status updates
   - Post-incident review

## 📈 Growth Plan

### Phase 2: Enhancements
- [ ] Image uploads to posts
- [ ] User profiles/follow system
- [ ] Post categories/hashtags
- [ ] Search functionality
- [ ] User notifications

### Phase 3: Optimization
- [ ] Implement caching layer
- [ ] Add CDN for images
- [ ] Optimize database queries
- [ ] Load testing at scale
- [ ] Add rate limiting

### Phase 4: Scale
- [ ] Multi-region deployment
- [ ] Database sharding if needed
- [ ] Add GraphQL API
- [ ] Mobile-specific optimizations

## 🔐 Security Reminders

- Never commit `.env.local` to git
- Rotate API keys regularly
- Monitor for unauthorized access
- Keep dependencies updated
- Test RLS policies thoroughly
- Use HTTPS everywhere
- Validate all user inputs
- Sanitize user-generated content

## 📞 Support & Resources

**Documentation**:
- Supabase: https://supabase.com/docs
- React Native: https://reactnative.dev
- Expo: https://docs.expo.dev

**Community**:
- Supabase Discord: https://discord.supabase.com
- React Native Community: https://reactnative.dev/community/overview

**Status Page**:
- Supabase Status: https://status.supabase.com

---
**Deployment Date**: [Fill in when deployed]
**Deployed By**: [Fill in username]
**Version**: 1.0.0
