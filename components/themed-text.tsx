import { StyleSheet, Text, type TextProps } from 'react-native';
import { useThemeColor } from '../hooks/use-theme-color';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: { fontSize: 15, lineHeight: 24, color: '#334155' },
  defaultSemiBold: { fontSize: 15, lineHeight: 24, fontWeight: '700', color: '#1e293b' },
  title: { fontSize: 30, fontWeight: '900', lineHeight: 36, color: '#0f172a', letterSpacing: -0.5 },
  subtitle: { fontSize: 20, fontWeight: '800', color: '#1e293b', letterSpacing: -0.3 },
  link: { lineHeight: 30, fontSize: 15, color: '#4f46e5', fontWeight: '700' },
});
