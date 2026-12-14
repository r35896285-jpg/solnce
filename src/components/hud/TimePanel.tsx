import { useEffect, useState } from 'react';
import { dateFromDays } from '@/lib/orbit';
import { resetClockToNow, simClock } from '@/lib/simClock';
import { SPEED_PRESETS, useSimStore } from '@/store/useSimStore';
import { Panel, ToggleButton } from './Panel';

const FORMAT = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function ClockReadout() {
  const [text, setText] = useState(() => FORMAT.format(dateFromDays(simClock.days)));
  useEffect(() => {
    const id = setInterval(() => setText(FORMAT.format(dateFromDays(simClock.days))), 200);
    return () => clearInterval(id);
  }, []);
  return <span className="font-mono text-sm text-white/90">{text} UTC</span>;
}

export function TimePanel() {
  const playing = useSimStore((s) => s.playing);
  const setPlaying = useSimStore((s) => s.setPlaying);
  const speedIndex = useSimStore((s) => s.speedIndex);
  const setSpeedIndex = useSimStore((s) => s.setSpeedIndex);

  return (
    <Panel className="flex max-w-[calc(100vw-2rem)] flex-col items-center gap-2.5 px-4 py-3">
      <div className="flex items-center gap-3">
        <ClockReadout />
        <button
          type="button"
          onClick={()=>{resetClockToNow();setSpeedIndex(0);setPlaying(true);}}
          className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-white/70 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Сейчас
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <ToggleButton active={!playing} onClick={() => setPlaying(!playing)} className="min-w-[4.5rem]">
          {playing ? 'Пауза' : 'Пуск'}
        </ToggleButton>
        <span className="mx-1 h-4 w-px bg-white/10" aria-hidden />
        {SPEED_PRESETS.map((p, i) => (
          <ToggleButton key={p.label} active={i === speedIndex} onClick={() => setSpeedIndex(i)}>
            {p.label}
          </ToggleButton>
        ))}
      </div>
    </Panel>
  );
}
