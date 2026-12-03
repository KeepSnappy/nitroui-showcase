import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from '../../../../host/native';
import type { Thread } from '../../api/types';
import { Avatar } from '../../ui/Avatar';
import { Badge } from '../../ui/Badge';
import { timeAgo } from '../../ui/format';
import { colors, font, spacing } from '../../ui/theme';

interface Props {
  thread: Thread;
  onOpen: (id: string) => void;
}

export const ThreadRow = memo(function ThreadRow({ thread, onOpen }: Props) {
  const unread = thread.unread > 0;
  return (
    <Pressable testID={`chats.thread.${thread.id}`} onPress={() => onOpen(thread.id)} style={styles.row}>
      <Avatar avatar={thread.peer.avatar} size={52} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={[styles.name, unread && styles.bold]} numberOfLines={1}>
            {thread.peer.name}
          </Text>
          <Text style={styles.time}>{timeAgo(thread.lastMessageAt)}</Text>
        </View>
        <View style={styles.top}>
          <Text style={[styles.preview, unread && styles.unreadPreview]} numberOfLines={1}>
            {thread.lastMessage}
          </Text>
          <Badge count={thread.unread} testID={`chats.thread.${thread.id}.unread`} />
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  body: { flex: 1, gap: 2 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1, fontSize: font.body, fontWeight: '500', color: colors.text },
  bold: { fontWeight: '700' },
  time: { fontSize: font.caption, color: colors.textMuted },
  preview: { flex: 1, fontSize: font.body, color: colors.textMuted },
  unreadPreview: { color: colors.text },
});

// The reference SDK stamp, normally inserted by Metro.
