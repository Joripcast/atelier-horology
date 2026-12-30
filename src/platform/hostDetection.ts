import type { HostMode } from '../core/types';

/**
 * Determines the active runtime host mode.
 * Returns 'lively' when built with VITE_HOST_MODE=lively or when ?host=lively is present.
 */
export function detectHostMode(): HostMode {
  if (import.meta.env.VITE_HOST_MODE === 'lively') {
    return 'lively';
  }
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('host') === 'lively') {
      return 'lively';
    }
  }
  return 'web';
}
