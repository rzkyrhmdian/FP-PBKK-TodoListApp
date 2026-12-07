import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  Settings,
} from 'lucide-react-native';
import { TodoFlowLogo } from '../components/TodoFlowBrand';
import { SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getCachedApiUrl, setCustomApiUrl } from '../constants/config';

export const LoginScreen = ({ navigation }: any) => {
  const { login } = useAuth();
  const { colors, isDark, showToast } = useTheme();

  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [serverUrl, setServerUrl] = useState(getCachedApiUrl());

  const handleLogin = async () => {
    if (!usernameOrEmail.trim() || !password.trim()) {
      setErrorMsg('Isi username/email dan kata sandi terlebih dahulu.');
      showToast('Isi username dan kata sandi terlebih dahulu');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);
      await login(usernameOrEmail.trim(), password);
      showToast(`Selamat datang kembali, ${usernameOrEmail.trim()}!`);
    } catch (err: any) {
      const msg =
        err?.message || 'Periksa kembali username/email dan kata sandi Anda.';
      setErrorMsg(msg);
      showToast('Gagal masuk ke akun');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!serverUrl.trim()) {
      showToast('Alamat server tidak boleh kosong');
      return;
    }
    try {
      await setCustomApiUrl(serverUrl.trim());
      setShowConfig(false);
      showToast('Alamat server backend berhasil diperbarui');
    } catch (e: any) {
      showToast(e?.message || 'Gagal menyimpan alamat server');
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? colors.background : '#F4F6FF' },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.header}>
            <TodoFlowLogo width={196} isDark={isDark} />
            <Text style={[styles.brandSubtitle, { color: colors.textSecondary }]}>
              Smart Task Management & Email Reminder
            </Text>
          </View>

          {/* Kartu Login */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Masuk ke Akun
            </Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              Gunakan username dan kata sandi akun TodoFlow Anda
            </Text>

            {errorMsg && (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.dangerBg,
                    borderColor: colors.dangerBorder,
                  },
                ]}
              >
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  {errorMsg}
                </Text>
              </View>
            )}

            {/* Username / Email Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                Username atau Email
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Mail
                  size={17}
                  color={colors.textMuted}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.textInput, { color: colors.text }]}
                  placeholder="budi atau nama@student.its.ac.id"
                  placeholderTextColor={colors.textMuted}
                  value={usernameOrEmail}
                  onChangeText={(v) => {
                    setUsernameOrEmail(v);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Kata Sandi Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                Kata Sandi
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Lock
                  size={17}
                  color={colors.textMuted}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.textInput, { color: colors.text }]}
                  placeholder="Masukkan kata sandi"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {showPassword ? (
                    <EyeOff size={17} color={colors.textSecondary} />
                  ) : (
                    <Eye size={17} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Ingat Saya & Lupa Sandi */}
            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberMeContainer}
                onPress={() => setRememberMe((r) => !r)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.checkbox,
                    { borderColor: colors.textMuted },
                    rememberMe && styles.checkboxActive,
                  ]}
                >
                  {rememberMe && (
                    <Check size={11} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>
                <Text
                  style={[
                    styles.rememberMeText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Ingat saya
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  showToast('Hubungi administrator untuk reset kata sandi akun')
                }
              >
                <Text style={[styles.forgotText, { color: colors.primary }]}>
                  Lupa kata sandi?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tombol Masuk Utama */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                loading && styles.submitButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <View style={styles.submitButtonContent}>
                  <Text style={styles.submitButtonText}>Masuk Sekarang</Text>
                  <ArrowRight
                    size={17}
                    color="#FFFFFF"
                    style={{ marginLeft: 8 }}
                  />
                </View>
              )}
            </TouchableOpacity>

            {/* Footer Daftar */}
            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Belum memiliki akun?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={[styles.registerLink, { color: colors.primary }]}>
                  Daftar di sini
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Server Config Toggle (Helpful for Mobile testing on Emulator/LAN) */}
          <TouchableOpacity
            style={styles.configToggle}
            onPress={() => setShowConfig((prev) => !prev)}
          >
            <Settings size={14} color={colors.textMuted} />
            <Text style={[styles.configToggleText, { color: colors.textMuted }]}>
              Backend: {serverUrl}
            </Text>
          </TouchableOpacity>

          {showConfig && (
            <View
              style={[
                styles.configBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.configTitle, { color: colors.text }]}>
                Pengaturan Server API
              </Text>
              <Text
                style={[styles.configSubtitle, { color: colors.textSecondary }]}
              >
                Emulator Android: http://10.0.2.2:3000 • LAN Wi-Fi:
                http://192.168.x.x:3000
              </Text>
              <TextInput
                style={[
                  styles.configInput,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={serverUrl}
                onChangeText={setServerUrl}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.configSaveBtn}
                onPress={handleSaveConfig}
              >
                <Text style={styles.configSaveText}>Simpan Host</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brandSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 3,
    marginBottom: 18,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 16,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  rememberMeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    ...SHADOWS.md,
  },
  submitButtonDisabled: {
    opacity: 0.65,
  },
  submitButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
  registerLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  configToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 6,
  },
  configToggleText: {
    fontSize: 11,
    fontWeight: '500',
  },
  configBox: {
    borderRadius: 18,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
  },
  configTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  configSubtitle: {
    fontSize: 11,
    marginBottom: 10,
    lineHeight: 16,
  },
  configInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 10,
  },
  configSaveBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  configSaveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
