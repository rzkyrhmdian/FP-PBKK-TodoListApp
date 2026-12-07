import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Image as ImageIcon,
  Trash2,
  Check,
  UploadCloud,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { SHADOWS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { apiClient } from '../api/apiClient';
import { Todo } from '../types';
import { getAssetUrl } from '../constants/config';
import { MobileSwitch } from '../components/MobileSwitch';
import {
  combineDateAndTimeToIso,
  extractDateKey,
  extractTimeHHMM,
  getTodayDateKey,
  normalizePriority,
  toDateKey,
} from '../utils/date';

const DEFAULT_CATEGORIES = ['PBKK', 'Kuliah', 'Pribadi'];

export const CreateTaskScreen = ({ navigation, route }: any) => {
  const { colors, isDark, showToast } = useTheme();
  const editingTodo: Todo | undefined = route?.params?.todo;
  const initialDateParam: string | undefined = route?.params?.initialDate;

  const tomorrowKey = (() => {
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    return toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
  })();

  const initialCategories = (() => {
    const set = new Set(DEFAULT_CATEGORIES);
    if (editingTodo?.category) set.add(editingTodo.category);
    return Array.from(set);
  })();

  const [title, setTitle] = useState(editingTodo?.title || '');
  const [description, setDescription] = useState(editingTodo?.description || '');
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [category, setCategory] = useState(editingTodo?.category || 'PBKK');
  const [addingCat, setAddingCat] = useState(false);
  const [customCat, setCustomCat] = useState('');

  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    editingTodo ? normalizePriority(editingTodo.priority) : 'high'
  );

  const [dueDateKey, setDueDateKey] = useState<string>(
    editingTodo?.dueDate
      ? extractDateKey(editingTodo.dueDate)
      : initialDateParam || tomorrowKey
  );
  const [dueTime, setDueTime] = useState<string>(
    editingTodo?.dueDate ? extractTimeHHMM(editingTodo.dueDate) : '23:59'
  );

  const [imagePath, setImagePath] = useState<string | undefined>(
    editingTodo?.imagePath
  );
  const [attachmentName, setAttachmentName] = useState<string | null>(
    editingTodo?.imagePath ? editingTodo.imagePath.split('/').pop() || 'lampiran.png' : null
  );
  const [attachmentSize, setAttachmentSize] = useState<string | null>(
    editingTodo?.imagePath ? 'Gambar terlampir' : null
  );

  const [isPublic, setIsPublic] = useState<boolean>(editingTodo?.isPublic ?? false);
  const [emailReminder, setEmailReminder] = useState<boolean>(
    editingTodo ? !editingTodo.reminderSent : true
  );

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  const cleanupUnsavedUpload = async (pathToClean?: string) => {
    if (pathToClean && pathToClean !== editingTodo?.imagePath) {
      const filename = pathToClean.split('/').pop();
      if (filename) {
        try {
          await apiClient.deleteUploadedFile(filename);
        } catch {
          // ignore if already removed
        }
      }
    }
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        showToast('Izin galeri diperlukan untuk mengunggah gambar');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setUploadingImage(true);

        await cleanupUnsavedUpload(imagePath);

        const filename = asset.fileName || `task_${Date.now()}.jpg`;
        const uploadRes = await apiClient.uploadImage(
          asset.uri,
          filename,
          asset.mimeType || 'image/jpeg'
        );

        setImagePath(uploadRes.imagePath);
        setAttachmentName(filename);
        if (asset.fileSize) {
          setAttachmentSize(`${Math.max(1, Math.round(asset.fileSize / 1024))} KB`);
        } else {
          setAttachmentSize('Gambar siap');
        }
        showToast('Gambar berhasil diunggah');
      }
    } catch (e: any) {
      showToast(e?.message || 'Gagal mengunggah gambar');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    const oldPath = imagePath;
    setImagePath(undefined);
    setAttachmentName(null);
    setAttachmentSize(null);
    await cleanupUnsavedUpload(oldPath);
  };

  const handleBack = async () => {
    await cleanupUnsavedUpload(imagePath);
    navigation.goBack();
  };

  const applyDateOffset = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDueDateKey(toDateKey(d.getFullYear(), d.getMonth(), d.getDate()));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setTitleError('Judul tugas wajib diisi');
      return;
    }

    const finalCategory = addingCat && customCat.trim()
      ? customCat.trim()
      : category;

    if (finalCategory && !categories.includes(finalCategory)) {
      setCategories((prev) => [...prev, finalCategory]);
    }

    const isoDueDate = combineDateAndTimeToIso(dueDateKey, dueTime);

    try {
      setLoading(true);
      if (editingTodo) {
        const updatePayload: Partial<Todo> = {
          title: title.trim(),
          description: description.trim() || undefined,
          category: finalCategory || undefined,
          priority,
          dueDate: isoDueDate,
          isPublic,
          imagePath: imagePath ?? (editingTodo.imagePath ? '' : undefined),
        };
        await apiClient.updateTodo(editingTodo.id, updatePayload);
        showToast('Perubahan tugas disimpan');
      } else {
        // Strict DTO: never send `completed` or `emailReminder` on POST /todos
        const createPayload: Partial<Todo> = {
          title: title.trim(),
          description: description.trim() || undefined,
          category: finalCategory || undefined,
          priority,
          dueDate: isoDueDate,
          isPublic,
          ...(imagePath ? { imagePath } : {}),
        };
        await apiClient.createTodo(createPayload);
        showToast('Tugas baru berhasil ditambahkan');
      }
      navigation.goBack();
    } catch (e: any) {
      showToast(e?.message || 'Gagal menyimpan tugas');
    } finally {
      setLoading(false);
    }
  };

  const fullImageUrl = getAssetUrl(imagePath);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.container}>
        {/* Header Tunggal (Back + Centered Title + Spacer) */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={[
              styles.backBtn,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            activeOpacity={0.75}
          >
            <ChevronLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {editingTodo ? 'Edit Tugas' : 'Tambah Tugas Baru'}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Judul Tugas */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Judul Tugas <Text style={{ color: '#F43F5E' }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: titleError ? '#F43F5E' : colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Contoh: Selesaikan Presentasi Demo PBKK"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={(v) => {
                setTitle(v);
                if (titleError) setTitleError(null);
              }}
            />
            {titleError && (
              <Text style={styles.errorText}>{titleError}</Text>
            )}
          </View>

          {/* Deskripsi Detail */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Deskripsi Detail
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Tuliskan catatan atau langkah detail (opsional)..."
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Kategori */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Kategori</Text>
            <View style={styles.catRow}>
              {categories.map((cat) => {
                const active = !addingCat && category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      setAddingCat(false);
                      setCustomCat('');
                    }}
                    style={[
                      styles.catPill,
                      {
                        backgroundColor: active ? '#4F46E5' : colors.card,
                        borderColor: active ? '#4F46E5' : colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.catPillText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                onPress={() => setAddingCat((prev) => !prev)}
                style={[
                  styles.addCatPill,
                  {
                    backgroundColor: addingCat
                      ? colors.primaryLight
                      : 'transparent',
                    borderColor: addingCat ? '#4F46E5' : colors.border,
                  },
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.addCatText,
                    { color: addingCat ? colors.primaryText : colors.textSecondary },
                  ]}
                >
                  + Baru
                </Text>
              </TouchableOpacity>
            </View>

            {addingCat && (
              <TextInput
                style={[
                  styles.customCatInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="Nama kategori baru..."
                placeholderTextColor={colors.textMuted}
                value={customCat}
                onChangeText={setCustomCat}
                autoFocus
              />
            )}
          </View>

          {/* Tingkat Prioritas */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Tingkat Prioritas
            </Text>
            <View style={styles.priorityGrid}>
              {(
                [
                  {
                    id: 'low',
                    label: 'Rendah',
                    dot: '#10B981',
                    activeBg: colors.priorityLowBg,
                    activeBorder: '#10B981',
                    activeText: colors.priorityLowText,
                  },
                  {
                    id: 'medium',
                    label: 'Sedang',
                    dot: '#F59E0B',
                    activeBg: colors.priorityMediumBg,
                    activeBorder: '#F59E0B',
                    activeText: colors.priorityMediumText,
                  },
                  {
                    id: 'high',
                    label: 'Tinggi',
                    dot: '#F43F5E',
                    activeBg: colors.priorityHighBg,
                    activeBorder: '#F43F5E',
                    activeText: colors.priorityHighText,
                  },
                ] as const
              ).map((p) => {
                const active = priority === p.id;
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => setPriority(p.id)}
                    style={[
                      styles.priorityBtn,
                      {
                        backgroundColor: active ? p.activeBg : colors.card,
                        borderColor: active ? p.activeBorder : colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[styles.prioDot, { backgroundColor: p.dot }]}
                    />
                    <Text
                      style={[
                        styles.prioLabel,
                        { color: active ? p.activeText : colors.textSecondary },
                      ]}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Tenggat Waktu (Due Date + Time) */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Tenggat Waktu (Due Date)
            </Text>
            <View style={styles.dateGrid}>
              <TextInput
                style={[
                  styles.dateInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textMuted}
                value={dueDateKey}
                onChangeText={setDueDateKey}
              />
              <TextInput
                style={[
                  styles.timeInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="23:59"
                placeholderTextColor={colors.textMuted}
                value={dueTime}
                onChangeText={setDueTime}
              />
            </View>

            <View style={styles.quickDatesRow}>
              {[
                { label: 'Hari Ini', days: 0 },
                { label: 'Besok', days: 1 },
                { label: '+3 Hari', days: 3 },
                { label: '+7 Hari', days: 7 },
              ].map((q) => {
                const target = new Date();
                target.setDate(target.getDate() + q.days);
                const key =
                  q.days === 0
                    ? getTodayDateKey()
                    : toDateKey(
                        target.getFullYear(),
                        target.getMonth(),
                        target.getDate()
                      );
                const active = dueDateKey === key;
                return (
                  <TouchableOpacity
                    key={q.label}
                    onPress={() => applyDateOffset(q.days)}
                    style={[
                      styles.quickDateChip,
                      {
                        backgroundColor: active
                          ? colors.primaryLight
                          : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickDateText,
                        {
                          color: active
                            ? colors.primaryText
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {q.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Lampiran Gambar (Multer Upload) */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Lampiran Gambar (Multer Upload)
            </Text>

            {attachmentName || fullImageUrl ? (
              <View
                style={[
                  styles.attachmentCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.attachmentLeft}>
                  {fullImageUrl ? (
                    <Image
                      source={{ uri: fullImageUrl }}
                      style={styles.attachmentThumb}
                    />
                  ) : (
                    <View
                      style={[
                        styles.attachmentIconBox,
                        { backgroundColor: colors.primaryLight },
                      ]}
                    >
                      <ImageIcon size={20} color={colors.primary} />
                    </View>
                  )}

                  <View style={styles.attachmentInfo}>
                    <Text
                      style={[styles.attachmentTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {attachmentName || 'lampiran-gambar.png'}
                    </Text>
                    <Text style={styles.attachmentSub}>
                      {attachmentSize || 'Gambar terlampir'} • Gambar terlampir
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleRemoveImage}
                  style={styles.removeAttachBtn}
                  activeOpacity={0.75}
                >
                  <Trash2 size={14} color="#F43F5E" />
                  <Text style={styles.removeAttachText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={pickImage}
                disabled={uploadingImage}
                style={[
                  styles.dropzone,
                  {
                    backgroundColor: isDark
                      ? 'rgba(15, 23, 42, 0.6)'
                      : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.8}
              >
                {uploadingImage ? (
                  <>
                    <ActivityIndicator color={colors.primary} />
                    <Text
                      style={[styles.dropzoneTitle, { color: colors.primaryText }]}
                    >
                      Mengunggah gambar...
                    </Text>
                  </>
                ) : (
                  <>
                    <UploadCloud size={24} color={colors.primary} />
                    <Text style={[styles.dropzoneTitle, { color: colors.text }]}>
                      Pilih gambar lampiran
                    </Text>
                    <Text
                      style={[styles.dropzoneSub, { color: colors.textMuted }]}
                    >
                      PNG, JPG, GIF, WEBP maks. 5MB
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Toggle Pengaturan (Tugas Publik & Email Reminder H-1) */}
          <View
            style={[
              styles.settingsCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  Tugas Publik
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  Tampilkan tugas ini di halaman Jelajahi
                </Text>
              </View>
              <MobileSwitch checked={isPublic} onChange={setIsPublic} />
            </View>

            <View
              style={[
                styles.settingDivider,
                { backgroundColor: colors.borderLight },
              ]}
            />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  Email Reminder H-1
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  Kirim pengingat otomatis sebelum tenggat
                </Text>
              </View>
              <MobileSwitch
                checked={emailReminder}
                onChange={setEmailReminder}
              />
            </View>
          </View>

          {/* Tombol Aksi Bawah (2:3) */}
          <View style={styles.bottomActions}>
            <TouchableOpacity
              onPress={handleBack}
              disabled={loading}
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: isDark ? colors.card : '#F1F5F9',
                  borderColor: colors.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.cancelBtnText, { color: colors.textSecondary }]}
              >
                Batal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              disabled={loading || uploadingImage}
              style={[
                styles.saveBtn,
                SHADOWS.md,
                (loading || uploadingImage) && { opacity: 0.65 },
              ]}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <View style={styles.saveContent}>
                  <Text style={styles.saveBtnText}>Simpan Tugas</Text>
                  <Check
                    size={16}
                    color="#FFFFFF"
                    strokeWidth={2.5}
                    style={{ marginLeft: 6 }}
                  />
                </View>
              )}
            </TouchableOpacity>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 38,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  textArea: {
    minHeight: 86,
    fontSize: 13,
    lineHeight: 19,
  },
  errorText: {
    marginTop: 5,
    fontSize: 11,
    fontWeight: '600',
    color: '#F43F5E',
  },
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  addCatPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addCatText: {
    fontSize: 12,
    fontWeight: '700',
  },
  customCatInput: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 9,
    fontSize: 13,
  },
  priorityGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
  },
  prioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  prioLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  dateGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  dateInput: {
    flex: 3,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    fontWeight: '600',
  },
  timeInput: {
    flex: 2,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    fontWeight: '600',
  },
  quickDatesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  quickDateChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  quickDateText: {
    fontSize: 11,
    fontWeight: '600',
  },
  attachmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
  },
  attachmentLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  attachmentThumb: {
    width: 42,
    height: 42,
    borderRadius: 12,
  },
  attachmentIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  attachmentSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
    marginTop: 2,
  },
  removeAttachBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginLeft: 8,
  },
  removeAttachText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F43F5E',
  },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dropzoneTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  dropzoneSub: {
    fontSize: 10,
  },
  settingsCard: {
    borderWidth: 1,
    borderRadius: 18,
    marginBottom: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  settingInfo: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  settingSub: {
    fontSize: 11,
    marginTop: 2,
  },
  settingDivider: {
    height: 1,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 2,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 3,
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
