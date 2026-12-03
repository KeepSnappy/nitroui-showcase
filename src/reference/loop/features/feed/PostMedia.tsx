import { Image } from '../../../../host/image';
import { StyleSheet, Text, View } from '../../../../host/native';
import { images, videos } from '../../assets/manifest';
import type { Post } from '../../api/types';
import { colors, radius } from '../../ui/theme';

const GAP = 2;

interface Props {
  post: Post;
  width: number;
  tier: 'thumb' | 'medium';
}

export function PostMedia({ post, width, tier }: Props) {
  if (post.video !== null) {
    return (
      <View style={[styles.frame, { width, height: (width * 9) / 16 }]}>
        <Image
          source={videos[post.video][tier]}
          recyclingKey={`${post.id}:video`}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View style={styles.playBadge}>
          <Text style={styles.playGlyph}>▶</Text>
        </View>
      </View>
    );
  }
  const ids = post.images;
  if (ids.length === 0) {
    return null;
  }
  if (ids.length === 1) {
    const asset = images[ids[0]];
    const aspect = Math.min(1.91, Math.max(0.8, asset.width / asset.height));
    return (
      <View style={[styles.frame, { width, height: width / aspect }]}>
        <Tile post={post} index={0} tier={tier} style={StyleSheet.absoluteFill} />
      </View>
    );
  }
  if (ids.length === 3) {
    const big = ((width - GAP) * 2) / 3;
    const small = width - GAP - big;
    const smallHeight = (big - GAP) / 2;
    return (
      <View style={[styles.frame, styles.row, { width, height: big }]}>
        <Tile post={post} index={0} tier={tier} style={{ width: big, height: big }} />
        <View style={styles.column}>
          <Tile post={post} index={1} tier={tier} style={{ width: small, height: smallHeight }} />
          <Tile post={post} index={2} tier={tier} style={{ width: small, height: smallHeight }} />
        </View>
      </View>
    );
  }
  const side = (width - GAP) / 2;
  return (
    <View style={[styles.frame, styles.row, styles.wrap, { width }]}>
      {ids.map((_, index) => (
        <Tile key={index} post={post} index={index} tier={tier} style={{ width: side, height: side }} />
      ))}
    </View>
  );
}

interface TileProps {
  post: Post;
  index: number;
  tier: 'thumb' | 'medium';
  style: object;
}

function Tile({ post, index, tier, style }: TileProps) {
  return (
    <Image
      source={images[post.images[index]][tier]}
      recyclingKey={`${post.id}:${index}`}
      style={[styles.tile, style]}
      contentFit="cover"
    />
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', gap: GAP },
  wrap: { flexWrap: 'wrap' },
  column: { gap: GAP },
  tile: { backgroundColor: colors.surface },
  playBadge: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -26,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playGlyph: { color: '#fff', fontSize: 20, marginLeft: 3 },
});

// The reference SDK stamp, normally inserted by Metro.
