import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, Bell, Plus, X } from 'lucide-react-native';
import { SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiClient } from '../api/apiClient';
import { Todo } from '../types';
import { StatCard } from '../components/StatCard';
import { TaskCard } from '../components/TaskCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { getInitials } from '../utils/date';

const PRIORITY_OPTIONS = [
  { key: 'all', label: 'Semua' },
  { key: 'high', label: 'Tinggi' },
  { key: 'medium', label: 'Sedang' },
  { key: 'low', label: 'Rendah' },
];

export const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const { colors, showToast } = useTheme();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [showFilterBar, setShowFilterBar] = useState(false);

  // Global stats from /users/me so numbers stay accurate regardless of filter
  const [totalCount, setTotalCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  // Modals
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [todoPendingDelete, setTodoPendingDelete] = useState<Todo | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadGlobalStats = useCallback(async () => {
    try {
      const profile = await apiClient.getProfile();
      if (profile?.stats) {
        setTotalCount(profile.stats.totalTodos);
        setPendingCount(profile.stats.pendingTodos);
        setCompletedCount(profile.stats.completedTodos);
      }
    } catch {
      // Fallback handled in loadData
    }
  }, []);

  const loadData = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        const res = await apiClient.getTodos({
          search: searchQuery.trim() || undefined,
          category: selectedCategory === 'all' ? undefined : selectedCategory,
          priority: selectedPriority === 'all' ? undefined : selectedPriority,
          limit: 60,
        });

        const items = res.data || [];
        setTodos(items);

        setKnownCategories((prev) => {
          const merged = new Set(prev);
          items.forEach((t) => {
            if (t.category) merged.add(t.category);
          });
          return Array.from(merged);
        });

        if (
          !searchQuery.trim() &&
          selectedCategory === 'all' &&
          selectedPriority === 'all'
        ) {
          setTotalCount(res.meta?.total ?? items.length);
          setPendingCount(
            res.meta?.pendingCount ?? items.filter((t) => !t.completed).length
          );
          setCompletedCount(
            res.meta?.completedCount ?? items.filter((t) => t.completed).length
          );
        }
      } catch (e: any) {
        console.warn('Load todos error:', e);
        showToast(e?.message || 'Gagal memuat daftar tugas');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [searchQuery, selectedCategory, selectedPriority]
  );

  useEffect(() => {
    loadGlobalStats();
    loadData();
  }, [loadData, loadGlobalStats]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadGlobalStats();
      loadData();
    });
    return unsubscribe;
  }, [navigation, loadData, loadGlobalStats]);

  const categoryChips = useMemo(() => {
    const counts: Record<string, number> = {};
    todos.forEach((t) => {
      if (t.category) {
        counts[t.category] = (counts[t.category] || 0) + 1;
      }
    });

    const list = [{ key: 'all', label: `Semua (${totalCount})` }];
    knownCategories.forEach((cat) => {
      const countLabel =
        counts[cat] !== undefined ? ` (${counts[cat]})` : '';
      list.push({ key: cat, label: `${cat}${countLabel}` });
    });
    return list;
  }, [todos, knownCategories, totalCount]);

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: nextStatus } : t))
    );
    setCompletedCount((c) => Math.max(0, c + (nextStatus ? 1 : -1)));
    setPendingCount((p) => Math.max(0, p + (nextStatus ? -1 : 1)));

    try {
      await apiClient.updateTodo(id, { completed: nextStatus });
      loadGlobalStats();
    } catch (err: any) {
      showToast(err?.message || 'Gagal memperbarui status');
      loadData();
      loadGlobalStats();
    }
  };

  const handleConfirmDelete = async () => {
    if (!todoPendingDelete) return;
    try {
      setDeleting(true);
      await apiClient.deleteTodo(todoPendingDelete.id);
      setTodos((prev) => prev.filter((t) => t.id !== todoPendingDelete.id));
      showToast('Tugas berhasil dihapus');
      setTodoPendingDelete(null);
      await Promise.all([loadData(), loadGlobalStats()]);
    } catch (err: any) {
      showToast(err?.message || 'Gagal menghapus tugas');
    } finally {
      setDeleting(false);
    }
  };

  const firstName =
    user?.name?.split(' ')[0] || user?.username || 'Pengguna';
  const initials = getInitials(user?.name, user?.username);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.container}>
        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                loadGlobalStats();
                loadData(true);
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            <View>
              {/* Top Greeting Header */}
              <View style={styles.greetingRow}>
                <View style={styles.greetingLeft}>
                  <View style={styles.avatarWrap}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <View
                      style={[
                        styles.onlineDot,
                        { borderColor: colors.background },
                      ]}
                    />
                  </View>

                  <View>
                    <Text style={[styles.greetingTitle, { color: colors.text }]}>
                      Halo, {firstName}!
                    </Text>
                    <Text
                      style={[
                        styles.greetingSub,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Kamu punya{' '}
                      <Text style={{ color: colors.primary, fontWeight: '700' }}>
                        {pendingCount} tugas aktif
                      </Text>{' '}
                      hari ini
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() =>
                    showToast(
                      pendingCount > 0
                        ? `Pengingat Email H-1 aktif untuk ${pendingCount} tugas`
                        : 'Semua tugas sudah selesai!'
                    )
                  }
                  style={[
                    styles.bellBtn,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                  activeOpacity={0.75}
                >
                  <Bell size={18} color={colors.textSecondary} />
                  {pendingCount > 0 && <View style={styles.bellDot} />}
                </TouchableOpacity>
              </View>

              {/* 3 Kartu Statistik */}
              <View style={styles.statsRow}>
                <StatCard
                  label="Total Tugas"
                  count={totalCount}
                  backgroundColor={colors.statTotalBg}
                  borderColor={colors.statTotalBorder}
                  textColor={colors.statTotalText}
                  subTextColor={colors.statTotalSub}
                />
                <StatCard
                  label="Tertunda"
                  count={pendingCount}
                  backgroundColor={colors.statPendingBg}
                  borderColor={colors.statPendingBorder}
                  textColor={colors.statPendingText}
                  subTextColor={colors.statPendingSub}
                />
                <StatCard
                  label="Selesai"
                  count={completedCount}
                  backgroundColor={colors.statCompletedBg}
                  borderColor={colors.statCompletedBorder}
                  textColor={colors.statCompletedText}
                  subTextColor={colors.statCompletedSub}
                />
              </View>

              {/* Search Bar + Filter Toggle */}
              <View style={styles.searchRow}>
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
                    placeholder="Cari judul, tag, atau deskripsi..."
                    placeholderTextColor={colors.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    returnKeyType="search"
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                      <X size={15} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity
                  onPress={() => setShowFilterBar((prev) => !prev)}
                  style={[
                    styles.filterToggleBtn,
                    {
                      backgroundColor:
                        showFilterBar || selectedPriority !== 'all'
                          ? colors.primary
                          : colors.card,
                      borderColor:
                        showFilterBar || selectedPriority !== 'all'
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  activeOpacity={0.8}
                >
                  <SlidersHorizontal
                    size={16}
                    color={
                      showFilterBar || selectedPriority !== 'all'
                        ? '#FFFFFF'
                        : colors.textSecondary
                    }
                  />
                </TouchableOpacity>
              </View>

              {/* Collapsible Priority Filter Bar */}
              {showFilterBar && (
                <View
                  style={[
                    styles.priorityBar,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.priorityBarLabel, { color: colors.textMuted }]}>
                    Prioritas:
                  </Text>
                  <View style={styles.priorityBarChips}>
                    {PRIORITY_OPTIONS.map((p) => {
                      const active = selectedPriority === p.key;
                      return (
                        <TouchableOpacity
                          key={p.key}
                          onPress={() => setSelectedPriority(p.key)}
                          style={[
                            styles.priorityChip,
                            active && { backgroundColor: colors.primary },
                          ]}
                        >
                          <Text
                            style={[
                              styles.priorityChipText,
                              {
                                color: active
                                  ? '#FFFFFF'
                                  : colors.textSecondary,
                              },
                            ]}
                          >
                            {p.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Horizontal Category Pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScroll}
              >
                {categoryChips.map((chip) => {
                  const active = selectedCategory === chip.key;
                  return (
                    <TouchableOpacity
                      key={chip.key}
                      onPress={() => setSelectedCategory(chip.key)}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: active ? colors.primary : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          { color: active ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {chip.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Section Header */}
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Daftar Tugas
                </Text>
                <Text
                  style={[styles.sectionMeta, { color: colors.textSecondary }]}
                >
                  {pendingCount} aktif • {completedCount} selesai
                </Text>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <TaskCard
              todo={item}
              onToggleComplete={handleToggleComplete}
              onEdit={(t) => navigation.navigate('CreateTask', { todo: t })}
              onDelete={(t) => setTodoPendingDelete(t)}
              onPressImage={(uri) => setPreviewImageUrl(uri)}
            />
          )}
          ListEmptyComponent={
            loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                  Memuat daftar tugas...
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
                  Tidak ada tugas ditemukan
                </Text>
                <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                  Ubah filter atau tekan tombol + untuk membuat tugas baru.
                </Text>
              </View>
            )
          }
        />

        {/* Floating Action Button (+) */}
        <TouchableOpacity
          style={[styles.fab, SHADOWS.md]}
          onPress={() => navigation.navigate('CreateTask')}
          activeOpacity={0.85}
          accessibilityLabel="Tambah Tugas Baru"
        >
          <Plus size={25} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>

        {/* Image Preview Modal */}
        <Modal
          visible={!!previewImageUrl}
          transparent
          animationType="fade"
          onRequestClose={() => setPreviewImageUrl(null)}
        >
          <View style={styles.modalBackdrop}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setPreviewImageUrl(null)}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
            {previewImageUrl && (
              <Image
                source={{ uri: previewImageUrl }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
          </View>
        </Modal>

        {/* Delete Confirmation Card Modal */}
        <ConfirmModal
          visible={!!todoPendingDelete}
          title="Hapus Tugas?"
          description={
            todoPendingDelete
              ? `Tugas "${todoPendingDelete.title}" beserta lampirannya akan dihapus permanen.`
              : ''
          }
          confirmLabel="Ya, Hapus"
          variant="danger"
          loading={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTodoPendingDelete(null)}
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
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 100,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  greetingSub: {
    fontSize: 12,
    marginTop: 2,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F43F5E',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 13,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  filterToggleBtn: {
    width: 42,
    height: 42,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  priorityBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    gap: 6,
  },
  priorityBarLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  priorityBarChips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  priorityChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  priorityChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chipsScroll: {
    paddingVertical: 4,
    gap: 8,
    marginBottom: 14,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  sectionMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 10,
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalClose: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 10,
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  modalImage: {
    width: '92%',
    height: '72%',
  },
});
