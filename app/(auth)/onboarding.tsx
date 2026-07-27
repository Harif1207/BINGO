import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Platform,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
  type ViewToken,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Radio,
  Truck,
  Timer,
  Leaf,
  ChevronRight,
  Award,
} from 'lucide-react-native';
import { ONBOARDING_KEY } from '@/lib/onboarding';

const { width: SCREEN_W } = Dimensions.get('window');
const SLIDE_W = Math.min(SCREEN_W, 412);

type Pillar = {
  key: string;
  kicker: string;
  title: string;
  highlight: string;
  body: string;
  Icon: typeof Radio;
  accent: string;
};

const PILLARS: Pillar[] = [
  {
    key: 'iot',
    kicker: 'PILLAR 01',
    title: 'IoT Live',
    highlight: 'Monitoring',
    body:
      'Sensor VL53L0X + MQTT memantau fill level tong pintar secara real-time — petugas tahu titik kritis tanpa menebak.',
    Icon: Radio,
    accent: '#2ECC71',
  },
  {
    key: 'pickup',
    kicker: 'PILLAR 02',
    title: 'On-Demand',
    highlight: 'Pickup',
    body:
      'Jemput sampah rumah/besar langsung dari app. Input Tinggi Volume (cm) + foto bukti — sesuai use case skripsi.',
    Icon: Truck,
    accent: '#6bfe9c',
  },
  {
    key: 'sla',
    kicker: 'PILLAR 03',
    title: 'SLA &',
    highlight: 'Logistics',
    body:
      'Sopir terikat SLA 1 jam setelah Accept. Countdown live di duty console menjamin layanan municipal yang profesional.',
    Icon: Timer,
    accent: '#F59E0B',
  },
];

function AmbientGlow() {
  return (
    <View style={styles.ambient} pointerEvents="none">
      <View style={[styles.glow, styles.glowTL]} />
      <View style={[styles.glow, styles.glowBR]} />
      <View style={[styles.glow, styles.glowMid]} />
    </View>
  );
}

function PillarCard({ item }: { item: Pillar }) {
  const Icon = item.Icon;
  return (
    <View style={[styles.slide, { width: SLIDE_W }]}>
      <View style={styles.card}>
        <View style={[styles.iconRing, { borderColor: `${item.accent}55` }]}>
          <View style={[styles.iconCore, { backgroundColor: `${item.accent}22` }]}>
            <Icon size={28} color={item.accent} />
          </View>
        </View>

        <Text style={styles.kicker}>{item.kicker}</Text>
        <Text style={styles.cardTitle}>
          {item.title}{' '}
          <Text style={{ color: item.accent }}>{item.highlight}</Text>
        </Text>
        <Text style={styles.cardBody}>{item.body}</Text>

        {item.key === 'iot' ? (
          <View style={styles.telemetryRow}>
            {['42%', '85%', '12%'].map((pct, i) => (
              <View key={pct} style={styles.telemetryChip}>
                <View
                  style={[
                    styles.telemetryDot,
                    {
                      backgroundColor:
                        i === 1 ? '#ba1a1a' : i === 0 ? '#F59E0B' : '#2ECC71',
                    },
                  ]}
                />
                <Text style={styles.telemetryPct}>{pct}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {item.key === 'sla' ? (
          <View style={styles.slaBadge}>
            <Timer size={14} color="#F59E0B" />
            <Text style={styles.slaBadgeText}>SLA: 1 Jam · Strict</Text>
          </View>
        ) : null}

        {item.key === 'pickup' ? (
          <View style={styles.pickupMeta}>
            <Text style={styles.pickupMetaText}>Tinggi volume · cm</Text>
            <Text style={styles.pickupMetaSep}>·</Text>
            <Text style={styles.pickupMetaText}>Foto bukti</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Cinematic Eco-Professional onboarding — thesis defense welcome.
 * Forest #001f11 · Mint #2ECC71 · Obsidian #111111
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<Pillar>>(null);
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  const finish = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, '1');
    router.replace('/(auth)/login');
  }, [router]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const i = viewableItems[0]?.index;
      if (typeof i === 'number') setIndex(i);
    }
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 60 }).current;

  const goNext = () => {
    if (index >= PILLARS.length - 1) {
      finish();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  const onScroll = (_e: NativeSyntheticEvent<NativeScrollEvent>) => {
    /* reserved for parallax */
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <AmbientGlow />

      {/* Brand header */}
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Leaf size={18} color="#2ECC71" />
        </View>
        <View style={styles.flex1}>
          <Text style={styles.brand}>
            BinGo!<Text style={styles.brandMint}>.</Text>
          </Text>
          <Text style={styles.brandSub}>Eco-Smart Waste · Palembang</Text>
        </View>
        <TouchableOpacity onPress={finish} hitSlop={12}>
          <Text style={styles.skip}>Lewati</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.heroCopy}>
        <Text style={styles.heroEyebrow}>WELCOME TO THE SYSTEM</Text>
        <Text style={styles.heroTitle}>
          Municipal waste,{'\n'}
          <Text style={styles.heroMint}>reimagined.</Text>
        </Text>
        <Text style={styles.heroBody}>
          IoT · On-Demand · SLA 1 Jam · Eco-Rewards
        </Text>
      </View>

      <Animated.View style={[styles.carouselWrap, { opacity: fade }]}>
        <FlatList
          ref={listRef}
          data={PILLARS}
          keyExtractor={(item) => item.key}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={SLIDE_W}
          snapToAlignment="start"
          onScroll={onScroll}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          renderItem={({ item }) => <PillarCard item={item} />}
          getItemLayout={(_, i) => ({
            length: SLIDE_W,
            offset: SLIDE_W * i,
            index: i,
          })}
        />
      </Animated.View>

      {/* Dots */}
      <View style={styles.dots}>
        {PILLARS.map((p, i) => (
          <View
            key={p.key}
            style={[
              styles.dot,
              i === index && styles.dotActive,
              i === index && { backgroundColor: p.accent },
            ]}
          />
        ))}
      </View>

      {/* Eco rewards teaser */}
      <View style={styles.rewardsStrip}>
        <Award size={16} color="#2ECC71" />
        <Text style={styles.rewardsText}>
          Plus Eco-Rewards — prestige points untuk warga terverifikasi
        </Text>
      </View>

      {/* CTA */}
      <View style={styles.ctaWrap}>
        <TouchableOpacity
          style={styles.cta}
          activeOpacity={0.92}
          onPress={goNext}
        >
          <Text style={styles.ctaText}>
            {index >= PILLARS.length - 1
              ? 'Masuk ke Sistem'
              : 'Lanjut'}
          </Text>
          <ChevronRight size={20} color="#ffffff" />
        </TouchableOpacity>
        {index >= PILLARS.length - 1 ? (
          <TouchableOpacity onPress={finish} style={styles.secondaryCta}>
            <Text style={styles.secondaryCtaText}>Get Started</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#001f11',
  },
  flex1: { flex: 1 },
  ambient: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
    ...(Platform.OS === 'web'
      ? ({ filter: 'blur(48px)' } as object)
      : { opacity: 0.55 }),
  },
  glowTL: {
    width: 220,
    height: 220,
    top: -40,
    left: -60,
    backgroundColor: 'rgba(46, 204, 113, 0.14)',
  },
  glowBR: {
    width: 260,
    height: 260,
    bottom: 80,
    right: -80,
    backgroundColor: 'rgba(107, 254, 156, 0.1)',
  },
  glowMid: {
    width: 160,
    height: 160,
    top: '42%',
    left: '30%',
    backgroundColor: 'rgba(46, 204, 113, 0.06)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(46, 204, 113, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  brandMint: {
    color: '#2ECC71',
  },
  brandSub: {
    fontSize: 11,
    color: '#75a085',
    marginTop: 1,
  },
  skip: {
    fontSize: 13,
    fontWeight: '600',
    color: '#75a085',
  },
  heroCopy: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 8,
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: 'rgba(46, 204, 113, 0.85)',
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -1,
    lineHeight: 40,
  },
  heroMint: {
    color: '#2ECC71',
  },
  heroBody: {
    marginTop: 12,
    fontSize: 13,
    color: '#75a085',
    letterSpacing: 0.2,
  },
  carouselWrap: {
    marginTop: 20,
  },
  slide: {
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: 'rgba(10, 54, 34, 0.88)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
    padding: 24,
    minHeight: 280,
  },
  iconRing: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  iconCore: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: '#75a085',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.6,
    marginBottom: 12,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.72)',
  },
  telemetryRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
  telemetryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 31, 17, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.25)',
  },
  telemetryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  telemetryPct: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  slaBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  slaBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F59E0B',
  },
  pickupMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  pickupMetaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6bfe9c',
  },
  pickupMetaSep: {
    color: '#75a085',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(117, 160, 133, 0.35)',
  },
  dotActive: {
    width: 22,
    borderRadius: 4,
  },
  rewardsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(46, 204, 113, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.22)',
  },
  rewardsText: {
    flex: 1,
    fontSize: 12,
    color: '#75a085',
    lineHeight: 17,
  },
  ctaWrap: {
    marginTop: 'auto',
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 16,
    gap: 10,
  },
  cta: {
    backgroundColor: '#111111',
    minHeight: 58,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  secondaryCta: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryCtaText: {
    color: '#2ECC71',
    fontSize: 14,
    fontWeight: '600',
  },
});
