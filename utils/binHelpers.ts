import { SmartBin } from '@/types';

/**
 * Get marker color based on bin fill level
 * Red: ≥90% (Critical)
 * Yellow: 50-89% (Warning)
 * Green: <50% (Normal)
 */
export function getBinMarkerColor(fillLevel: number): string {
  if (fillLevel >= 90) return '#EF4444'; // Red - Critical
  if (fillLevel >= 50) return '#F59E0B'; // Yellow/Orange - Warning
  return '#10B981'; // Green - Normal
}

/**
 * Get bin status label based on fill level
 */
export function getBinStatusLabel(fillLevel: number): string {
  if (fillLevel >= 90) return 'Penuh';
  if (fillLevel >= 50) return 'Setengah Penuh';
  return 'Kosong';
}

/**
 * Get bin priority based on fill level
 */
export function getBinPriority(fillLevel: number): 'low' | 'medium' | 'high' {
  if (fillLevel >= 90) return 'high';
  if (fillLevel >= 50) return 'medium';
  return 'low';
}

/**
 * Check if bin needs immediate attention
 */
export function isBinCritical(bin: SmartBin): boolean {
  return bin.fillLevel >= 90;
}

/**
 * Format bin fill level for display
 */
export function formatFillLevel(fillLevel: number): string {
  return `${Math.round(fillLevel)}%`;
}
