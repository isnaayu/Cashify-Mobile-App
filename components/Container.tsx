import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import spacing from '@/theme/spacing';

interface ContainerProps extends ViewProps {
  children: React.ReactNode;
}

export const Container = ({ children, style, ...props }: ContainerProps) => {
  return (
    <View style={[styles.container, style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
