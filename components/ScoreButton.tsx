import { Pressable, StyleSheet, Text } from 'react-native';

type ScoreButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function ScoreButton({ label, onPress, disabled = false }: ScoreButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.pressed]}>
      <Text style={styles.plus}>+1</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  pressed: {
    opacity: 0.75,
  },
  plus: {
    color: '#58c466',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  label: {
    color: '#f5fbff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
});
