import { useMemo, type ComponentProps } from 'react';
import { View, type GestureResponderEvent, type TextStyle } from 'react-native';
import { persisted, useStore } from './store';

/**
 * The Telescope: how large the reading text is. "Curiouser and curiouser! Now
 * I'm opening out like the largest telescope that ever was!"
 *
 * Kept on the phone like everything else (D-011). It sits on top of the phone's
 * own font-size setting, which the app already follows, so a reader who has
 * set larger text system-wide gets both.
 */
export const TEXT_SIZES = [1, 1.15, 1.3, 1.5] as const;
const LARGEST = TEXT_SIZES.length - 1;

const store = persisted('text-size-v1', { step: 0 });
const clamp = (step: number) => Math.max(0, Math.min(LARGEST, Math.round(step)));

export function useTextSize() {
  const { step } = useStore(store);
  const s = clamp(step);
  return { step: s, scale: TEXT_SIZES[s], smallest: s === 0, largest: s === LARGEST };
}

export function shiftTextSize(by: number) {
  void store.update((prev) => ({ step: clamp(clamp(prev.step) + by) }));
}

/**
 * The reading styles, grown to the reader's size. Only reading text grows:
 * labels, buttons and headings already read comfortably, and growing them
 * would crowd the page.
 */
export function useScaled<T extends Record<string, TextStyle>>(styles: T): T {
  const { scale } = useTextSize();
  return useMemo(() => {
    if (scale === 1) return styles;
    const out = {} as Record<string, TextStyle>;
    for (const [k, s] of Object.entries(styles)) {
      out[k] = {
        ...s,
        ...(s.fontSize ? { fontSize: s.fontSize * scale } : null),
        ...(s.lineHeight ? { lineHeight: s.lineHeight * scale } : null),
      };
    }
    return out as T;
  }, [styles, scale]);
}

/** Fingers about a quarter further apart (or closer) is one step. */
const STEP_RATIO = 1.25;

const spread = (e: GestureResponderEvent) => {
  const t = e.nativeEvent.touches;
  if (t.length < 2) return 0;
  return Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
};

/**
 * Pinch to change the text size, as on a Kindle: it changes the text, not a
 * magnified picture of the page, so lines still fit the screen.
 *
 * Built on React Native's own touch handling, so it needs no new library and
 * ships over the air (D-008). It only ever claims a touch with two fingers on
 * the screen, so one-finger scrolling and tapping are untouched.
 *
 * The size changes once, when the fingers lift, by as many steps as the pinch
 * travelled. Changing it mid-pinch reflows the page under the fingers, and the
 * page's scrolling then takes the gesture away after the first step. If the
 * scrolling takes it anyway, the pinch so far still counts.
 */
export function usePinchTextSize(): Partial<ComponentProps<typeof View>> {
  return useMemo(() => {
    let start = 0;
    let last = 0;
    const two = (e: GestureResponderEvent) => e.nativeEvent.touches.length >= 2;
    const finish = () => {
      if (start && last) {
        const steps = Math.round(Math.log(last / start) / Math.log(STEP_RATIO));
        if (steps) shiftTextSize(steps);
      }
      start = 0;
      last = 0;
    };
    return {
      onStartShouldSetResponderCapture: two,
      onMoveShouldSetResponderCapture: two,
      onResponderGrant: (e: GestureResponderEvent) => {
        start = spread(e);
        last = start;
      },
      onResponderMove: (e: GestureResponderEvent) => {
        const now = spread(e);
        if (!now) return; // a finger lifted: keep the last two-finger reading
        if (!start) start = now;
        last = now;
      },
      onResponderRelease: finish,
      onResponderTerminate: finish,
      // Keep the gesture while two fingers are down; with one, let the page scroll.
      onResponderTerminationRequest: (e: GestureResponderEvent) => e.nativeEvent.touches.length < 2,
    };
  }, []);
}
