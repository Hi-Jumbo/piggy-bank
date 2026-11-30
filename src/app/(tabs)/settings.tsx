import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ReminderFreq, usePiggy } from '../../context/PiggyContext';

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];
const WEEKDAYS_FULL_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_FULL_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

export default function SettingsScreen() {
  const {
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
    updateReminder,
    t,
    palette,
  } = usePiggy();

  const [showTimePicker, setShowTimePicker] = useState<boolean>(false);

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleFreqChange = async (newFreq: ReminderFreq) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setShowTimePicker(newFreq !== 'off');
    await updateReminder(newFreq, reminderHour, reminderMinute, reminderWeekday, reminderDayOfMonth);
  };

  const handleTimeChange = async (_event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selectedDate) {
      await updateReminder(
        reminderFreq,
        selectedDate.getHours(),
        selectedDate.getMinutes(),
        reminderWeekday,
        reminderDayOfMonth
      );
    }
  };

  const handleWeekdayChange = async (dayNum: number) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    await updateReminder(reminderFreq, reminderHour, reminderMinute, dayNum, reminderDayOfMonth);
  };

  const handleDayOfMonthChange = async (day: number) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    await updateReminder(reminderFreq, reminderHour, reminderMinute, reminderWeekday, day);
  };

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const minStr = m < 10 ? `0${m}` : `${m}`;
    return `${hour12}:${minStr} ${period}`;
  };

  const getOrdinal = (n: number) => {
    if (n > 3 && n < 21) return 'th';
    switch (n % 10) {
      case 1:
        return 'st';
      case 2:
        return 'nd';
      case 3:
        return 'rd';
      default:
        return 'th';
    }
  };

  const getReminderSummary = () => {
    if (reminderFreq === 'off') return t('Off', '關閉');
    const timeStr = formatTime(reminderHour, reminderMinute);
    if (reminderFreq === 'daily') return `${t('Daily', '每日')} · ${timeStr}`;
    if (reminderFreq === 'weekly') {
      const dayName =
        lang === 'zh' ? WEEKDAYS_FULL_ZH[reminderWeekday - 1] : WEEKDAYS_FULL_EN[reminderWeekday - 1];
      return `${dayName} · ${timeStr}`;
    }
    return lang === 'zh'
      ? `每月 ${reminderDayOfMonth} 日 · ${timeStr}`
      : `Monthly (${reminderDayOfMonth}${getOrdinal(reminderDayOfMonth)}) · ${timeStr}`;
  };

  const pickerDateObj = new Date();
  pickerDateObj.setHours(reminderHour, reminderMinute, 0, 0);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: palette.bg }]}>
      <View style={styles.navBar}>
        <Text style={[styles.largeTitle, { color: palette.label }]}>
          {t('Settings', '設定')}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {/* APPEARANCE & LANGUAGE */}
        <Text style={[styles.groupTitle, { color: palette.secondaryLabel }]}>
          {t('APPEARANCE & LANGUAGE', '外觀與語言')}
        </Text>
        <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
          <View style={styles.settingCell}>
            <View style={styles.settingCellLeft}>
              <View style={[styles.settingIconBox, { backgroundColor: '#5856D6' }]}>
                <SymbolView name="moon.fill" size={15} tintColor="#FFFFFF" />
              </View>
              <Text style={[styles.settingCellLabel, { color: palette.label }]}>
                {t('Dark Mode', '深色模式')}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={(val) => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                setIsDark(val);
              }}
            />
          </View>

          <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />

          <View style={styles.settingCell}>
            <View style={styles.settingCellLeft}>
              <View style={[styles.settingIconBox, { backgroundColor: '#007AFF' }]}>
                <SymbolView name="globe" size={15} tintColor="#FFFFFF" />
              </View>
              <Text style={[styles.settingCellLabel, { color: palette.label }]}>
                {t('Language', '語言')}
              </Text>
            </View>

            <View style={[styles.segmentedControl, { backgroundColor: palette.secondaryFill }]}>
              <TouchableOpacity
                style={[
                  styles.segmentItem,
                  lang === 'en' && [
                    styles.segmentItemActive,
                    { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                  ],
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setLang('en');
                }}
              >
                <Text style={[styles.segmentText, { color: palette.label }]}>English</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentItem,
                  lang === 'zh' && [
                    styles.segmentItemActive,
                    { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                  ],
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setLang('zh');
                }}
              >
                <Text style={[styles.segmentText, { color: palette.label }]}>繁體中文</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* DISPLAY */}
        <Text style={[styles.groupTitle, { color: palette.secondaryLabel }]}>
          {t('DISPLAY', '顯示方式')}
        </Text>
        <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
          <View style={styles.settingCell}>
            <View style={styles.settingCellLeft}>
              <View style={[styles.settingIconBox, { backgroundColor: '#34C759' }]}>
                <SymbolView
                  name={layout === 'list' ? 'list.bullet' : 'square.grid.2x2.fill'}
                  size={15}
                  tintColor="#FFFFFF"
                />
              </View>
              <Text style={[styles.settingCellLabel, { color: palette.label }]}>
                {t('Layout', '排列方式')}
              </Text>
            </View>

            <View style={[styles.segmentedControl, { backgroundColor: palette.secondaryFill }]}>
              <TouchableOpacity
                style={[
                  styles.segmentItem,
                  layout === 'list' && [
                    styles.segmentItemActive,
                    { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                  ],
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setLayout('list');
                }}
              >
                <Text style={[styles.segmentText, { color: palette.label }]}>
                  {t('List', '列表')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentItem,
                  layout === 'grid' && [
                    styles.segmentItemActive,
                    { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                  ],
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setLayout('grid');
                }}
              >
                <Text style={[styles.segmentText, { color: palette.label }]}>
                  {t('Grid', '格仔')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />

          <View style={styles.settingCell}>
            <View style={styles.settingCellLeft}>
              <View style={[styles.settingIconBox, { backgroundColor: '#FF9500' }]}>
                <SymbolView name="arrow.up.arrow.down" size={14} tintColor="#FFFFFF" />
              </View>
              <Text style={[styles.settingCellLabel, { color: palette.label }]}>
                {t('Order', '面額順序')}
              </Text>
            </View>

            <View style={[styles.segmentedControl, { backgroundColor: palette.secondaryFill }]}>
              <TouchableOpacity
                style={[
                  styles.segmentItem,
                  sortOrder === 'desc' && [
                    styles.segmentItemActive,
                    { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                  ],
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setSortOrder('desc');
                }}
              >
                <Text style={[styles.segmentText, { color: palette.label }]}>$1000 → $10</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentItem,
                  sortOrder === 'asc' && [
                    styles.segmentItemActive,
                    { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                  ],
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setSortOrder('asc');
                }}
              >
                <Text style={[styles.segmentText, { color: palette.label }]}>$10 → $1000</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* REMINDERS */}
        <Text style={[styles.groupTitle, { color: palette.secondaryLabel }]}>
          {t('SAVINGS REMINDER', '儲蓄提醒')}
        </Text>
        <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
          <View style={styles.settingCellVertical}>
            <View style={styles.settingCellLeft}>
              <View style={[styles.settingIconBox, { backgroundColor: '#FF3B30' }]}>
                <SymbolView name="bell.badge.fill" size={15} tintColor="#FFFFFF" />
              </View>
              <Text style={[styles.settingCellLabel, { color: palette.label }]}>
                {t('Repeat', '重複頻率')}
              </Text>
            </View>

            <View
              style={[
                styles.segmentedControlFull,
                { backgroundColor: palette.secondaryFill, marginTop: 12 },
              ]}
            >
              {(
                [
                  { key: 'off', label: t('Off', '關閉') },
                  { key: 'daily', label: t('Daily', '每日') },
                  { key: 'weekly', label: t('Weekly', '每週') },
                  { key: 'monthly', label: t('Monthly', '每月') },
                ] as { key: ReminderFreq; label: string }[]
              ).map((opt) => {
                const active = reminderFreq === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.segmentItemFull,
                      active && [
                        styles.segmentItemActive,
                        { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                      ],
                    ]}
                    onPress={() => handleFreqChange(opt.key)}
                  >
                    <Text style={[styles.segmentText, { color: palette.label }]}>{opt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {reminderFreq === 'weekly' && (
            <>
              <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />
              <View style={styles.settingCellVertical}>
                <Text style={[styles.subSettingLabel, { color: palette.secondaryLabel }]}>
                  {t('Day of Week', '選擇星期')}
                </Text>
                <View style={styles.weekdayRow}>
                  {(lang === 'zh' ? WEEKDAYS_ZH : WEEKDAYS_EN).map((dayName, idx) => {
                    const dayNum = idx + 1;
                    const selected = reminderWeekday === dayNum;
                    return (
                      <TouchableOpacity
                        key={dayNum}
                        style={[
                          styles.dayCircle,
                          { backgroundColor: selected ? palette.tint : palette.secondaryFill },
                        ]}
                        onPress={() => handleWeekdayChange(dayNum)}
                      >
                        <Text
                          style={[
                            styles.dayCircleText,
                            { color: selected ? '#FFFFFF' : palette.label },
                          ]}
                        >
                          {dayName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {reminderFreq === 'monthly' && (
            <>
              <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />
              <View style={styles.settingCellVertical}>
                <View style={styles.monthlyHeaderRow}>
                  <Text style={[styles.subSettingLabel, { color: palette.secondaryLabel }]}>
                    {t('Day of Month', '選擇每月日期')}
                  </Text>
                  <Text style={[styles.subSettingValue, { color: palette.tint }]}>
                    {lang === 'zh'
                      ? `每月 ${reminderDayOfMonth} 日`
                      : `${reminderDayOfMonth}${getOrdinal(reminderDayOfMonth)}`}
                  </Text>
                </View>
                <View style={styles.calendarGrid}>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                    const selected = reminderDayOfMonth === day;
                    return (
                      <TouchableOpacity
                        key={day}
                        style={[
                          styles.calDayCell,
                          { backgroundColor: selected ? palette.tint : 'transparent' },
                        ]}
                        onPress={() => handleDayOfMonthChange(day)}
                      >
                        <Text
                          style={[
                            styles.calDayText,
                            {
                              color: selected ? '#FFFFFF' : palette.label,
                              fontWeight: selected ? '700' : '400',
                            },
                          ]}
                        >
                          {day}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {reminderFreq !== 'off' && (
            <>
              <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />
              <TouchableOpacity
                style={styles.settingCell}
                onPress={() => setShowTimePicker((prev) => !prev)}
              >
                <Text style={[styles.settingCellLabel, { color: palette.label }]}>
                  {t('Time', '提醒時間')}
                </Text>
                <View style={[styles.timeBadge, { backgroundColor: palette.secondaryFill }]}>
                  <Text style={[styles.timeBadgeText, { color: palette.tint }]}>
                    {formatTime(reminderHour, reminderMinute)}
                  </Text>
                </View>
              </TouchableOpacity>

              {(showTimePicker || Platform.OS === 'ios') && (
                <View style={styles.nativePickerWrapper}>
                  <DateTimePicker
                    value={pickerDateObj}
                    mode="time"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleTimeChange}
                    themeVariant={isDark ? 'dark' : 'light'}
                    style={{ height: 150 }}
                  />
                </View>
              )}
            </>
          )}
        </View>

        {reminderFreq !== 'off' && (
          <Text style={[styles.groupCaptionBottom, { color: palette.secondaryLabel }]}>
            {t(`Scheduled: ${getReminderSummary()}`, `已排程提醒：${getReminderSummary()}`)}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  navBar: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  largeTitle: { fontSize: 34, fontWeight: '700', letterSpacing: 0.37 },
  scrollBody: { paddingHorizontal: 16, paddingBottom: 110 },
  groupTitle: {
    fontSize: 13,
    fontWeight: '400',
    marginLeft: 16,
    marginBottom: 6,
    marginTop: 6,
  },
  groupCaptionBottom: {
    fontSize: 13,
    marginLeft: 16,
    marginTop: -14,
    marginBottom: 20,
  },
  insetGroupedCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 22 },
  settingCell: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    minHeight: 48,
  },
  settingCellVertical: { paddingHorizontal: 16, paddingVertical: 12 },
  settingCellLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIconBox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingCellLabel: { fontSize: 16, fontWeight: '400' },
  insetSeparator: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  segmentedControl: { flexDirection: 'row', borderRadius: 9, padding: 2 },
  segmentItem: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 7 },
  segmentedControlFull: { flexDirection: 'row', borderRadius: 9, padding: 2 },
  segmentItemFull: { flex: 1, paddingVertical: 6, borderRadius: 7, alignItems: 'center' },
  segmentItemActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  segmentText: { fontSize: 13, fontWeight: '600' },
  subSettingLabel: { fontSize: 13, fontWeight: '500', marginBottom: 10 },
  subSettingValue: { fontSize: 13, fontWeight: '600' },
  weekdayRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleText: { fontSize: 13, fontWeight: '600' },
  monthlyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  calDayCell: {
    width: '13.1%',
    aspectRatio: 1,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calDayText: { fontSize: 14, fontVariant: ['tabular-nums'] },
  timeBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  timeBadgeText: { fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  nativePickerWrapper: { alignItems: 'center', paddingBottom: 8 },
});