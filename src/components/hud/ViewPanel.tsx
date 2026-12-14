import { useSimStore } from '@/store/useSimStore';
import { Panel, ToggleButton } from './Panel';

export function ViewPanel() {
  const scaleMode = useSimStore((s) => s.scaleMode);
  const setScaleMode = useSimStore((s) => s.setScaleMode);
  const showOrbits = useSimStore((s) => s.showOrbits);
  const showLabels = useSimStore((s) => s.showLabels);
  const toggleOrbits = useSimStore((s) => s.toggleOrbits);
  const toggleLabels = useSimStore((s) => s.toggleLabels);

  return (
    <Panel className="flex w-64 flex-col gap-3 p-3">
      <div className="flex gap-1.5">
        <ToggleButton
          className="flex-1"
          active={scaleMode === 'overview'}
          onClick={() => setScaleMode('overview')}
        >
          Обзорный
        </ToggleButton>
        <ToggleButton
          className="flex-1"
          active={scaleMode === 'scientific'}
          onClick={() => setScaleMode('scientific')}
        >
          Научный
        </ToggleButton>
      </div>
      <p className="text-xs leading-relaxed text-white/55">
        {scaleMode === 'overview'
          ? 'Расстояния сжаты, размеры тел увеличены для наглядности.'
          : 'Расстояния и размеры в истинном масштабе. Тела видны как метки.'}
      </p>
      <div className="flex gap-1.5">
        <ToggleButton className="flex-1" active={showOrbits} onClick={toggleOrbits}>
          Орбиты
        </ToggleButton>
        <ToggleButton className="flex-1" active={showLabels} onClick={toggleLabels}>
          Названия
        </ToggleButton>
      </div>
    </Panel>
  );
}
