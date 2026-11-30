import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
    Alert,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    HKD_DENOMINATIONS,
    LogEntry,
    usePiggy,
} from '../../context/PiggyContext';

export default function LogsScreen() {
  const { logs, editLog, deleteLog, clearLogs, isDark, lang, t, palette } = usePiggy();
  const [filterScope, setFilterScope] = useState<'month' | 'all'>('month');

  // Edit Sheet State
  const [editingEntry, setEditingEntry] = useState<LogEntry | null>(null);
  const [editQty, setEditQty] = useState<number>(1);
  const [editIsDeposit, setEditIsDeposit] = useState<boolean>(true);
  const [editNote, setEditNote] = useState<string>('');

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const filteredLogs =
    filterScope === 'month'
      ? logs.filter((item) => item.timestamp >= thirtyDaysAgo)
      : logs;

  const netAmount = filteredLogs.reduce(
    (sum, item) => sum + item.denomination * item.delta,
    0
  );

  const openEditModal = (entry: LogEntry) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setEditingEntry(entry);
    setEditIsDeposit(entry.delta > 0);
    setEditQty(Math.abs(entry.delta));
    setEditNote(entry.note || '');
  };

  const handleSaveEdit = () => {
    if (!editingEntry || editQty <= 0) return;
    const signedDelta = editIsDeposit ? editQty : -editQty;
    editLog(editingEntry.id, signedDelta, editNote);
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setEditingEntry(null);
  };

  const confirmDelete = (entry: LogEntry) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Rigid);
    Alert.alert(
      t('Delete Log Entry?', '刪除此記錄？'),
      t(
        'This will remove the record and adjust your Piggy Bank count accordingly.',
        '刪除後將會同步調整豬仔錢罌內的現有數量。'
      ),
      [
        { text: t('Cancel', '取消'), style: 'cancel' },
        {
          text: t('Delete', '刪除'),
          style: 'destructive',
          onPress: () => {
            deleteLog(entry.id);
            setEditingEntry(null);
          },
        },
      ]
    );
  };

  const confirmClearScope = () => {
    if (filteredLogs.length === 0) return;
    Alert.alert(
      filterScope === 'month'
        ? t('Clear Past 1 Month Logs?', '清除過去 1 個月記錄？')
        : t('Clear All Logs?', '清除所有記錄？'),
      t(
        'This only clears the history list. Your current Piggy Bank balance will stay unchanged.',
        '此操作只會清除歷史列表，不會影響豬仔錢罌現有總額。'
      ),
      [
        { text: t('Cancel', '取消'), style: 'cancel' },
        {
          text: t('Clear', '清除'),
          style: 'destructive',
          onPress: () => clearLogs(filterScope),
        },
      ]
    );
  };

  const formatTimestamp = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString(lang === 'zh' ? 'zh-HK' : 'en-HK', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getDenomMeta = (val: number) =>
    HKD_DENOMINATIONS.find((d) => d.value === val) || {
      label: `$${val}`,
      accent: '#8E8E93',
      type: 'note',
    };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: palette.bg }]}>
      {/* Header */}
      <View style={styles.navBar}>
        <Text style={[styles.largeTitle, { color: palette.label }]}>
          {t('Logs', '記錄')}
        </Text>

        {filteredLogs.length > 0 && (
          <TouchableOpacity onPress={confirmClearScope}>
            <Text style={[styles.clearText, { color: '#FF3B30' }]}>
              {t('Clear', '清除')}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Segmented Scope Picker: Past 1 Month vs All Time */}
      <View style={styles.filterContainer}>
        <View style={[styles.segmentedControl, { backgroundColor: palette.secondaryFill }]}>
          <TouchableOpacity
            style={[
              styles.segmentItem,
              filterScope === 'month' && [
                styles.segmentItemActive,
                { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
              ],
            ]}
            onPress={() => {
              triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
              setFilterScope('month');
            }}
          >
            <Text style={[styles.segmentText, { color: palette.label }]}>
              {t('Past 1 Month', '過去 1 個月')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentItem,
              filterScope === 'all' && [
                styles.segmentItemActive,
                { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
              ],
            ]}
            onPress={() => {
              triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
              setFilterScope('all');
            }}
          >
            <Text style={[styles.segmentText, { color: palette.label }]}>
              {t('All Time', '所有時間')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {/* Period Net Change Summary */}
        <View style={[styles.summaryCard, { backgroundColor: palette.groupedCard }]}>
          <View>
            <Text style={[styles.summaryLabel, { color: palette.secondaryLabel }]}>
              {filterScope === 'month'
                ? t('NET CHANGE (30 DAYS)', '淨變動（過去 30 日）')
                : t('NET CHANGE (ALL TIME)', '淨變動（所有時間）')}
            </Text>
            <Text
              style={[
                styles.summaryValue,
                { color: netAmount >= 0 ? '#34C759' : '#FF3B30' },
              ]}
            >
              {netAmount >= 0 ? '+' : '−'}HK$
              {Math.abs(netAmount).toLocaleString('en-HK', {
                minimumFractionDigits: netAmount % 1 === 0 ? 0 : 1,
                maximumFractionDigits: 1,
              })}
            </Text>
          </View>
          <Text style={[styles.entryCountBadge, { color: palette.secondaryLabel }]}>
            {filteredLogs.length} {t('entries', '項記錄')}
          </Text>
        </View>

        {/* Log List */}
        {filteredLogs.length === 0 ? (
          <View style={styles.emptyState}>
            <SymbolView name="clock.badge.questionmark" size={42} tintColor={palette.tertiaryLabel} />
            <Text style={[styles.emptyTitle, { color: palette.secondaryLabel }]}>
              {t('No Activity Yet', '暫無記錄')}
            </Text>
            <Text style={[styles.emptySub, { color: palette.tertiaryLabel }]}>
              {t(
                'Add or remove notes and coins on the Home tab to record history.',
                '喺主頁增減紙幣或硬幣後，系統會自動建立記錄。'
              )}
            </Text>
          </View>
        ) : (
          <>
            <Text style={[styles.hintText, { color: palette.secondaryLabel }]}>
              {t('Tap any entry to edit or remove', '點擊任何記錄以編輯或刪除')}
            </Text>
            <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
              {filteredLogs.map((item, idx) => {
                const meta = getDenomMeta(item.denomination);
                const isPositive = item.delta > 0;
                const amountVal = Math.abs(item.denomination * item.delta);
                const isLast = idx === filteredLogs.length - 1;

                return (
                  <View key={item.id}>
                    <TouchableOpacity
                      style={styles.logRow}
                      onPress={() => openEditModal(item)}
                      activeOpacity={0.65}
                    >
                      <View
                        style={[
                          styles.denomPill,
                          {
                            backgroundColor: `${meta.accent}20`,
                            borderColor: `${meta.accent}55`,
                          },
                        ]}
                      >
                        <Text style={[styles.denomPillText, { color: meta.accent }]}>
                          {meta.label}
                        </Text>
                      </View>

                      <View style={styles.logDetails}>
                        <Text style={[styles.logMainTitle, { color: palette.label }]}>
                          {isPositive
                            ? t(`Added ×${item.delta}`, `存入 ×${item.delta}`)
                            : t(`Removed ×${Math.abs(item.delta)}`, `取出 ×${Math.abs(item.delta)}`)}
                        </Text>
                        <Text style={[styles.logSubText, { color: palette.secondaryLabel }]}>
                          {formatTimestamp(item.timestamp)}
                          {item.note ? ` · ${item.note}` : ''}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.logAmount,
                          { color: isPositive ? '#34C759' : '#FF3B30' },
                        ]}
                      >
                        {isPositive ? '+' : '−'}$
                        {amountVal % 1 === 0 ? amountVal.toFixed(0) : amountVal.toFixed(1)}
                      </Text>

                      <SymbolView
                        name="chevron.right"
                        size={13}
                        weight="semibold"
                        tintColor={palette.tertiaryLabel}
                        style={{ marginLeft: 8 }}
                      />
                    </TouchableOpacity>
                    {!isLast && (
                      <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />
                    )}
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* EDIT LOG SHEET MODAL */}
      <Modal
        visible={!!editingEntry}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditingEntry(null)}
      >
        <View style={[styles.modalContainer, { backgroundColor: palette.bg }]}>
          <View style={[styles.sheetHeader, { borderBottomColor: palette.separator }]}>
            <TouchableOpacity onPress={() => setEditingEntry(null)}>
              <Text style={[styles.sheetCancel, { color: palette.tint }]}>
                {t('Cancel', '取消')}
              </Text>
            </TouchableOpacity>
            <Text style={[styles.sheetTitle, { color: palette.label }]}>
              {t('Edit Log', '編輯記錄')}
            </Text>
            <TouchableOpacity onPress={handleSaveEdit}>
              <Text style={[styles.sheetSave, { color: palette.tint }]}>
                {t('Save', '儲存')}
              </Text>
            </TouchableOpacity>
          </View>

          {editingEntry && (
            <ScrollView contentContainerStyle={styles.sheetBody}>
              <View style={[styles.insetGroupedCard, { backgroundColor: palette.groupedCard }]}>
                {/* Action Type: Added vs Removed */}
                <View style={styles.editCell}>
                  <Text style={[styles.editLabel, { color: palette.label }]}>
                    {t('Action', '類型')}
                  </Text>
                  <View style={[styles.segmentedSmall, { backgroundColor: palette.secondaryFill }]}>
                    <TouchableOpacity
                      style={[
                        styles.segmentSmallBtn,
                        editIsDeposit && [
                          styles.segmentItemActive,
                          { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                        ],
                      ]}
                      onPress={() => setEditIsDeposit(true)}
                    >
                      <Text style={{ color: palette.label, fontWeight: '600', fontSize: 13 }}>
                        {t('Added (+)', '存入 (+)')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.segmentSmallBtn,
                        !editIsDeposit && [
                          styles.segmentItemActive,
                          { backgroundColor: isDark ? '#636366' : '#FFFFFF' },
                        ],
                      ]}
                      onPress={() => setEditIsDeposit(false)}
                    >
                      <Text style={{ color: palette.label, fontWeight: '600', fontSize: 13 }}>
                        {t('Removed (−)', '取出 (−)')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />

                {/* Quantity Stepper */}
                <View style={styles.editCell}>
                  <Text style={[styles.editLabel, { color: palette.label }]}>
                    {t('Quantity', '數量')} ({getDenomMeta(editingEntry.denomination).label})
                  </Text>
                  <View style={[styles.uiStepper, { backgroundColor: palette.secondaryFill }]}>
                    <TouchableOpacity
                      style={styles.stepperSide}
                      onPress={() => setEditQty((q) => Math.max(1, q - 1))}
                    >
                      <SymbolView name="minus" size={14} weight="semibold" tintColor={palette.label} />
                    </TouchableOpacity>
                    <Text style={[styles.stepperVal, { color: palette.label }]}>{editQty}</Text>
                    <TouchableOpacity
                      style={styles.stepperSide}
                      onPress={() => setEditQty((q) => q + 1)}
                    >
                      <SymbolView name="plus" size={14} weight="semibold" tintColor={palette.label} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.insetSeparator, { backgroundColor: palette.separator }]} />

                {/* Optional Memo */}
                <View style={styles.editCell}>
                  <Text style={[styles.editLabel, { color: palette.label }]}>
                    {t('Note', '備註')}
                  </Text>
                  <TextInput
                    style={[styles.memoInput, { color: palette.label }]}
                    placeholder={t('Optional memo...', '選填備註...')}
                    placeholderTextColor={palette.tertiaryLabel}
                    value={editNote}
                    onChangeText={setEditNote}
                    textAlign="right"
                  />
                </View>
              </View>

              {/* Delete Button */}
              <TouchableOpacity
                style={[styles.deleteCardBtn, { backgroundColor: palette.groupedCard }]}
                onPress={() => confirmDelete(editingEntry)}
              >
                <Text style={styles.deleteCardBtnText}>
                  {t('Delete Log Entry', '刪除此記錄')}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  largeTitle: { fontSize: 34, fontWeight: '700', letterSpacing: 0.37 },
  clearText: { fontSize: 17, fontWeight: '500' },
  filterContainer: { paddingHorizontal: 16, marginBottom: 14 },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 9,
    padding: 2,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 7,
    alignItems: 'center',
  },
  segmentItemActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  segmentText: { fontSize: 13, fontWeight: '600' },
  scrollBody: { paddingHorizontal: 16, paddingBottom: 110 },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 18,
  },
  summaryLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  summaryValue: { fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  entryCountBadge: { fontSize: 13, fontWeight: '500' },
  hintText: { fontSize: 12, marginLeft: 14, marginBottom: 6 },
  insetGroupedCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  denomPill: {
    width: 60,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  denomPillText: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  logDetails: { flex: 1, marginLeft: 12 },
  logMainTitle: { fontSize: 16, fontWeight: '600' },
  logSubText: { fontSize: 12, marginTop: 2 },
  logAmount: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  insetSeparator: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  // Modal Sheet
  modalContainer: { flex: 1 },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: { fontSize: 17, fontWeight: '600' },
  sheetCancel: { fontSize: 17 },
  sheetSave: { fontSize: 17, fontWeight: '600' },
  sheetBody: { padding: 16 },
  editCell: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 50,
  },
  editLabel: { fontSize: 16 },
  segmentedSmall: { flexDirection: 'row', borderRadius: 8, padding: 2 },
  segmentSmallBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  uiStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    height: 34,
    width: 112,
  },
  stepperSide: { flex: 1, height: '100%', justifyContent: 'center', alignItems: 'center' },
  stepperVal: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  memoInput: { flex: 1, fontSize: 16, marginLeft: 16 },
  deleteCardBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteCardBtnText: { color: '#FF3B30', fontSize: 16, fontWeight: '600' },
});