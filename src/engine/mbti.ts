export const AXES = ['EI', 'NS', 'FT', 'JP'] as const;
export type Mbti = `${'E'|'I'}${'N'|'S'}${'F'|'T'}${'J'|'P'}`;

export function isMbti(value: string): value is Mbti {
  return /^[EI][NS][FT][JP]$/.test(value);
}

// Integer hundredths keep the 16 combinations reproducible.
export function mbtiToVibeAxes(type: Mbti, mode: 'spec' | 'uniform' = 'uniform') {
  const [ei, ns, ft, jp] = type;
  const e = ei === 'E' ? 1 : -1;
  const n = ns === 'N' ? 1 : -1;
  const t = ft === 'T' ? 1 : -1;
  const j = jp === 'J' ? 1 : -1;
  const spec = mode === 'spec';
  return {
    vibeTemp: (spec ? 90*t + 30*n + 20*j : 80*t + 40*n + 20*j) / 100,
    vibeEnergy: (spec ? 90*e - 35*j - 15*n : 80*e - 40*j - 20*n) / 100,
  };
}
