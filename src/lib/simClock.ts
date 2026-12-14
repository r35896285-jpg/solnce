import { jdFromDate, J2000_JD } from './orbit';

/**
 * Изменяемое состояние времени симуляции. Хранится вне React, чтобы обновляться
 * каждый кадр без перерисовки интерфейса.
 */
export const simClock = {
  /** Время симуляции, сут от J2000.0. */
  days: jdFromDate(new Date()) - J2000_JD,
  /** Накопленное «время вращения» для осевого вращения тел, сут (скорость ограничена). */
  spinDays: jdFromDate(new Date()) - J2000_JD,
};

export const resetClockToNow = () => {
  simClock.days = jdFromDate(new Date()) - J2000_JD;
  simClock.spinDays = simClock.days;
};

/** Верхний предел скорости осевого вращения: 1 сут симуляции в секунду (иначе мерцание). */
export const MAX_SPIN_DAYS_PER_SEC = 1;
