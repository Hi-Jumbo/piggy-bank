import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert, Appearance, Platform } from 'react-native';

export interface Denomination {
  value: number;
  label: string;
  accent: string;
  type: 'note' | 'coin';
}

export const HKD_DENOMINATIONS: Denomination[] = [
  { value: 1000, label: '$1000', accent: '#FF9F0A', type: 'note' },
  { value: 500, label: '$500', accent: '#AC8E68', type: 'note' },
  { value: 100, label: '$100', accent: '#FF453A', type: 'note' },
  { value: 50, label: '$50', accent: '#30D158', type: 'note' },
  { value: 20, label: '$20', accent: '#0A84FF', type: 'note' },
  { value: 10, label: '$10', accent: '#BF5AF2', type: 'note' },
  { value: 5, label: '$5', accent: '#8E8E93', type: 'coin' },
  { value: 2, label: '$2', accent: '#8E8E93', type: 'coin' },
  { value: 1, label: '$1', accent: '#8E8E93', type: 'coin' },
  { value: 0.5, label: '$0.5', accent: '#D4A359', type: 'coin' },
  { value: 0.2, label: '$0.2', accent: '#D4A359', type: 'coin' },
  { value: 0.1, label: '$0.1', accent: '#D4A359', type: 'coin' },
];

export const ZERO_COUNTS: Record<string, number> = {
  '1000': 0,
  '500': 0,
  '100': 0,
  '50': 0,
  '20': 0,
  '10': 0,
  '5': 0,
  '2': 0,
  '1': 0,
  '0.5': 0,
  '0.2': 0,
  '0.1': 0,
};

export interface LogEntry {
  id: string;
  denomination: number;
  delta: number;
  timestamp: number;
  note?: string;
}

export type ReminderFreq = 'off' | 'daily' | 'weekly' | 'monthly';
export type DisplayLayout = 'list' | 'grid';
export type SortOrder = 'desc' | 'asc';

interface PiggyContextType {
  isLoaded: boolean;
  counts: Record<string, number>;
  logs: LogEntry[];
  piggyTotal: number;
  totalPieces: number;
  isDark: boolean;
  setIsDark: (v: boolean) => void;
  lang: 'en' | 'zh';
  setLang: (v: 'en' | 'zh') => void;
  layout: DisplayLayout;
  setLayout: (v: DisplayLayout) => void;
  sortOrder: SortOrder;
  setSortOrder: (v: SortOrder) => void;
  reminderFreq: ReminderFreq;
  reminderHour: number;
  reminderMinute: number;
  reminderWeekday: number;
  reminderDayOfMonth: number;
  updateCount: (value: number, delta: number) => void;
  editLog: (id: string, newDelta: number, newNote?: string) => void;
  deleteLog: (id: string) => void;
  clearLogs: (scope: 'month' | 'all') => void;
  updateReminder: (
    freq: ReminderFreq,
    hour: number,
    minute: number,
    weekday: number,
    dayOfMonth: number
  ) => Promise<void>;
  t: (en: string, zh: string) => string;
  palette: {
    bg: string;
    groupedCard: string;
    secondaryFill: string;
    label: string;
    secondaryLabel: string;
    tertiaryLabel: string;
    separator: string;
    glassBorder: string;
    glassTint: string;
    tint: string;
  };
}

const STORAGE_KEY = '@piggy_bank_persisted_v3';

const PiggyContext = createContext<PiggyContextType | null>(null);

export function PiggyProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>(ZERO_COUNTS);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const [isDark, setIsDark] = useState<boolean>(false);
  const [lang, setLang] = useState<'en' | 'zh'>('en');
  const [layout, setLayout] = useState<DisplayLayout>('list');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [reminderFreq, setReminderFreq] = useState<ReminderFreq>('off');
  const [reminderHour, setReminderHour] = useState<number>(20);
  const [reminderMinute, setReminderMinute] = useState<number>(0);
  const [reminderWeekday, setReminderWeekday] = useState<number>(1);
  const [reminderDayOfMonth, setReminderDayOfMonth] = useState<number>(1);

  const t = (en: string, zh: string) => (lang === 'zh' ? zh : en);

  const palette = {
    bg: isDark ? '#000000' : '#F2F2F7',
    groupedCard: isDark ? '#1C1C1E' : '#FFFFFF',
    secondaryFill: isDark ? 'rgba(118, 118, 128, 0.24)' : 'rgba(118, 118, 128, 0.12)',
    label: isDark ? '#FFFFFF' : '#000000',
    secondaryLabel: isDark ? 'rgba(235, 235, 245, 0.6)' : 'rgba(60, 60, 67, 0.6)',
    tertiaryLabel: isDark ? 'rgba(235, 235, 245, 0.3)' : 'rgba(60, 60, 67, 0.3)',
    separator: isDark ? 'rgba(84, 84, 88, 0.65)' : 'rgba(60, 60, 67, 0.18)',
    glassBorder: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.75)',
    glassTint: isDark ? 'rgba(28, 28, 30, 0.62)' : 'rgba(255, 255, 255, 0.68)',
    tint: '#007AFF',
  };

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p.counts) setCounts({ ...ZERO_COUNTS, ...p.counts });
          if (Array.isArray(p.logs)) setLogs(p.logs);
          if (typeof p.isDark === 'boolean') setIsDark(p.isDark);
          if (p.lang) setLang(p.lang);
          if (p.layout) setLayout(p.layout);
          if (p.sortOrder) setSortOrder(p.sortOrder);
          if (p.reminderFreq) setReminderFreq(p.reminderFreq);
          if (typeof p.reminderHour === 'number') setReminderHour(p.reminderHour);
          if (typeof p.reminderMinute === 'number') setReminderMinute(p.reminderMinute);
          if (typeof p.reminderWeekday === 'number') setReminderWeekday(p.reminderWeekday);
          if (typeof p.reminderDayOfMonth === 'number') setReminderDayOfMonth(p.reminderDayOfMonth);
        }
      } catch (e) {
        console.warn('Storage load failed:', e);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        counts,
        logs,
        isDark,
        lang,
        layout,
        sortOrder,
        reminderFreq,
        reminderHour,
        reminderMinute,
        reminderWeekday,
        reminderDayOfMonth,
      })
    ).catch((e) => console.warn('Storage save failed:', e));
  }, [
    isLoaded,
    counts,
    logs,
    isDark,
    lang,
    layout,
    sortOrder,
    reminderFreq,
    reminderHour,
    reminderMinute,
    reminderWeekday,
    reminderDayOfMonth,
  ]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      Appearance.setColorScheme(isDark ? 'dark' : 'light');
    }
  }, [isDark]);

  const piggyTotal = HKD_DENOMINATIONS.reduce((sum, item) => {
    const qty = counts[String(item.value)] || 0;
    return sum + item.value * qty;
  }, 0);

  const totalPieces = Object.values(counts).reduce((sum, q) => sum + q, 0);

  const updateCount = (value: number, delta: number) => {
    const key = String(value);
    const current = counts[key] || 0;
    if (current + delta < 0) return;

    setCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + delta),
    }));

    const newEntry: LogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      denomination: value,
      delta,
      timestamp: Date.now(),
    };
    setLogs((prev) => [newEntry, ...prev]);
  };

  const editLog = (id: string, newDelta: number, newNote?: string) => {
    const target = logs.find((l) => l.id === id);
    if (!target || newDelta === 0) return;

    const diff = newDelta - target.delta;
    const key = String(target.denomination);

    setCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + diff),
    }));

    setLogs((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, delta: newDelta, note: newNote?.trim() || undefined }
          : item
      )
    );
  };

  const deleteLog = (id: string) => {
    const target = logs.find((l) => l.id === id);
    if (!target) return;

    const key = String(target.denomination);
    setCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) - target.delta),
    }));

    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const clearLogs = (scope: 'month' | 'all') => {
    if (scope === 'all') {
      setLogs([]);
    } else {
      const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
      setLogs((prev) => prev.filter((l) => l.timestamp < thirtyDaysAgo));
    }
  };

  const updateReminder = async (
    freq: ReminderFreq,
    hour: number,
    minute: number,
    weekday: number,
    dayOfMonth: number
  ) => {
    setReminderFreq(freq);
    setReminderHour(hour);
    setReminderMinute(minute);
    setReminderWeekday(weekday);
    setReminderDayOfMonth(dayOfMonth);

    if (Platform.OS === 'web') return;

    await Notifications.cancelAllScheduledNotificationsAsync();
    if (freq === 'off') return;

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('Notifications Disabled', '通知功能未開啟'),
        t('Enable notifications in iOS Settings to receive reminders.', '請於 iOS「設定」中允許通知以接收提醒。')
      );
      setReminderFreq('off');
      return;
    }

    const content = {
      title: t('Piggy Bank', '豬仔錢罌'),
      body: t(
        'Time to add cash to your Piggy Bank and update your HKD balance.',
        '係時候入錢落豬仔錢罌，更新你嘅港幣儲蓄記錄。'
      ),
    };

    if (freq === 'daily') {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      });
    } else if (freq === 'weekly') {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour,
          minute,
        },
      });
    } else if (freq === 'monthly') {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
          day: dayOfMonth,
          hour,
          minute,
        },
      });
    }
  };

  return (
    <PiggyContext.Provider
      value={{
        isLoaded,
        counts,
        logs,
        piggyTotal,
        totalPieces,
        isDark,
        setIsDark,
        lang,
        setLang,
        layout,
        setLayout,
        sortOrder,
        setSortOrder,
        reminderFreq,
        reminderHour,
        reminderMinute,
        reminderWeekday,
        reminderDayOfMonth,
        updateCount,
        editLog,
        deleteLog,
        clearLogs,
        updateReminder,
        t,
        palette,
      }}
    >
      {children}
    </PiggyContext.Provider>
  );
}

export function usePiggy() {
  const ctx = useContext(PiggyContext);
  if (!ctx) throw new Error('usePiggy must be used inside PiggyProvider');
  return ctx;
}