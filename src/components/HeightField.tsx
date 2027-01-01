import { useId, useState } from 'react';
import { clampHeight, HEIGHT_ERROR, MAX_HEIGHT, MIN_HEIGHT, validHeight } from '../utils/height';

export function HeightField({ value, onChange }: {
  value: string;
  onChange: (value: string) => void;
}) {
  const messageId = useId();
  const [slider, setSlider] = useState(() => clampHeight(Number(value)));
  const valid = validHeight(value);

  function update(raw: string) {
    const digits = raw.replace(/\D/g, '').slice(0, 3);
    onChange(digits);
    if (validHeight(digits)) setSlider(Number(digits));
  }

  return <div className="height-field">
    <label>키 <input type="text" inputMode="numeric" maxLength={3} required
      aria-label="키(cm)" aria-invalid={!valid} aria-describedby={valid ? undefined : messageId}
      value={value} onChange={e => update(e.target.value)}
      onBlur={() => {
        if (/^\d{3}$/.test(value) && !valid) update(String(clampHeight(Number(value))));
      }}
    /> cm</label>
    <input aria-label="키 조절" type="range" min={MIN_HEIGHT} max={MAX_HEIGHT}
      value={slider} onChange={e => update(e.target.value)} />
    {!valid && <small id={messageId} role="alert">{HEIGHT_ERROR}</small>}
  </div>;
}
