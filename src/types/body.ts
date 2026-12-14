export type BodyType = 'star' | 'planet' | 'dwarf-planet' | 'moon' | 'asteroid' | 'comet';

/** Кеплеровы элементы на эпоху J2000 (JPL, приближённые элементы 1800–2050 гг.). */
export interface OrbitElements {
  /** Большая полуось, а.е. */
  semiMajorAxisAu: number;
  eccentricity: number;
  /** Наклонение к эклиптике, град. */
  inclinationDeg: number;
  /** Средняя долгота на эпоху J2000, град. */
  meanLongitudeDeg: number;
  /** Долгота перигелия, град. */
  longitudePerihelionDeg: number;
  /** Долгота восходящего узла, град. */
  longitudeAscNodeDeg: number;
  /** Сидерический период обращения, сут. */
  periodDays: number;
}

export interface RingSpec {
  /** Внутренний и внешний радиусы в радиусах планеты (экваториальных). */
  innerRadii: number;
  outerRadii: number;
}

export interface CelestialBody {
  id: string;
  nameRu: string;
  nameEn: string;
  type: BodyType;
  /** id родителя (для спутников); для планет — 'sun'. Для Солнца — null. */
  parentId: string | null;
  /** Средний радиус, км (для информационных карточек). */
  meanRadiusKm: number;
  /** Экваториальный радиус, км (для рендера). */
  equatorialRadiusKm: number;
  /** Сжатие (a-b)/a. */
  flattening: number;
  /** Орбита; у Солнца отсутствует. */
  orbit?: OrbitElements;
  /**
   * Сидерический период вращения, часы (по модулю).
   * Направление вращения задаётся наклоном оси: наклон > 90° означает обратное вращение.
   */
  rotationPeriodHours: number;
  /** Наклон оси к плоскости орбиты, град. */
  axialTiltDeg: number;
  /** Цвет-заглушка до этапа 2 (текстуры). */
  placeholderColor: string;
  rings?: RingSpec;
}

export type ScaleMode = 'overview' | 'scientific';
