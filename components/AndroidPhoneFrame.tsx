import { ReactNode, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, type ViewStyle } from 'react-native';

const FRAME_W = 412;
const FRAME_H = 892;

function webShadow(shadow: string): ViewStyle {
  if (Platform.OS !== 'web') return {};
  return { boxShadow: shadow } as ViewStyle;
}

/** Pixel-style Android bezel for Expo web preview only. */
export function AndroidPhoneFrame({
  children,
  screenBg = '#001a0e',
  deskBg = '#121417',
}: {
  children: ReactNode;
  screenBg?: string;
  deskBg?: string;
}) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const update = () => {
      const pad = 56;
      const sx = (window.innerWidth - pad) / FRAME_W;
      const sy = (window.innerHeight - pad - 36) / FRAME_H;
      setScale(Math.min(1, sx, sy));
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // CSS `zoom` keeps hit-testing aligned with visuals; `transform: scale`
  // often makes taps/clicks miss inputs on Expo web.
  const scalerStyle: ViewStyle[] =
    Platform.OS === 'web'
      ? [styles.scaler, { zoom: scale } as ViewStyle]
      : [styles.scaler, { transform: [{ scale }] }];

  return (
    <View style={[styles.desk, { backgroundColor: deskBg }]}>
      <View style={scalerStyle}>
        <View style={[styles.sideBtn, styles.volUp]} pointerEvents="none" />
        <View style={[styles.sideBtn, styles.volDown]} pointerEvents="none" />
        <View style={[styles.sideBtn, styles.power]} pointerEvents="none" />

        <View style={[styles.chassis, webShadow('0 28px 64px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)')]}>
          <View
            style={[
              styles.bezel,
              webShadow('inset 0 0 0 1px rgba(255,255,255,0.08)'),
            ]}
          >
            <View style={[styles.screen, { backgroundColor: screenBg }]}>
              <View style={styles.punchRow} pointerEvents="none">
                <View style={styles.punchHole}>
                  <View style={styles.lens} />
                </View>
              </View>

              <View style={styles.content}>{children}</View>

              <View style={styles.navBar} pointerEvents="none">
                <View style={styles.gesturePill} />
              </View>
            </View>
          </View>
        </View>
      </View>

      <Text style={styles.caption} pointerEvents="none">
        BinGo! · Android preview
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  desk: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaler: {
    width: FRAME_W,
    height: FRAME_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chassis: {
    width: FRAME_W,
    height: FRAME_H,
    borderRadius: 44,
    backgroundColor: '#1a1c1e',
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.55,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 24 },
  },
  bezel: {
    flex: 1,
    borderRadius: 38,
    backgroundColor: '#0b0c0d',
    padding: 3,
  },
  screen: {
    flex: 1,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: '#001a0e',
    position: 'relative',
  },
  content: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  punchRow: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    zIndex: 20,
    alignItems: 'center',
  },
  punchHole: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#0b0c0d',
  },
  lens: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#334155',
  },
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 24,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 9,
    zIndex: 20,
  },
  gesturePill: {
    width: 112,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.38)',
  },
  sideBtn: {
    position: 'absolute',
    backgroundColor: '#2a2d31',
    borderRadius: 2,
    zIndex: 5,
  },
  volUp: {
    left: -3,
    top: 180,
    width: 3,
    height: 36,
  },
  volDown: {
    left: -3,
    top: 228,
    width: 3,
    height: 52,
  },
  power: {
    right: -3,
    top: 220,
    width: 3,
    height: 64,
  },
  caption: {
    marginTop: 18,
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
