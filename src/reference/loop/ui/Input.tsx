import type { Ref } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from '../../../host/native';
import { colors, font, radius, spacing } from './theme';

interface Props extends TextInputProps {
  ref?: Ref<TextInput>;
}

export function Input({ style, ref, ...props }: Props) {
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={colors.textMuted}
      style={[styles.input, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: font.body,
    color: colors.text,
  },
});

// The reference SDK stamp, normally inserted by Metro.
