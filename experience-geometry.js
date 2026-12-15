export const clamp = value => Math.min(1, Math.max(0, value));

// Each interval runs from the moment one chapter becomes current to the next.
export function progress(positions, y) {
  let index = 0;
  while (index + 1 < positions.length && y >= positions[index + 1] - 1) index++;
  const span = positions[index + 1] - positions[index];
  const fraction = span > 0 ? clamp((y - positions[index]) / span) : 0;
  return { index, percent: (index + fraction) * 100 / (positions.length - 1) };
}

export function constellation(count) {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963;
    const r = Math.sqrt((i + 0.6) / count);
    return { x: .5 + Math.cos(angle) * r * .465, y: .5 + Math.sin(angle) * r * .452 };
  });
}
