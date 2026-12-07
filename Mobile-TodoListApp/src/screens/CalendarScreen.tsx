import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  ChevronRight,
  Bell,
  Plus,
  Clock,
} from 'lucide-react-native';
import { SHADOWS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { apiClient } from '../api/apiClient';
import { Todo } from '../types';
import {
  MONTH_NAMES_FULL_ID,
  extractDateKey,
  formatFullDateIndo,
  formatTimeWIB,
  getPriorityLabel,
  getTodayDateKey,
  normalizePriority,
  toDateKey,
} from '../utils/date';

const DAY_LABELS = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];

export const CalendarScreen = ({ navigation }: any) => {
  const { colors, isDark, showToast } = useTheme();
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const initialDate = useMemo(() => new Date(), []);

  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [currentMonth, setCurrentMonth] = useState<number>(initialDate.getMonth());
  const [currentYear, setCurrentYear] = useState<number>(initialDate.getFullYear());
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadTodos = useCallback(async () => {
    try {
      setLoading(true);
      const rangeStart = new Date(currentYear, currentMonth, 1 - 7);
      const rangeEnd = new Date(currentYear, currentMonth + 1, 7);
      const startDate = toDateKey(
        rangeStart.getFullYear(),
        rangeStart.getMonth(),
        rangeStart.getDate()
      );
      const endDate = toDateKey(
        rangeEnd.getFullYear(),
        rangeEnd.getMonth(),
        rangeEnd.getDate()
      );

      const res = await apiClient.getTodos({
        startDate,
        endDate,
        sortBy: 'dueDate',
        sortOrder: 'asc',
        limit: 150,
      });
      setTodos(res.data || []);
    } catch (e: any) {
      console.warn('Failed to load todos for calendar', e);
    } finally {
      setLoading(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadTodos();
    });
    return unsubscribe;
  }, [navigation, loadTodos]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    setSelectedDateKey(getTodayDateKey());
    setCurrentMonth(now.getMonth());
    setCurrentYear(now.getFullYear());
  };

  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const startOffset = (firstDayIndex + 6) % 7;
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells: Array<{
      day: number;
      month: number;
      year: number;
      dateKey: string;
      isCurrentMonth: boolean;
    }> = [];

    const prevM = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevY = currentMonth === 0 ? currentYear - 1 : currentYear;
    for (let i = startOffset - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      cells.push({
        day,
        month: prevM,
        year: prevY,
        dateKey: toDateKey(prevY, prevM, day),
        isCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        month: currentMonth,
        year: currentYear,
        dateKey: toDateKey(currentYear, currentMonth, day),
        isCurrentMonth: true,
      });
    }

    const nextM = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextY = currentMonth === 11 ? currentYear + 1 : currentYear;
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remaining; day++) {
      cells.push({
        day,
        month: nextM,
        year: nextY,
        dateKey: toDateKey(nextY, nextM, day),
        isCurrentMonth: false,
      });
    }

    return cells;
  }, [currentMonth, currentYear]);

  const todosByDate = useMemo(() => {
    const map: Record<string, Todo[]> = {};
    todos.forEach((t) => {
      const key = extractDateKey(t.dueDate);
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return map;
  }, [todos]);

  const getDots = (dateKey: string): string[] => {
    const items = todosByDate[dateKey] || [];
    if (items.length === 0) return [];
    const dots: string[] = [];
    if (items.some((t) => normalizePriority(t.priority) === 'high')) {
      dots.push('#F43F5E');
    }
    if (items.some((t) => normalizePriority(t.priority) === 'medium')) {
      dots.push('#F59E0B');
    }
    if (items.some((t) => t.isPublic)) {
      dots.push('#0EA5E9');
    }
    if (items.some((t) => normalizePriority(t.priority) === 'low')) {
      dots.push('#10B981');
    }
    return dots;
  };

  const handleToggleCompleted = async (todo: Todo) => {
    const nextCompleted = !todo.completed;
    setTodos((prev) =>
      prev.map((t) => (t.id === todo.id ? { ...t, completed: nextCompleted } : t))
    );
    try {
      await apiClient.updateTodo(todo.id, { completed: nextCompleted });
      showToast(nextCompleted ? 'Tugas ditandai selesai' : 'Tugas diaktifkan kembali');
    } catch (e: any) {
      showToast(e?.message || 'Gagal memperbarui status tugas');
      loadTodos();
    }
  };

  const selectedAgenda = todosByDate[selectedDateKey] || [];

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
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.headerTitle, { color: colors.text }]}>
                Kalender & Deadline
              </Text>
              <Text
                style={[styles.headerSubtitle, { color: colors.textSecondary }]}
              >
                Pantau tenggat waktu tugas & reminder
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleToday}
              style={[
                styles.todayPill,
                {
                  backgroundColor: colors.primaryLight,
                  borderColor: colors.primaryBorder,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.todayPillText, { color: colors.primaryText }]}>
                Hari Ini
              </Text>
            </TouchableOpacity>
          </View>

          {/* Kartu Kalender */}
          <View
            style={[
              styles.calendarCard,
              { backgroundColor: colors.card, borderColor: colors.border },
              !isDark && SHADOWS.sm,
            ]}
          >
            {/* Kontrol Bulan */}
            <View style={styles.monthHeader}>
              <TouchableOpacity
                onPress={handlePrevMonth}
                style={styles.navBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <ChevronLeft size={18} color={colors.textSecondary} />
              </TouchableOpacity>
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {MONTH_NAMES_FULL_ID[currentMonth]} {currentYear}
              </Text>
              <TouchableOpacity
                onPress={handleNextMonth}
                style={styles.navBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <ChevronRight size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Nama Hari */}
            <View style={styles.weekdaysRow}>
              {DAY_LABELS.map((day) => (
                <Text
                  key={day}
                  style={[styles.weekdayText, { color: colors.textMuted }]}
                >
                  {day}
                </Text>
              ))}
            </View>

            {/* Grid Tanggal */}
            <View style={styles.grid}>
              {calendarDays.map((cell) => {
                const isSelected = cell.dateKey === selectedDateKey;
                const isToday = cell.dateKey === todayKey;
                const dots = getDots(cell.dateKey);

                return (
                  <TouchableOpacity
                    key={cell.dateKey}
                    style={styles.dayCell}
                    onPress={() => {
                      setSelectedDateKey(cell.dateKey);
                      if (!cell.isCurrentMonth) {
                        setCurrentMonth(cell.month);
                        setCurrentYear(cell.year);
                      }
                    }}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.dayCircle,
                        isSelected && styles.dayCircleSelected,
                        !isSelected &&
                          isToday && {
                            borderWidth: 1.5,
                            borderColor: colors.primary,
                          },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayNumber,
                          {
                            color: isSelected
                              ? '#FFFFFF'
                              : isToday
                              ? colors.primary
                              : cell.isCurrentMonth
                              ? colors.text
                              : colors.textMuted,
                            opacity:
                              !isSelected && !isToday && !cell.isCurrentMonth
                                ? 0.45
                                : 1,
                            fontWeight: isSelected || isToday ? '800' : '600',
                          },
                        ]}
                      >
                        {cell.day}
                      </Text>
                    </View>

                    <View style={styles.dotsRow}>
                      {dots.map((dotColor, idx) => (
                        <View
                          key={idx}
                          style={[styles.dot, { backgroundColor: dotColor }]}
                        />
                      ))}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Legenda Bawah */}
            <View
              style={[
                styles.legendBar,
                {
                  backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                },
              ]}
            >
              {[
                { color: '#F43F5E', label: 'Tinggi' },
                { color: '#F59E0B', label: 'Sedang' },
                { color: '#0EA5E9', label: 'Publik' },
                { color: '#10B981', label: 'Rendah' },
              ].map((item) => (
                <View key={item.label} style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: item.color }]}
                  />
                  <Text
                    style={[styles.legendText, { color: colors.textSecondary }]}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Agenda Tanggal Terpilih */}
          <View style={styles.agendaHeader}>
            <Text style={[styles.agendaTitle, { color: colors.text }]}>
              Agenda: {formatFullDateIndo(selectedDateKey)}
            </Text>
            <Text style={[styles.agendaCount, { color: colors.primary }]}>
              {selectedAgenda.length} Deadline
            </Text>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : selectedAgenda.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Tidak ada deadline tugas pada tanggal ini.
              </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('CreateTask', {
                    initialDate: selectedDateKey,
                  })
                }
                style={styles.emptyBtn}
                activeOpacity={0.85}
              >
                <Plus size={14} color="#FFFFFF" />
                <Text style={styles.emptyBtnText}>Buat Tugas di Tanggal Ini</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.agendaList}>
              {selectedAgenda.map((task) => {
                const normalized = normalizePriority(task.priority);
                const priorityLabel = getPriorityLabel(task.priority);
                const priorityDot =
                  normalized === 'high'
                    ? colors.priorityHigh
                    : normalized === 'medium'
                    ? colors.priorityMedium
                    : colors.priorityLow;
                const priorityText =
                  normalized === 'high'
                    ? colors.priorityHighText
                    : normalized === 'medium'
                    ? colors.priorityMediumText
                    : colors.priorityLowText;
                const timeBg =
                  normalized === 'high'
                    ? colors.priorityHighBg
                    : colors.priorityMediumBg;
                const timeText =
                  normalized === 'high'
                    ? colors.priorityHighText
                    : colors.priorityMediumText;
                const cardBorder =
                  normalized === 'high' && !task.completed
                    ? colors.priorityHighCardBorder
                    : colors.border;

                return (
                  <View
                    key={task.id}
                    style={[
                      styles.agendaCard,
                      { backgroundColor: colors.card, borderColor: cardBorder },
                      !isDark && SHADOWS.sm,
                    ]}
                  >
                    {/* Top Row: Jam + Kategori + Prioritas */}
                    <View style={styles.agendaTopRow}>
                      <View
                        style={[styles.timePill, { backgroundColor: timeBg }]}
                      >
                        <Clock size={11} color={timeText} />
                        <Text style={[styles.timeText, { color: timeText }]}>
                          {formatTimeWIB(task.dueDate)}
                        </Text>
                      </View>

                      {task.category ? (
                        <View
                          style={[
                            styles.catPill,
                            { backgroundColor: colors.primaryLight },
                          ]}
                        >
                          <Text
                            style={[styles.catText, { color: colors.primaryText }]}
                          >
                            {task.category}
                          </Text>
                        </View>
                      ) : null}

                      <View style={styles.prioRight}>
                        <View
                          style={[
                            styles.prioDot,
                            { backgroundColor: priorityDot },
                          ]}
                        />
                        <Text style={[styles.prioText, { color: priorityText }]}>
                          {priorityLabel}
                        </Text>
                      </View>
                    </View>

                    {/* Body */}
                    <View style={styles.agendaBody}>
                      <TouchableOpacity
                        style={styles.agendaTextWrap}
                        onPress={() => handleToggleCompleted(task)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.agendaTaskTitle,
                            {
                              color: task.completed
                                ? colors.textMuted
                                : colors.text,
                            },
                            task.completed && styles.completedTitle,
                          ]}
                        >
                          {task.title}
                        </Text>
                        {task.description ? (
                          <Text
                            style={[
                              styles.agendaTaskDesc,
                              { color: colors.textSecondary },
                            ]}
                            numberOfLines={2}
                          >
                            {task.description}
                          </Text>
                        ) : null}
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() =>
                          navigation.navigate('CreateTask', { todo: task })
                        }
                        style={styles.chevronBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <ChevronRight size={17} color={colors.textMuted} />
                      </TouchableOpacity>
                    </View>

                    {/* Reminder Pill */}
                    {!task.completed && !task.reminderSent && (
                      <View
                        style={[
                          styles.reminderPill,
                          { backgroundColor: colors.primaryLight },
                        ]}
                      >
                        <Bell size={13} color="#F59E0B" />
                        <Text
                          style={[
                            styles.reminderText,
                            { color: colors.primaryText },
                          ]}
                        >
                          Reminder Email Scheduler aktif (H-1)
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        {/* FAB (+) passing selected date */}
        <TouchableOpacity
          style={[styles.fab, SHADOWS.md]}
          onPress={() =>
            navigation.navigate('CreateTask', { initialDate: selectedDateKey })
          }
          activeOpacity={0.85}
          accessibilityLabel="Tambah Tugas Baru"
        >
          <Plus size={25} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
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
    paddingBottom: 100,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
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
  todayPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  todayPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  calendarCard: {
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekdayText: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleSelected: {
    backgroundColor: '#4F46E5',
  },
  dayNumber: {
    fontSize: 12,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    height: 8,
    marginTop: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legendBar: {
    marginTop: 14,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '700',
  },
  agendaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  agendaTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  agendaCount: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingBox: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: 18,
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  agendaList: {
    gap: 12,
  },
  agendaCard: {
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
  },
  agendaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  catPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  catText: {
    fontSize: 11,
    fontWeight: '700',
  },
  prioRight: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  prioDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  prioText: {
    fontSize: 11,
    fontWeight: '700',
  },
  agendaBody: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  agendaTextWrap: {
    flex: 1,
  },
  agendaTaskTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
  },
  agendaTaskDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  chevronBtn: {
    padding: 6,
    borderRadius: 10,
    marginTop: 2,
  },
  reminderPill: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  reminderText: {
    fontSize: 11,
    fontWeight: '700',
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
});
