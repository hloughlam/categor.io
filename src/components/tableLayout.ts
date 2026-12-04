import { layout } from '@/theme';

export type TableKind = 'hero' | 'lobby' | 'play' | 'reveal' | 'finale';

export function conferenceTableSize(width: number, height: number, kind: TableKind) {
  const wide = width >= layout.wideBreakpoint;

  if (kind === 'hero') {
    const tableWidth = Math.min(360, width - 32);
    return { width: tableWidth, height: Math.round(tableWidth * 0.68), wide };
  }

  const maxWidth = Math.min(width - (wide ? 24 : 8), wide ? 1180 : width - 8);
  const heightShare =
    kind === 'play' ? (wide ? 0.58 : 0.4) : kind === 'reveal' ? (wide ? 0.7 : 0.52) : wide ? 0.58 : 0.44;
  const maxHeight = Math.min(height * heightShare, wide ? 620 : 360);
  const ratio = 0.58;
  let tableWidth = maxWidth;
  let tableHeight = tableWidth * ratio;
  if (tableHeight > maxHeight) {
    tableHeight = maxHeight;
    tableWidth = Math.min(maxWidth, tableHeight / ratio);
  }

  return {
    width: Math.round(tableWidth),
    height: Math.round(Math.max(tableHeight, wide ? 280 : 220)),
    wide,
  };
}
