import { StyleSheet, Text, View } from '../../../../host/native';
import type { User } from '../../api/types';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import { formatCount } from '../../ui/format';
import { colors, font, spacing } from '../../ui/theme';
import { useFollow } from './useProfile';

interface Props {
  user: User;
  isMe: boolean;
}

export function ProfileHeader({ user, isMe }: Props) {
  return (
    <View testID="profile.header" style={styles.container}>
      <View style={styles.top}>
        <Avatar avatar={user.avatar} size={80} />
        <View style={styles.stats}>
          <Stat label="Posts" value={user.postCount} />
          <Stat label="Followers" value={user.followers} testID="profile.followers" />
          <Stat label="Following" value={user.following} />
        </View>
      </View>
      <View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.handle}>@{user.handle}</Text>
      </View>
      <Text style={styles.bio}>{user.bio}</Text>
      {isMe ? null : <FollowButton user={user} />}
    </View>
  );
}

function FollowButton({ user }: { user: User }) {
  const follow = useFollow(user.id);
  return (
    <Button
      testID="profile.follow"
      label={user.isFollowing ? 'Following' : 'Follow'}
      variant={user.isFollowing ? 'secondary' : 'primary'}
      onPress={() => follow.mutate(!user.isFollowing)}
    />
  );
}

function Stat({ label, value, testID }: { label: string; value: number; testID?: string }) {
  return (
    <View style={styles.stat}>
      <Text testID={testID} style={styles.statValue}>
        {formatCount(value)}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  stats: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: font.title, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: font.caption, color: colors.textMuted },
  name: { fontSize: font.title, fontWeight: '700', color: colors.text },
  handle: { fontSize: font.body, color: colors.textMuted },
  bio: { fontSize: font.body, lineHeight: 20, color: colors.text },
});

// The reference SDK stamp, normally inserted by Metro.
