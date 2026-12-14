import { useFrame } from '@react-three/fiber';
import { simClock, MAX_SPIN_DAYS_PER_SEC } from '@/lib/simClock';
import { SPEED_PRESETS, useSimStore } from '@/store/useSimStore';

/** Продвигает время симуляции. Монтируется раньше тел, чтобы они читали актуальное время. */
export function SimClock() {
  useFrame((_, dt) => {
    const { playing, speedIndex } = useSimStore.getState();
    if (!playing) return;
    const step = dt;
    const speed = SPEED_PRESETS[speedIndex].daysPerSec;
    simClock.days += step * speed;
    simClock.spinDays += step * Math.min(speed, MAX_SPIN_DAYS_PER_SEC);
  });
  return null;
}
