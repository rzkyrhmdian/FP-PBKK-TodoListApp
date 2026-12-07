import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import {
  Calendar,
  Paperclip,
  Trash2,
  CheckCircle2,
  Check,
  Globe,
  Lock,
  Pencil,
} from 'lucide-react-native';
import { Todo } from '../types';
import { SHADOWS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import {
  formatDateIndo,
  getPriorityLabel,
  isTodayDate,
  normalizePriority,
} from '../utils/date';
import { getAssetUrl } from '../constants/config';

interface TaskCardProps {
  todo: Todo;
  onToggleComplete: (id: string, currentStatus: boolean) => void;
  onEdit?: (todo: Todo) => void;
  onDelete?: (todo: Todo) => void;
  onPressImage?: (imageUri: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  todo,
  onToggleComplete,
  onEdit,
  onDelete,
  onPressImage,
}) => {
  const { colors, isDark } = useTheme();
  const normalized = normalizePriority(todo.priority);
  const priorityLabel = getPriorityLabel(todo.priority);

  const priorityDot =
    normalized === 'high'
      ? colors.priorityHigh
      : normalized === 'medium'
      ? colors.priorityMedium
      : colors.priorityLow;

  const priorityBg =
    normalized === 'high'
      ? colors.priorityHighBg
      : normalized === 'medium'
      ? colors.priorityMediumBg
      : colors.priorityLowBg;

  const priorityBorder =
    normalized === 'high'
      ? colors.priorityHighBorder
      : normalized === 'medium'
      ? colors.priorityMediumBorder
      : colors.priorityLowBorder;

  const priorityText =
    normalized === 'high'
      ? colors.priorityHighText
      : normalized === 'medium'
      ? colors.priorityMediumText
      : colors.priorityLowText;

  const cardBorderColor = todo.completed
    ? colors.border
    : normalized === 'high'
    ? colors.priorityHighCardBorder
    : colors.border;

  const imageUrl = getAssetUrl(todo.imagePath);
  const dueToday = !todo.completed && isTodayDate(todo.dueDate);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: todo.completed
            ? isDark
              ? 'rgba(15, 23, 42, 0.55)'
              : '#F8FAFC'
            : colors.card,
          borderColor: cardBorderColor,
          opacity: todo.completed ? 0.8 : 1,
        },
        !todo.completed && !isDark ? SHADOWS.sm : null,
      ]}
    >
      {/* Baris Badge Atas (tampil saat tugas aktif) */}
      {!todo.completed && (
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.priorityPill,
              { backgroundColor: priorityBg, borderColor: priorityBorder },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: priorityDot }]} />
            <Text style={[styles.priorityText, { color: priorityText }]}>
              {priorityLabel}
            </Text>
          </View>

          {todo.category ? (
            <View
              style={[
                styles.categoryPill,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Text style={[styles.categoryText, { color: colors.primaryText }]}>
                {todo.category}
              </Text>
            </View>
          ) : null}

          <View style={styles.visibilityWrap}>
            {todo.isPublic ? (
              <Globe
                size={12}
                color={colors.publicText}
                style={{ marginRight: 4 }}
              />
            ) : (
              <Lock
                size={12}
                color={colors.textSecondary}
                style={{ marginRight: 4 }}
              />
            )}
            <Text
              style={[
                styles.visibilityText,
                {
                  color: todo.isPublic
                    ? colors.publicText
                    : colors.textSecondary,
                },
              ]}
            >
              {todo.isPublic ? 'Publik' : 'Pribadi'}
            </Text>
          </View>
        </View>
      )}

      {/* Baris Checkbox + Judul & Deskripsi */}
      <View style={styles.mainRow}>
        <TouchableOpacity
          onPress={() => onToggleComplete(todo.id, todo.completed)}
          style={[
            styles.checkboxCircle,
            {
              borderColor: todo.completed
                ? colors.success
                : isDark
                ? '#475569'
                : '#CBD5E1',
              backgroundColor: todo.completed ? colors.success : 'transparent',
            },
          ]}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {todo.completed && (
            <Check size={12} color="#FFFFFF" strokeWidth={3} />
          )}
        </TouchableOpacity>

        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              {
                color: todo.completed ? colors.textMuted : colors.text,
              },
              todo.completed && styles.titleCompleted,
            ]}
            numberOfLines={2}
          >
            {todo.title}
          </Text>
          {todo.description ? (
            <Text
              style={[
                styles.description,
                {
                  color: todo.completed ? colors.textMuted : colors.textSecondary,
                },
              ]}
              numberOfLines={2}
            >
              {todo.description}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Lampiran Gambar */}
      {imageUrl && (
        <TouchableOpacity
          onPress={() => onPressImage && onPressImage(imageUrl)}
          style={[styles.imageThumbnailContainer, { borderColor: colors.border }]}
          activeOpacity={0.85}
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.imageThumbnail}
            resizeMode="cover"
          />
        </TouchableOpacity>
      )}

      {/* Baris Footer Kartu */}
      <View style={[styles.footerRow, { borderTopColor: colors.borderLight }]}>
        {todo.completed ? (
          <View style={styles.footerItem}>
            <CheckCircle2 size={14} color={colors.success} />
            <Text style={[styles.completedText, { color: colors.success }]}>
              Selesai
            </Text>
          </View>
        ) : (
          <View style={styles.footerMetaLeft}>
            {todo.dueDate ? (
              <View style={styles.footerItem}>
                <Calendar
                  size={13}
                  color={dueToday ? colors.priorityHigh : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.dueDateText,
                    {
                      color: dueToday
                        ? colors.priorityHigh
                        : colors.textSecondary,
                      fontWeight: dueToday ? '700' : '500',
                    },
                  ]}
                >
                  {formatDateIndo(todo.dueDate)}
                </Text>
              </View>
            ) : null}

            {todo.imagePath ? (
              <View style={styles.footerItem}>
                <Paperclip size={12} color={colors.primary} />
                <Text style={[styles.attachmentText, { color: colors.primary }]}>
                  1 Gambar
                </Text>
              </View>
            ) : null}
          </View>
        )}

        <View style={styles.actionsGroup}>
          {onEdit && (
            <TouchableOpacity
              onPress={() => onEdit(todo)}
              style={styles.actionBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Pencil size={15} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              onPress={() => onDelete(todo)}
              style={styles.actionBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Trash2 size={15} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  visibilityWrap: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
  },
  visibilityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkboxCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 1,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    marginBottom: 3,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
  },
  imageThumbnailContainer: {
    marginTop: 12,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageThumbnail: {
    width: '100%',
    height: 128,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  footerMetaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    flex: 1,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  completedText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dueDateText: {
    fontSize: 11,
  },
  attachmentText: {
    fontSize: 11,
    fontWeight: '700',
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  actionBtn: {
    padding: 6,
    borderRadius: 10,
  },
});
