import { View, type ViewProps } from 'react-native';
import { useThemeColor } from '../hooks/use-theme-color';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const backgroundColor = useThemeColor({ light: lightColor || '#f8fafc', dark: darkColor || '#0f172a' }, 'background');

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
