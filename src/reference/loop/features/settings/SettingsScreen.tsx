import { ScrollView, StyleSheet, Switch, Text, View } from '../../../../host/native';
import { useSettings, type SettingKey } from '../../stores/settings';
import { Divider } from '../../ui/Divider';
import { colors, font, spacing } from '../../ui/theme';

const SECTIONS: { title: string; rows: { key: SettingKey; label: string }[] }[] = [
  {
    title: 'Feed',
    rows: [
      { key: 'showLikeCounts', label: 'Show like counts' },
      { key: 'compactFeed', label: 'Compact posts' },
      { key: 'autoplayVideos', label: 'Autoplay videos' },
    ],
  },
  {
    title: 'Data',
    rows: [{ key: 'dataSaver', label: 'Data saver' }],
  },
  {
    title: 'Messages',
    rows: [
      { key: 'readReceipts', label: 'Read receipts' },
      { key: 'pushNotifications', label: 'Notifications' },
    ],
  },
];

export function SettingsScreen() {
  return (
    <ScrollView testID="settings.screen" style={styles.screen} contentContainerStyle={styles.content}>
      {SECTIONS.map(section => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.card}>
            {section.rows.map((row, index) => (
              <View key={row.key}>
                {index > 0 ? <Divider /> : null}
                <SettingRow setting={row.key} label={row.label} />
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function SettingRow({ setting, label }: { setting: SettingKey; label: string }) {
  const value = useSettings(s => s[setting]);
  const toggle = useSettings(s => s.toggle);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch testID={`settings.toggle.${setting}`} value={value} onValueChange={() => toggle(setting)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.xl },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: font.caption, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase' },
  card: { backgroundColor: colors.background, borderRadius: 12, paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md },
  label: { fontSize: font.body, color: colors.text },
});

// The reference SDK stamp, normally inserted by Metro.
