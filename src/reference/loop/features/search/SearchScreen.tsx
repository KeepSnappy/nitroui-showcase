import { FlashList } from '../../../../host/list';
import { useRouter } from '../../../../host/router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from '../../../../host/native';
import type { Post, SearchResults, UserSummary } from '../../api/types';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useRecentSearches } from '../../stores/recentSearches';
import { Avatar } from '../../ui/Avatar';
import { Input } from '../../ui/Input';
import { colors, font, radius, spacing } from '../../ui/theme';
import { useSearch } from './useSearch';

const DEBOUNCE_MS = 250;

type Row =
  | { type: 'header'; key: string; title: string }
  | { type: 'user'; key: string; user: UserSummary }
  | { type: 'post'; key: string; post: Post };

const toRows = (results: SearchResults): Row[] => [
  ...(results.users.length > 0 ? [{ type: 'header' as const, key: 'h-users', title: 'People' }] : []),
  ...results.users.map(user => ({ type: 'user' as const, key: `u-${user.id}`, user })),
  ...(results.posts.length > 0 ? [{ type: 'header' as const, key: 'h-posts', title: 'Posts' }] : []),
  ...results.posts.map(post => ({ type: 'post' as const, key: `p-${post.id}`, post })),
];

const keyExtractor = (row: Row) => row.key;
const getItemType = (row: Row) => row.type;

export function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, DEBOUNCE_MS);
  const search = useSearch(debounced);
  const recent = useRecentSearches(s => s.recent);
  const addRecent = useRecentSearches(s => s.addRecent);
  const hasQuery = query.trim().length > 0;

  const open = (path: string) => {
    addRecent(query.trim());
    router.push(path);
  };

  const renderRow = ({ item }: { item: Row }) => {
    if (item.type === 'header') {
      return <Text style={styles.sectionTitle}>{item.title}</Text>;
    }
    if (item.type === 'user') {
      return (
        <Pressable
          testID={`search.result.user.${item.user.id}`}
          onPress={() => open(`/user/${item.user.id}`)}
          style={styles.row}
        >
          <Avatar avatar={item.user.avatar} size={36} />
          <View>
            <Text style={styles.name}>{item.user.name}</Text>
            <Text style={styles.muted}>@{item.user.handle}</Text>
          </View>
        </Pressable>
      );
    }
    return (
      <Pressable
        testID={`search.result.post.${item.post.id}`}
        onPress={() => open(`/post/${item.post.id}`)}
        style={styles.row}
      >
        <Avatar avatar={item.post.author.avatar} size={36} />
        <View style={styles.flex}>
          <Text style={styles.name}>{item.post.author.name}</Text>
          <Text style={styles.muted} numberOfLines={2}>
            {item.post.text}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View testID="search.screen" style={styles.screen}>
      <View style={styles.searchBar}>
        <Input
          testID="search.input"
          value={query}
          onChangeText={setQuery}
          placeholder="Search people and posts"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      {hasQuery ? (
        <FlashList
          testID="search.results"
          data={search.data ? toRows(search.data) : []}
          renderItem={renderRow}
          keyExtractor={keyExtractor}
          getItemType={getItemType}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            search.isFetched && !search.isPlaceholderData ? (
              <Text testID="search.empty" style={styles.empty}>
                No results for “{debounced}”
              </Text>
            ) : null
          }
        />
      ) : (
        <View style={styles.recent}>
          <Text style={styles.sectionTitle}>Recent</Text>
          <View style={styles.chips}>
            {recent.map(q => (
              <Pressable key={q} testID={`search.recent.${q}`} onPress={() => setQuery(q)} style={styles.chip}>
                <Text style={styles.chipLabel}>{q}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  searchBar: { padding: spacing.md },
  sectionTitle: {
    fontSize: font.caption,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  name: { fontSize: font.body, fontWeight: '600', color: colors.text },
  muted: { fontSize: font.caption, color: colors.textMuted },
  empty: { padding: spacing.xl, textAlign: 'center', color: colors.textMuted },
  recent: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  chipLabel: { fontSize: font.body, color: colors.text },
});

// The reference SDK stamp, normally inserted by Metro.
