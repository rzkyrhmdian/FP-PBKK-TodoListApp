import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Folder, Globe, Calendar, X } from 'lucide-react-native';
import { SHADOWS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { apiClient } from '../api/apiClient';
import { Todo, User } from '../types';
import { getAssetUrl } from '../constants/config';
import {
  formatDateIndo,
  formatRelativeTime,
  getAvatarColor,
  getInitials,
} from '../utils/date';

interface PopularUserItem extends User {
  publicCount: number;
}

export const ExploreScreen = ({ navigation }: any) => {
  const { colors, isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchedUsers, setSearchedUsers] = useState<User[]>([]);
  const [publicTodos, setPublicTodos] = useState<Todo[]>([]);
  const [selectedUsername, setSelectedUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadExploreData = useCallback(async (query = '', isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const trimmed = query.trim();
      const [todosRes, foundUsers] = await Promise.all([
        apiClient.getPublicTodos({
          search: trimmed || undefined,
          limit: 40,
        }),
        trimmed ? apiClient.searchUsers(trimmed) : Promise.resolve([]),
      ]);

      setPublicTodos(todosRes.data || []);
      setSearchedUsers(foundUsers || []);
    } catch (e: any) {
      console.warn('Explore load error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadExploreData('');
  }, [loadExploreData]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadExploreData(searchQuery);
    });
    return unsubscribe;
  }, [navigation, searchQuery, loadExploreData]);

  // Derive popular users from public feed merged with search results
  const popularUsers = useMemo<PopularUserItem[]>(() => {
    const map = new Map<string, PopularUserItem>();
    for (const todo of publicTodos) {
      if (!todo.user) continue;
      const existing = map.get(todo.user.id);
      if (existing) {
        existing.publicCount += 1;
      } else {
        map.set(todo.user.id, {
          id: todo.user.id,
          username: todo.user.username,
          name: todo.user.name || todo.user.username,
          email: '',
          publicCount: 1,
        });
      }
    }

    for (const u of searchedUsers) {
      if (!map.has(u.id)) {
        map.set(u.id, { ...u, publicCount: 0 });
      } else {
        const current = map.get(u.id)!;
        current.email = u.email || current.email;
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.publicCount - a.publicCount
    );
  }, [publicTodos, searchedUsers]);

  const displayedFeed = useMemo(() => {
    if (!selectedUsername) return publicTodos;
    return publicTodos.filter(
      (item) => item.user?.username === selectedUsername
    );
  }, [publicTodos, selectedUsername]);

  const openAuthorProfile = (userObj: {
    id: string;
    username: string;
    name?: string;
    email?: string;
  }) => {
    navigation.navigate('UserDetail', { user: userObj });
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadExploreData(searchQuery, true)}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Jelajahi Pengguna
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: colors.textSecondary }]}
            >
              Temukan rekan kuliah & tugas publik mereka
            </Text>
          </View>

          {/* Search Bar */}
          <View
            style={[
              styles.searchBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Search
              size={16}
              color={colors.textMuted}
              style={{ marginRight: 8 }}
            />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Cari nama, username, atau topik..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              onSubmitEditing={() => loadExploreData(searchQuery)}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setSelectedUsername(null);
                  loadExploreData('');
                }}
              >
                <X size={15} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Pengguna Terpopuler */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Pengguna Terpopuler
            </Text>
            {selectedUsername && (
              <TouchableOpacity onPress={() => setSelectedUsername(null)}>
                <Text style={[styles.resetText, { color: colors.primary }]}>
                  Tampilkan Semua
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.usersScroll}
          >
            {popularUsers.map((u) => {
              const active = selectedUsername === u.username;
              const bg = getAvatarColor(u.username || u.id);

              return (
                <TouchableOpacity
                  key={u.id}
                  onPress={() =>
                    setSelectedUsername((prev) =>
                      prev === u.username ? null : u.username
                    )
                  }
                  onLongPress={() => openAuthorProfile(u)}
                  style={[
                    styles.userCard,
                    {
                      backgroundColor: active
                        ? colors.primaryLight
                        : colors.card,
                      borderColor: active ? '#4F46E5' : colors.border,
                    },
                    !isDark && !active && SHADOWS.sm,
                  ]}
                  activeOpacity={0.8}
                >
                  <View style={styles.userCardTop}>
                    <View style={[styles.userAvatar, { backgroundColor: bg }]}>
                      <Text style={styles.userAvatarText}>
                        {getInitials(u.name, u.username)}
                      </Text>
                    </View>
                    <View style={styles.userMeta}>
                      <Text
                        style={[styles.userName, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {u.name || u.username}
                      </Text>
                      <Text
                        style={[styles.userHandle, { color: colors.textMuted }]}
                        numberOfLines={1}
                      >
                        @{u.username}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.userCardFooter}>
                    <Folder size={13} color="#F59E0B" />
                    <Text
                      style={[
                        styles.publicCountText,
                        { color: colors.primaryText },
                      ]}
                    >
                      {u.publicCount} Tugas Publik
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Tugas Publik Terbaru */}
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.text, marginTop: 18, marginBottom: 12 },
            ]}
          >
            Tugas Publik Terbaru
          </Text>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : displayedFeed.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Belum ada tugas publik yang cocok.
              </Text>
            </View>
          ) : (
            displayedFeed.map((item) => {
              const authorName =
                item.user?.name || item.user?.username || 'Mahasiswa ITS';
              const authorUsername = item.user?.username || 'user';
              const avatarBg = getAvatarColor(authorUsername);
              const imageUrl = getAssetUrl(item.imagePath);

              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => {
                    if (item.user) {
                      openAuthorProfile({
                        id: item.user.id,
                        username: item.user.username,
                        name: item.user.name,
                      });
                    }
                  }}
                  style={[
                    styles.feedCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    !isDark && SHADOWS.sm,
                  ]}
                  activeOpacity={0.85}
                >
                  {/* Author Row */}
                  <View style={styles.feedTopRow}>
                    <View style={styles.feedAuthorLeft}>
                      <View
                        style={[
                          styles.feedAvatar,
                          { backgroundColor: avatarBg },
                        ]}
                      >
                        <Text style={styles.feedAvatarText}>
                          {getInitials(item.user?.name, authorUsername)}
                        </Text>
                      </View>
                      <View style={styles.feedAuthorMeta}>
                        <Text
                          style={[
                            styles.feedAuthorName,
                            { color: colors.text },
                          ]}
                          numberOfLines={1}
                        >
                          {authorName}
                        </Text>
                        <Text
                          style={[
                            styles.feedAuthorSub,
                            { color: colors.textMuted },
                          ]}
                          numberOfLines={1}
                        >
                          {formatRelativeTime(item.createdAt)}
                          {item.category ? ` • ${item.category}` : ''}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.publicPill,
                        { backgroundColor: colors.primaryLight },
                      ]}
                    >
                      <Globe size={11} color={colors.primaryText} />
                      <Text
                        style={[
                          styles.publicPillText,
                          { color: colors.primaryText },
                        ]}
                      >
                        Publik
                      </Text>
                    </View>
                  </View>

                  {/* Task Body */}
                  <Text style={[styles.feedTitle, { color: colors.text }]}>
                    {item.title}
                  </Text>
                  {item.description ? (
                    <Text
                      style={[styles.feedDesc, { color: colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {item.description}
                    </Text>
                  ) : null}

                  {imageUrl && (
                    <Image
                      source={{ uri: imageUrl }}
                      style={[
                        styles.feedImage,
                        { borderColor: colors.border },
                      ]}
                      resizeMode="cover"
                    />
                  )}

                  {/* Footer */}
                  <View
                    style={[
                      styles.feedFooter,
                      { borderTopColor: colors.borderLight },
                    ]}
                  >
                    <View style={styles.feedDueWrap}>
                      <Calendar size={13} color={colors.primary} />
                      <Text
                        style={[
                          styles.feedDueText,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Due: {formatDateIndo(item.dueDate)}
                      </Text>
                    </View>

                    <Text style={[styles.viewDetail, { color: colors.primary }]}>
                      Lihat Detail
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 90,
  },
  header: {
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 44,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  resetText: {
    fontSize: 11,
    fontWeight: '700',
  },
  usersScroll: {
    gap: 10,
    paddingVertical: 2,
  },
  userCard: {
    width: 166,
    borderRadius: 24,
    borderWidth: 1,
    padding: 14,
  },
  userCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  userMeta: {
    flex: 1,
  },
  userName: {
    fontSize: 12,
    fontWeight: '700',
  },
  userHandle: {
    fontSize: 11,
    marginTop: 1,
  },
  userCardFooter: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  publicCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  centerBox: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
  },
  feedCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  feedTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  feedAuthorLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 8,
  },
  feedAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedAvatarText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  feedAuthorMeta: {
    flex: 1,
  },
  feedAuthorName: {
    fontSize: 12,
    fontWeight: '700',
  },
  feedAuthorSub: {
    fontSize: 11,
    marginTop: 1,
  },
  publicPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  publicPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  feedTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  feedDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  feedImage: {
    marginTop: 10,
    width: '100%',
    height: 130,
    borderRadius: 14,
    borderWidth: 1,
  },
  feedFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feedDueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  feedDueText: {
    fontSize: 11,
    fontWeight: '600',
  },
  viewDetail: {
    fontSize: 11,
    fontWeight: '700',
  },
});
