import { Pressable, StyleSheet, Text, View } from 'react-native';
import { shiftTextSize, TEXT_SIZES, useTextSize } from '../lib/textSize';
import { fonts, hole, labelSpacing, usePalette } from '../lib/theme';

/**
 * The Telescope: text size. Alice opens out like a telescope; so does the
 * story. Two buttons, one smaller and one larger, remembered on the phone.
 * Pinching the story does the same (lib/textSize.ts). The hint "or pinch the
 * page" waits until the pinch has been tried on a real phone.
 */
export function Telescope({ onDark }: { onDark?: boolean }) {
  const p = usePalette();
  const { step, smallest, largest } = useTextSize();
  const ink = onDark ? hole.ink : p.ink;
  const muted = onDark ? hole.muted : p.muted;
  const rule = onDark ? hole.thread : p.rule;

  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.kicker, { color: muted }]}>THE TELESCOPE</Text>
        <Text style={[styles.sub, { color: muted }]}>
          Text size {step + 1} of {TEXT_SIZES.length}
        </Text>
      </View>
      <SizeButton
        label="Smaller text"
        glyph="A"
        glyphSize={14}
        disabled={smallest}
        colours={{ ink, rule }}
        onPress={() => shiftTextSize(-1)}
      />
      <SizeButton
        label="Larger text"
        glyph="A"
        glyphSize={21}
        disabled={largest}
        colours={{ ink, rule }}
        onPress={() => shiftTextSize(1)}
      />
    </View>
  );
}

function SizeButton({
  label,
  glyph,
  glyphSize,
  disabled,
  colours,
  onPress,
}: {
  label: string;
  glyph: string;
  glyphSize: number;
  disabled: boolean;
  colours: { ink: string; rule: string };
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        { borderColor: colours.rule, opacity: disabled ? 0.35 : pressed ? 0.6 : 1 },
      ]}
    >
      {/* Not scaled by the phone's own font size, so the two A's stay a pair. */}
      <Text allowFontScaling={false} style={[styles.glyph, { color: colours.ink, fontSize: glyphSize }]}>
        {glyph}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 },
  kicker: { fontFamily: fonts.label, fontSize: 11.5, letterSpacing: labelSpacing },
  sub: { fontFamily: fonts.bodyItalic, fontSize: 13, marginTop: 2 },
  button: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: { fontFamily: fonts.display },
});
