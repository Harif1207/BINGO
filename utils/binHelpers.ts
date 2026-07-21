import { SmartBin } from '@/types';

/**
 * Marker / status color by fill level (Phase 3):
 * Green: <70%
 * Yellow: 70–89%
 * Red: ≥90%
 */
export function getBinMarkerColor(fillLevel: number): string {
  if (fillLevel >= 90) return '#EF4444';
  if (fillLevel >= 70) return '#F59E0B';
  return '#10B981';
}

export function getBinStatusLabel(fillLevel: number): string {
  if (fillLevel >= 90) return 'Kritis';
  if (fillLevel >= 70) return 'Hampir Penuh';
  return 'Aman';
}

export function getBinPriority(fillLevel: number): 'low' | 'medium' | 'high' {
  if (fillLevel >= 90) return 'high';
  if (fillLevel >= 70) return 'medium';
  return 'low';
}

export function isBinCritical(bin: SmartBin): boolean {
  return bin.fillLevel >= 90;
}

export function formatFillLevel(fillLevel: number): string {
  return `${Math.round(fillLevel)}%`;
}
