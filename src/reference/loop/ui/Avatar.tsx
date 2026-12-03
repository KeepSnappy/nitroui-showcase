import { Image } from '../../../host/image';
import { StyleSheet } from '../../../host/native';
import { avatars } from '../assets/manifest';
import { colors } from './theme';

interface Props {
  avatar: number;
  size?: number;
}

export function Avatar({ avatar, size = 40 }: Props) {
  return (
    <Image
      source={avatars[avatar]}
      style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      cachePolicy="memory-disk"
    />
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: colors.surface },
});

// The reference SDK stamp, normally inserted by Metro.
