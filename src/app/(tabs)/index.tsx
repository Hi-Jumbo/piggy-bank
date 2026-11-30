import { GlassView } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Denomination,
  HKD_DENOMINATIONS,
  usePiggy,
} from '../../context/PiggyContext';

const WEEKDAYS_FULL_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_FULL_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    counts,
    piggyTotal,
    totalPieces,
    isDark,
    setIsDark,
    lang,
    layout,
    sortOrder,
    reminderFreq,
    reminderHour,
    reminderMinute,
    reminderWeekday,
    reminderDayOfMonth,
    updateCount,
    t,
    palette,
  } = usePiggy();

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleStep = (value: number, delta: number) => {
    const current = counts[String(value)] || 0;
    if (current === 0 && delta < 0) {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Soft);
      return;
    }
    triggerHaptic(delta > 0 ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Rigid);
    updateCount(value, delta);
  };

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const minStr = m < 10 ? `0${m}` : `${m}`;
    return `${hour12}:${minStr} ${period}`;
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
      : `Monthly (${reminderDayOfMonth}) · ${timeStr}`;
  };

  const getSortedItems = (type: 'note' | 'coin') => {
    const filtered = HKD_DENOMINATIONS.filter((d) => d.type === type);
    return sortOrder === 'desc' ? filtered : [...filtered].reverse();
  };

  const renderListRow = (item: Denomination, index: number, total: number) => {
    const qty = counts[String(item.value)] || 0;
    const subtotal = qty * item.value;
    const isLast = index === total - 1;

    return (
      <View key={item.value}>
        <View style={styles.listRow}>
          <View
            style={[
              item.type === 'note' ? styles.noteChip : styles.coinChip,
              { backgroundColor: `${item.accent}20`, borderColor: `${item.accent}55` },
            ]}
          >
            <Text style={[styles.chipLabel, { color: item.accent }]}>{item.label}</Text>
          </View>

          <View style={styles.rowInfo}>
            <Text style={[styles.rowQty, { color: palette.label }]}>× {qty}</Text>
            <Text style={[styles.rowSub, { color: palette.secondaryLabel }]}>
              HK${item.value < 1 ? subtotal.toFixed(1) : subtotal.toLocaleString()}
            </Text>
          </View>

          <View style={[styles.uiStepper, { backgroundColor: palette.secondaryFill }]}>
            <TouchableOpacity
              style={styles.stepperSide}
              onPress={() => handleStep(item.value, -1)}
              activeOpacity={0.6}
            >
              <SymbolView
                name="minus"
                size={14}
                weight="semibold"
                tintColor={qty === 0 ? palette.tertiaryLabel : palette.label}
              />
            </TouchableOpacity>
            <View style={[styles.stepperDivider, { backgroundColor: palette.separator }]} />
            <TouchableOpacity
              style={styles.stepperSide}
              onPress={() => handleStep(item.value, 1)}
              activeOpacity={0.6}
            >
              <SymbolView name="plus" size={14} weight="semibold" tintColor={palette.label} />
            </TouchableOpacity>
          </View>
        </View>
        {!isLast && <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />}
      </View>
    );
  };

  const renderGridTile = (item: Denomination) => {
    const qty = counts[String(item.value)] || 0;
    const subtotal = qty * item.value;

    return (
      <View
        key={item.value}
        style={[
          styles.gridTile,
          { backgroundColor: palette.groupedCard, borderColor: palette.glassBorder },
        ]}
      >
        <View style={styles.gridTopRow}>
          <View
            style={[
              styles.gridChip,
              { backgroundColor: `${item.accent}20`, borderColor: `${item.accent}50` },
            ]}
          >
            <Text style={[styles.gridChipText, { color: item.accent }]}>{item.label}</Text>
          </View>
          <Text style={[styles.gridSubText, { color: palette.secondaryLabel }]}>
            ${item.value < 1 ? subtotal.toFixed(1) : subtotal.toLocaleString()}
          </Text>
        </View>

        <Text style={[styles.gridQtyText, { color: palette.label }]}>× {qty}</Text>

        <View style={[styles.gridStepper, { backgroundColor: palette.secondaryFill }]}>
          <TouchableOpacity
            style={styles.gridStepBtn}
            onPress={() => handleStep(item.value, -1)}
            activeOpacity={0.6}
          >
            <SymbolView
              name="minus"
              size={13}
              weight="semibold"
              tintColor={qty === 0 ? palette.tertiaryLabel : palette.label}
            />
          </TouchableOpacity>
          <View style={[styles.stepperDivider, { backgroundColor: palette.separator }]} />
          <TouchableOpacity
            style={styles.gridStepBtn}
            onPress={() => handleStep(item.value, 1)}
            activeOpacity={0.6}
          >
            <SymbolView name="plus" size={13} weight="semibold" tintColor={palette.label} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Colorful Ambient Mesh Shapes behind Liquid Glass so optical refraction is visible */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientOrbTop,
          { backgroundColor: isDark ? 'rgba(10, 132, 255, 0.35)' : 'rgba(0, 122, 255, 0.22)' },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ambientOrbSide,
          { backgroundColor: isDark ? 'rgba(48, 209, 88, 0.25)' : 'rgba(52, 199, 89, 0.18)' },
        ]}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          {
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.navBar}>
          <Text style={[styles.largeTitle, { color: palette.label }]}>
            {t('Piggy Bank', '豬仔錢罌')}
          </Text>

          {/* True Native iOS 26 Interactive Liquid Glass Button */}
          <GlassView
            glassEffectStyle="regular"
            isInteractive
            style={styles.glassControlPill}
          >
            <TouchableOpacity
              style={styles.glassIconBtn}
              onPress={() => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                setIsDark(!isDark);
              }}
            >
              <SymbolView
                name={isDark ? 'sun.max.fill' : 'moon.fill'}
                size={17}
                tintColor={palette.label}
              />
            </TouchableOpacity>
          </GlassView>
        </View>

        {/* True Native iOS 26 Liquid Glass Hero Card (UIGlassEffect) */}
        <GlassView
          glassEffectStyle="regular"
          style={styles.liquidHeroCard}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadgeRow}>
              <SymbolView name="dollarsign.circle.fill" size={16} tintColor={palette.tint} />
              <Text style={[styles.heroCaption, { color: palette.secondaryLabel }]}>
                {t('HKD SAVINGS', '港幣儲蓄總額')}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.reminderPill, { backgroundColor: palette.secondaryFill }]}
              onPress={() => router.push('/(tabs)/settings')}
            >
              <SymbolView
                name={reminderFreq === 'off' ? 'bell.slash' : 'bell.badge.fill'}
                size={12}
                tintColor={reminderFreq === 'off' ? palette.secondaryLabel : palette.tint}
              />
              <Text
                style={[
                  styles.reminderPillText,
                  { color: reminderFreq === 'off' ? palette.secondaryLabel : palette.tint },
                ]}
              >
                {getReminderSummary()}
              </Text>
            </TouchableOpacity>
          </View>

          <Text
            style={[styles.heroBalance, { color: palette.label }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            HK${piggyTotal.toLocaleString('en-HK', {
              minimumFractionDigits: piggyTotal % 1 === 0 ? 0 : 1,
              maximumFractionDigits: 1,
            })}
          </Text>

          <Text style={[styles.heroFootnote, { color: palette.secondaryLabel }]}>
            {totalPieces} {t('physical notes & coins stored', '張紙幣及硬幣')}
          </Text>
        </GlassView>

        {/* Banknotes */}
        <View style={styles.sectionHeaderRow}>
          <SymbolView name="banknote.fill" size={15} tintColor={palette.secondaryLabel} />
          <Text style={[styles.sectionHeaderText, { color: palette.secondaryLabel }]}>
            {t('BANKNOTES', '紙幣')}
          </Text>
        </View>

        {layout === 'list' ? (
          <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
            {getSortedItems('note').map((item, idx, arr) => renderListRow(item, idx, arr.length))}
          </View>
        ) : (
          <View style={styles.gridWrap}>{getSortedItems('note').map(renderGridTile)}</View>
        )}

        {/* Coins */}
        <View style={styles.sectionHeaderRow}>
          <SymbolView name="centsign.circle.fill" size={15} tintColor={palette.secondaryLabel} />
          <Text style={[styles.sectionHeaderText, { color: palette.secondaryLabel }]}>
            {t('COINS', '硬幣')}
          </Text>
        </View>

        {layout === 'list' ? (
          <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
            {getSortedItems('coin').map((item, idx, arr) => renderListRow(item, idx, arr.length))}
          </View>
        ) : (
          <View style={styles.gridWrap}>{getSortedItems('coin').map(renderGridTile)}</View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  ambientOrbTop: {
    position: 'absolute',
    top: 30,
    right: -30,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  ambientOrbSide: {
    position: 'absolute',
    top: 140,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingBottom: 14,
  },
  largeTitle: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: 0.37,
  },
  glassControlPill: {
    borderRadius: 20,
    overflow: 'hidden',
    height: 40,
    width: 40,
  },
  glassIconBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollBody: {
    paddingHorizontal: 16,
  },
  liquidHeroCard: {
    borderRadius: 26,
    padding: 20,
    overflow: 'hidden',
    marginBottom: 24,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroCaption: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  reminderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  reminderPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  heroBalance: {
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  heroFootnote: {
    fontSize: 13,
    fontWeight: '400',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    marginBottom: 8,
    marginTop: 4,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  insetGroupedCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 22,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  noteChip: {
    width: 66,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coinChip: {
    width: 66,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  rowInfo: {
    flex: 1,
    marginLeft: 14,
  },
  rowQty: {
    fontSize: 17,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  rowSub: {
    fontSize: 13,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  uiStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    height: 32,
    width: 94,
  },
  stepperSide: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperDivider: {
    width: StyleSheet.hairlineWidth,
    height: 18,
  },
  insetSeparator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 22,
  },
  gridTile: {
    width: '31.5%',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
  },
  gridTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  gridChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  gridChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  gridSubText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  gridQtyText: {
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginBottom: 10,
  },
  gridStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    height: 30,
  },
  gridStepBtn: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});