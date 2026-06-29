import { Pressable, StyleSheet, Text } from 'react-native';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};

export function AppButton({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
}: AppButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyles[variant],
        (pressed || disabled) && styles.buttonPressed,
      ]}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#f5fbff',
    fontSize: 16,
    fontWeight: '700',
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: '#58c466',
  },
  secondary: {
    backgroundColor: '#17374f',
  },
  danger: {
    backgroundColor: '#d9534f',
  },
});
