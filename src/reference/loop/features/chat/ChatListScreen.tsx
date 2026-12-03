import { FlashList } from '../../../../host/list';
import { useRouter } from '../../../../host/router';
import { StyleSheet, View } from '../../../../host/native';
import type { Thread } from '../../api/types';
import { CenteredState } from '../../ui/CenteredState';
import { colors } from '../../ui/theme';
import { ThreadRow } from './ThreadRow';
import { useThreads } from './useThreads';

const keyExtractor = (item: Thread) => item.id;

export function ChatListScreen() {
  const router = useRouter();
  const threads = useThreads();
  const openThread = (id: string) => router.push(`/chat/${id}`);

  if (threads.isPending) {
    return <CenteredState testID="chats.loading" loading />;
  }
  if (threads.isError) {
    return <CenteredState testID="chats.error" message="Couldn't load your chats." onRetry={threads.refetch} />;
  }

  return (
    <View testID="chats.screen" style={styles.screen}>
      <FlashList
        testID="chats.list"
        data={threads.data}
        keyExtractor={keyExtractor}
        renderItem={({ item }) => <ThreadRow thread={item} onOpen={openThread} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});

// The reference SDK stamp, normally inserted by Metro.
