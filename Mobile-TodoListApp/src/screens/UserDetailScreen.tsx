import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Globe, Calendar, Folder } from 'lucide-react-native';
import { SHADOWS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { apiClient } from '../api/apiClient';
import { Todo, User } from '../types';
import { getAssetUrl } from '../constants/config';
import { formatDateIndo, getAvatarColor, getInitials } from '../utils/date';

export const UserDetailScreen = ({ navigation, route }: any) => {
  const user: User = route.params.user;
  const { colors, isDark, showToast } = useTheme();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUserTodos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.getUserPublicTodos(user.id);
      setTodos(res || []);
    } catch (e: any) {
      showToast(e?.message || 'Gagal memuat tugas publik pengguna');
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadUserTodos();
  }, [loadUserTodos]);

  const avatarBg = getAvatarColor(user.username || user.id);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.container}>
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: colors.inputBg, borderColor: colors.border },
            ]}
          >
            <ChevronLeft size={19} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Profil Mahasiswa
          </Text>
          <View style={{ width: 36 }} />
        </View>

        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View
              style={[
                styles.profileCard,
                { backgroundColor: colors.card, borderColor: colors.border },
                !isDark && SHADOWS.sm,
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
                <Text style={styles.avatarText}>
                  {getInitials(user.name, user.username)}
                </Text>
              </View>
              <Text style={[styles.userName, { color: colors.text }]}>
                {user.name || user.username}
              </Text>
              <Text style={[styles.userHandle, { color: colors.primary }]}>
                @{user.username}
              </Text>
              {user.email ? (
                <Text
                  style={[styles.userEmail, { color: colors.textSecondary }]}
                >
                  {user.email}
                </Text>
              ) : null}

              <View
                style={[
                  styles.countBadge,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Folder size={13} color="#F59E0B" />
                <Text style={[styles.countText, { color: colors.primaryText }]}>
                  {todos.length} Tugas Publik
                </Text>
              </View>

              <View
                style={[
                  styles.divider,
                  { backgroundColor: colors.borderLight },
                ]}
              />
              <Text style={[styles.feedHeading, { color: colors.text }]}>
                Daftar Tugas yang Dibagikan
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const imageUrl = getAssetUrl(item.imagePath);

            return (
              <View
                style={[
                  styles.todoCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  !isDark && SHADOWS.sm,
                ]}
              >
                <View style={styles.todoHeader}>
                  {item.category ? (
                    <View
                      style={[
                        styles.catBadge,
                        { backgroundColor: colors.primaryLight },
                      ]}
                    >
                      <Text
                        style={[styles.catText, { color: colors.primaryText }]}
                      >
                        {item.category}
                      </Text>
                    </View>
                  ) : (
                    <View />
                  )}

                  <View
                    style={[
                      styles.publicBadge,
                      { backgroundColor: colors.publicBg },
                    ]}
                  >
                    <Globe size={11} color={colors.publicText} />
                    <Text
                      style={[styles.publicText, { color: colors.publicText }]}
                    >
                      Publik
                    </Text>
                  </View>
                </View>

                <Text style={[styles.todoTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                {item.description ? (
                  <Text
                    style={[styles.todoDesc, { color: colors.textSecondary }]}
                    numberOfLines={3}
                  >
                    {item.description}
                  </Text>
                ) : null}

                {imageUrl && (
                  <Image
                    source={{ uri: imageUrl }}
                    style={[styles.todoImg, { borderColor: colors.border }]}
                    resizeMode="cover"
                  />
                )}

                {item.dueDate ? (
                  <View style={styles.todoFooter}>
                    <Calendar size={13} color={colors.primary} />
                    <Text
                      style={[
                        styles.todoDate,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Due: {formatDateIndo(item.dueDate)}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          }}
          ListEmptyComponent={
            loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : (
              <View style={styles.centerBox}>
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  Pengguna ini belum membagikan tugas publik.
                </Text>
              </View>
            )
          }
        />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 16,
  },
  profileCard: {
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 18,
  },
  avatar: {
    width: 66,
    height: 66,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  userName: {
    fontSize: 17,
    fontWeight: '800',
  },
  userHandle: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 12,
    marginTop: 3,
  },
  countBadge: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    width: '100%',
    height: 1,
    marginVertical: 16,
  },
  feedHeading: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '800',
  },
  todoCard: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  todoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  catText: {
    fontSize: 11,
    fontWeight: '700',
  },
  publicBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  publicText: {
    fontSize: 11,
    fontWeight: '700',
  },
  todoTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  todoDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 8,
  },
  todoImg: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 4,
    marginBottom: 8,
  },
  todoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  todoDate: {
    fontSize: 11,
    fontWeight: '600',
  },
  centerBox: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
  },
});
