import { FlashList } from '../../../../host/list';
import { useQueryClient } from '@tanstack/react-query';
import { Stack } from '../../../../host/router';
import { useHeaderHeight } from '../../../../host/router';
import { useEffect } from 'react';
import { KeyboardAvoidingView, StyleSheet } from '../../../../host/native';
import { useSafeAreaInsets } from '../../../../host/safe';
import { ME } from '../../api/db';
import { subscribe, watchThread } from '../../api/push';
import type { Message } from '../../api/types';
import { usePresence } from '../../stores/presence';
import { CenteredState } from '../../ui/CenteredState';
import { colors } from '../../ui/theme';
import { Bubble } from './Bubble';
import { Composer } from './Composer';
import { TypingIndicator } from './TypingIndicator';
import { nextClientId, receiveMessage, useMessages, useSendMessage } from './useMessages';
import { useMarkRead, useThreads } from './useThreads';

const renderBubble = ({ item }: { item: Message }) => <Bubble message={item} mine={item.authorId === ME} />;
const keyExtractor = (item: Message) => item.clientId ?? item.id;

interface Props {
  id: string;
}

export function ChatThreadScreen({ id }: Props) {
  const queryClient = useQueryClient();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const messages = useMessages(id);
  const thread = useThreads().data?.find(t => t.id === id);
  const sendMessage = useSendMessage(id);
  const markRead = useMarkRead();
  const setTyping = usePresence(s => s.setTyping);
  const markThreadRead = markRead.mutate;

  useEffect(() => {
    markThreadRead(id);
  }, [id, markThreadRead]);

  useEffect(() => {
    const unwatch = watchThread(id);
    const unsubscribe = subscribe(event => {
      if (event.type === 'typing' && event.threadId === id) {
        setTyping(id, event.typing);
      } else if (event.type === 'message' && event.message.threadId === id) {
        receiveMessage(queryClient, event.message);
      }
    });
    return () => {
      unwatch();
      unsubscribe();
      setTyping(id, false);
    };
  }, [id, queryClient, setTyping]);

  const loadOlder = () => {
    if (messages.hasNextPage && !messages.isFetchingNextPage) {
      messages.fetchNextPage();
    }
  };

  const send = (text: string) => sendMessage.mutate({ text, clientId: nextClientId() });

  return (
    <KeyboardAvoidingView
      testID="chat.screen"
      style={styles.screen}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <Stack.Screen options={{ title: thread?.peer.name ?? 'Chat' }} />
      {messages.isFetching ? <CenteredState testID="chat.loading" loading /> : null}
      {messages.isError ? (
        <CenteredState testID="chat.error" message="Couldn't load messages." onRetry={messages.refetch} />
      ) : null}
      {messages.isSuccess && !messages.isFetching ? (
        <FlashList
          testID="chat.list"
          data={messages.data}
          renderItem={renderBubble}
          keyExtractor={keyExtractor}
          onStartReached={loadOlder}
          onStartReachedThreshold={0.5}
          maintainVisibleContentPosition={{ startRenderingFromBottom: true, autoscrollToBottomThreshold: 0.2 }}
        />
      ) : null}
      <TypingIndicator threadId={id} name={thread?.peer.name ?? 'Someone'} />
      <Composer threadId={id} onSend={send} bottomInset={insets.bottom} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});

// The reference SDK stamp, normally inserted by Metro.
