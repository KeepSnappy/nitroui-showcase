import { Stack, useRouter } from '../../../../host/router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from '../../../../host/native';
import type { ProfileTab } from '../../api/types';
import { useSession } from '../../stores/session';
import { CenteredState } from '../../ui/CenteredState';
import { Tabs } from '../../ui/Tabs';
import { colors, font, spacing } from '../../ui/theme';
import { MediaGrid } from './MediaGrid';
import { ProfileHeader } from './ProfileHeader';
import { useUser } from './useProfile';

const MY_TABS = [
  { key: 'posts', label: 'Posts' },
  { key: 'media', label: 'Media' },
  { key: 'likes', label: 'Likes' },
] as const;
const OTHER_TABS = MY_TABS.slice(0, 2);

interface Props {
  userId: string;
}

export function ProfileScreen({ userId }: Props) {
  const router = useRouter();
  const isMe = useSession(s => s.userId) === userId;
  const user = useUser(userId);
  const [tab, setTab] = useState<ProfileTab>('posts');
  // A tab mounts on first visit and then stays mounted, so switching back is instant.
  const [visited, setVisited] = useState<ProfileTab[]>(['posts']);

  const changeTab = (next: ProfileTab) => {
    setTab(next);
    if (!visited.includes(next)) {
      setVisited([...visited, next]);
    }
  };
  const openPost = (id: string) => router.push(`/post/${id}`);

  if (user.isPending) {
    return <CenteredState testID="profile.loading" loading />;
  }
  if (user.isError) {
    return <CenteredState testID="profile.error" message="Couldn't load this profile." onRetry={user.refetch} />;
  }

  return (
    <View testID="profile.screen" style={styles.screen}>
      <Stack.Screen
        options={{
          title: isMe ? 'Profile' : user.data.name,
          headerRight: isMe
            ? () => (
                <Pressable testID="profile.settings" hitSlop={8} onPress={() => router.push('/settings')}>
                  <Text style={styles.headerButton}>Settings</Text>
                </Pressable>
              )
            : undefined,
        }}
      />
      <ProfileHeader user={user.data} isMe={isMe} />
      <Tabs tabs={isMe ? MY_TABS : OTHER_TABS} active={tab} onChange={changeTab} testID="profile.tab" />
      <View style={styles.pages}>
        {(isMe ? MY_TABS : OTHER_TABS).map(({ key }) => (
          <View key={key} style={[styles.page, key !== tab && styles.hidden]}>
            <MediaGrid userId={userId} tab={key} onOpenPost={openPost} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pages: { flex: 1 },
  page: StyleSheet.absoluteFill,
  hidden: { display: 'none' },
  headerButton: { fontSize: font.body, color: colors.accent, fontWeight: '600', paddingHorizontal: spacing.sm },
});

// The reference SDK stamp, normally inserted by Metro.
