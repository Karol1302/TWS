export interface RidgeBandProfile {
  /** Bazowa linia horyzontu przy w pełni zalanym kadrze (w górę poza widok). */
  topRestY: number;
  /** Bazowa linia poniżej widoku przed rozpoczęciem przejścia. */
  bottomRestY: number;
  /** Wagi harmonicznych (częstotliwość, amplituda, faza) do późniejszej podmiany na profil Beskidu Małego. */
  harmonics: ReadonlyArray<{ freq: number; amp: number; phase: number }>;
}

/**
 * Konfigurowalny profil grzbietu górskiego dla przejścia w stylu Route 66.
 * Można go zastąpić bezpośrednio punktami wybranego pasma Beskidu Małego.
 */
export const BESKID_FLOOD_RIDGE_PROFILE: RidgeBandProfile = {
  topRestY: -0.14,
  bottomRestY: 1.12,
  harmonics: [
    { freq: 1.45, amp: 0.048, phase: 0.4 },
    { freq: 3.6, amp: 0.024, phase: 1.7 },
    { freq: 8.2, amp: 0.011, phase: 0.9 },
    { freq: 16.5, amp: 0.0045, phase: 2.3 },
  ],
};

/**
 * Buduje ścieżkę `d` w układzie `objectBoundingBox` (`0..1`) zalewającą warstwę od dołu ku górze.
 */
export function buildForestFloodPath(
  rawProgress: number,
  steps = 36,
  profile: RidgeBandProfile = BESKID_FLOOD_RIDGE_PROFILE,
): string {
  const progress = Math.max(0, Math.min(1, rawProgress));
  const baseY = profile.bottomRestY - progress * (profile.bottomRestY - profile.topRestY);
  // Amplituda najmocniejsza w środku przejścia, łagodnie wygaszana przy krańcach (0 oraz 1)
  const crestFactor = Math.sin(progress * Math.PI);
  const coords: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const x = i / steps;
    let offset = 0;
    for (const h of profile.harmonics) {
      offset += Math.sin(x * Math.PI * 2 * h.freq + h.phase) * h.amp;
    }
    // Lekkie uniesienie grzbietu w stronę prawego pasma (Leskowiec / Potrójna)
    const asymmetricSlope = (x - 0.35) * -0.025 * crestFactor;
    const y = Math.max(
      -0.22,
      Math.min(1.18, baseY + (offset + asymmetricSlope) * (0.28 + crestFactor * 0.72)),
    );
    coords.push(`L ${x.toFixed(4)} ${y.toFixed(4)}`);
  }

  return `M 0 1.2 ${coords.join(" ")} L 1 1.2 Z`;
}
