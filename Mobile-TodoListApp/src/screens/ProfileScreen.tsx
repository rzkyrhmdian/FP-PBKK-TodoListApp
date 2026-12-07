import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Mail,
  Shield,
  Palette,
  Info,
  LogOut,
  ChevronRight,
  Server,
  X,
  Pencil,
} from 'lucide-react-native';
import { SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiClient } from '../api/apiClient';
import { getCachedApiUrl, setCustomApiUrl } from '../constants/config';
import { StatCard } from '../components/StatCard';
import { MobileSwitch } from '../components/MobileSwitch';
import { ConfirmModal } from '../components/ConfirmModal';
import { getInitials } from '../utils/date';

const REMINDER_PREF_KEY = '@todoflow_email_reminder_enabled';

export const ProfileScreen = ({ navigation }: any) => {
  const { user, logout, refreshUser } = useAuth();
  const { colors, isDark, toggleTheme, showToast } = useTheme();

  const [emailReminder, setEmailReminder] = useState(true);
  const [totalTodos, setTotalTodos] = useState(0);
  const [completedTodos, setCompletedTodos] = useState(0);
  const [activeTodos, setActiveTodos] = useState(0);
  const [publicTodos, setPublicTodos] = useState(0);

  // Edit profile modal
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Change password modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Server host modal
  const [showServerModal, setShowServerModal] = useState(false);
  const [serverHost, setServerHost] = useState(getCachedApiUrl());

  // Logout confirm modal
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const profile = await apiClient.getProfile();
      if (profile?.stats) {
        setTotalTodos(profile.stats.totalTodos);
        setCompletedTodos(profile.stats.completedTodos);
        setActiveTodos(profile.stats.pendingTodos);
        setPublicTodos(profile.stats.publicTodos);
      }
      if (profile?.user) {
        setEditName(profile.user.name || '');
        setEditEmail(profile.user.email || '');
      }
    } catch {
      try {
        const res = await apiClient.getTodos({ limit: 100 });
        const all = res.data || [];
        setTotalTodos(res.meta?.total ?? all.length);
        setCompletedTodos(
          res.meta?.completedCount ?? all.filter((t) => t.completed).length
        );
        setActiveTodos(
          res.meta?.pendingCount ?? all.filter((t) => !t.completed).length
        );
        setPublicTodos(all.filter((t) => t.isPublic).length);
      } catch (e) {
        console.warn('Failed to load profile stats', e);
      }
    }
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(REMINDER_PREF_KEY)
      .then((val) => {
        if (val === 'false') setEmailReminder(false);
      })
      .catch(() => {});
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadStats();
    });
    return unsubscribe;
  }, [navigation, loadStats]);

  const handleToggleReminder = (val: boolean) => {
    setEmailReminder(val);
    AsyncStorage.setItem(REMINDER_PREF_KEY, String(val)).catch(() => {});
    showToast(
      val
        ? 'Pengingat Email Harian diaktifkan'
        : 'Pengingat Email Harian dimatikan'
    );
  };

  const handleSaveProfile = async () => {
    if (!editName.trim() || !editEmail.trim()) {
      showToast('Nama dan email tidak boleh kosong');
      return;
    }
    try {
      setSavingProfile(true);
      const res = await apiClient.updateProfile({
        name: editName.trim(),
        email: editEmail.trim(),
      });
      await apiClient.setCurrentUser(res.user);
      await refreshUser();
      setShowEditProfile(false);
      showToast('Profil berhasil diperbarui');
    } catch (e: any) {
      showToast(e?.message || 'Gagal memperbarui profil');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || newPassword.length < 6) {
      showToast('Isi password lama & password baru (min. 6 karakter)');
      return;
    }
    try {
      setSavingPassword(true);
      await apiClient.changePassword(oldPassword, newPassword);
      setOldPassword('');
      setNewPassword('');
      setShowPasswordModal(false);
      showToast('Kata sandi berhasil diperbarui');
    } catch (e: any) {
      showToast(e?.message || 'Gagal mengubah kata sandi');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveServer = async () => {
    if (!serverHost.trim()) {
      showToast('Alamat server tidak boleh kosong');
      return;
    }
    try {
      await setCustomApiUrl(serverHost.trim());
      setShowServerModal(false);
      showToast('Alamat server backend berhasil diubah');
    } catch (e: any) {
      showToast(e?.message || 'Gagal menyimpan alamat server');
    }
  };

  const handleConfirmLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      showToast('Berhasil keluar dari akun');
    } finally {
      setLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  const completionPercent =
    totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;
  const initials = getInitials(user?.name, user?.username);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Profil Pengguna
            </Text>
          </View>

          {/* Kartu Identitas */}
          <View
            style={[
              styles.userCard,
              { backgroundColor: colors.card, borderColor: colors.border },
              !isDark && SHADOWS.sm,
            ]}
          >
            <View style={styles.avatarRow}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setEditName(user?.name || '');
                    setEditEmail(user?.email || '');
                    setShowEditProfile(true);
                  }}
                  style={[
                    styles.editBadge,
                    { borderColor: colors.card },
                  ]}
                  activeOpacity={0.8}
                >
                  <Pencil size={11} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.userInfo}>
                <Text
                  style={[styles.userName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {user?.name || user?.username || 'Pengguna'}
                </Text>
                <Text style={[styles.userHandle, { color: colors.primary }]}>
                  @{user?.username || 'user'}
                </Text>
                <Text
                  style={[styles.userCampus, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  Institut Teknologi Sepuluh Nopember
                </Text>
                <Text
                  style={[styles.userEmail, { color: colors.textMuted }]}
                  numberOfLines={1}
                >
                  {user?.email || 'email@student.its.ac.id'}
                </Text>
              </View>
            </View>
          </View>

          {/* Statistik Aktivitas 2x2 */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Statistik Aktivitas
          </Text>

          <View style={styles.statsGrid}>
            <View style={styles.statsRow}>
              <StatCard
                label="Total Tugas Dibuat"
                count={totalTodos}
                backgroundColor={colors.statTotalBg}
                borderColor={colors.statTotalBorder}
                textColor={colors.statTotalText}
                subTextColor={colors.statTotalSub}
              />
              <StatCard
                label="Tugas Terselesaikan"
                count={completedTodos}
                suffix={`(${completionPercent}%)`}
                backgroundColor={colors.statCompletedBg}
                borderColor={colors.statCompletedBorder}
                textColor={colors.statCompletedText}
                subTextColor={colors.statCompletedSub}
                progressPercent={completionPercent}
              />
            </View>

            <View style={styles.statsRow}>
              <StatCard
                label="Tugas Sedang Aktif"
                count={activeTodos}
                backgroundColor={colors.statPendingBg}
                borderColor={colors.statPendingBorder}
                textColor={colors.statPendingText}
                subTextColor={colors.statPendingSub}
              />
              <StatCard
                label="Tugas Dibagikan Publik"
                count={publicTodos}
                backgroundColor={colors.statPublicBg}
                borderColor={colors.statPublicBorder}
                textColor={colors.statPublicText}
                subTextColor={colors.statPublicSub}
              />
            </View>
          </View>

          {/* Pengaturan & Fitur */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Pengaturan & Fitur
          </Text>

          <View
            style={[
              styles.menuCard,
              { backgroundColor: colors.card, borderColor: colors.border },
              !isDark && SHADOWS.sm,
            ]}
          >
            {/* 1. Pengingat Email Harian */}
            <View style={styles.menuRow}>
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Mail size={16} color={colors.primary} />
              </View>
              <View style={styles.menuInfo}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Pengingat Email Harian
                </Text>
                <Text
                  style={[styles.menuSub, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  Kirim notifikasi otomatis saat H-1 deadline
                </Text>
              </View>
              <MobileSwitch
                checked={emailReminder}
                onChange={handleToggleReminder}
              />
            </View>

            <View
              style={[styles.divider, { backgroundColor: colors.borderLight }]}
            />

            {/* 2. Keamanan & Kata Sandi */}
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setShowPasswordModal(true)}
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.priorityMediumBg },
                ]}
              >
                <Shield size={16} color={colors.priorityMedium} />
              </View>
              <View style={styles.menuInfo}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Keamanan & Kata Sandi
                </Text>
                <Text
                  style={[styles.menuSub, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  Ubah password & manajemen sesi JWT
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </TouchableOpacity>

            <View
              style={[styles.divider, { backgroundColor: colors.borderLight }]}
            />

            {/* 3. Tema Aplikasi */}
            <TouchableOpacity
              style={styles.menuRow}
              onPress={toggleTheme}
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.menuIconBox,
                  {
                    backgroundColor: isDark
                      ? 'rgba(139, 92, 246, 0.16)'
                      : '#F5F3FF',
                  },
                ]}
              >
                <Palette
                  size={16}
                  color={isDark ? '#A78BFA' : '#7C3AED'}
                />
              </View>
              <View style={styles.menuInfo}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Tema Aplikasi
                </Text>
                <Text
                  style={[styles.menuSub, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {isDark ? 'Mode Gelap (Dark Mode)' : 'Mode Terang (Light Mode)'}
                </Text>
              </View>
              <View
                style={[
                  styles.themeBadge,
                  { backgroundColor: colors.mutedBg },
                ]}
              >
                <Text
                  style={[
                    styles.themeBadgeText,
                    { color: isDark ? '#FBBF24' : colors.primary },
                  ]}
                >
                  Ubah
                </Text>
              </View>
            </TouchableOpacity>

            <View
              style={[styles.divider, { backgroundColor: colors.borderLight }]}
            />

            {/* 4. Host Server Backend */}
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setServerHost(getCachedApiUrl());
                setShowServerModal(true);
              }}
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.publicBg },
                ]}
              >
                <Server size={16} color={colors.publicText} />
              </View>
              <View style={styles.menuInfo}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Host Server Backend
                </Text>
                <Text
                  style={[styles.menuSub, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {serverHost}
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </TouchableOpacity>

            <View
              style={[styles.divider, { backgroundColor: colors.borderLight }]}
            />

            {/* 5. Tentang TodoFlow */}
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() =>
                showToast('TodoFlow v1.0.0 • Final Project PPB & PBKK')
              }
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.mutedBg },
                ]}
              >
                <Info size={16} color={colors.textSecondary} />
              </View>
              <View style={styles.menuInfo}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Tentang TodoFlow
                </Text>
                <Text
                  style={[styles.menuSub, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  Versi 1.0.0 • Final Project PBKK & PPB
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Tombol Keluar */}
          <TouchableOpacity
            style={[
              styles.logoutBtn,
              {
                backgroundColor: colors.dangerBg,
                borderColor: colors.dangerBorder,
              },
            ]}
            onPress={() => setShowLogoutConfirm(true)}
            activeOpacity={0.85}
          >
            <LogOut size={16} color={colors.danger} />
            <Text style={[styles.logoutText, { color: colors.danger }]}>
              Keluar dari Akun
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Edit Profile Modal */}
        <Modal
          visible={showEditProfile}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEditProfile(false)}
        >
          <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
            <View
              style={[
                styles.modalCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  Ubah Profil
                </Text>
                <TouchableOpacity onPress={() => setShowEditProfile(false)}>
                  <X size={19} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Nama Lengkap
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={editName}
                onChangeText={setEditName}
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Email
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={editEmail}
                onChangeText={setEditEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfile}
                disabled={savingProfile}
              >
                {savingProfile ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveBtnText}>Simpan Profil</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Change Password Modal */}
        <Modal
          visible={showPasswordModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPasswordModal(false)}
        >
          <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
            <View
              style={[
                styles.modalCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  Ganti Kata Sandi
                </Text>
                <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                  <X size={19} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Kata Sandi Lama
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                secureTextEntry
                placeholder="Masukkan password saat ini"
                placeholderTextColor={colors.textMuted}
                value={oldPassword}
                onChangeText={setOldPassword}
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>
                Kata Sandi Baru
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                secureTextEntry
                placeholder="Minimal 6 karakter"
                placeholderTextColor={colors.textMuted}
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleChangePassword}
                disabled={savingPassword}
              >
                {savingPassword ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveBtnText}>Perbarui Sandi</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Change Server Host Modal */}
        <Modal
          visible={showServerModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowServerModal(false)}
        >
          <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
            <View
              style={[
                styles.modalCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  Ubah Alamat Server Backend
                </Text>
                <TouchableOpacity onPress={() => setShowServerModal(false)}>
                  <X size={19} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
                Emulator Android: http://10.0.2.2:3000{'\n'}
                Perangkat fisik Wi-Fi: http://192.168.x.x:3000{'\n'}
                Web / iOS: http://localhost:3000
              </Text>

              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={serverHost}
                onChangeText={setServerHost}
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveServer}
              >
                <Text style={styles.modalSaveBtnText}>Simpan & Terapkan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Logout Confirmation Card Modal */}
        <ConfirmModal
          visible={showLogoutConfirm}
          title="Keluar dari Akun?"
          description={`Anda sedang masuk sebagai ${
            user?.name || user?.username || 'Pengguna'
          }. Yakin ingin mengakhiri sesi sekarang?`}
          confirmLabel="Ya, Keluar"
          variant="logout"
          loading={loggingOut}
          onConfirm={handleConfirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 96,
  },
  header: {
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  userCard: {
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  editBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
  },
  userHandle: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 1,
  },
  userCampus: {
    fontSize: 11,
    marginTop: 4,
  },
  userEmail: {
    fontSize: 11,
    marginTop: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  statsGrid: {
    gap: 10,
    marginBottom: 22,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  menuCard: {
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 18,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  menuSub: {
    fontSize: 11,
    marginTop: 1,
  },
  divider: {
    height: 1,
  },
  themeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  themeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    ...SHADOWS.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalDesc: {
    fontSize: 11,
    lineHeight: 17,
    marginBottom: 12,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 14,
  },
  modalSaveBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 2,
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
