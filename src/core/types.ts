import type { ComponentType } from 'react';

/**
 * Second-hand animation mode.
 */
export type MotionMode = 'tick' | 'sweep';

/**
 * Runtime host environment.
 */
export type HostMode = 'web' | 'lively';

/**
 * Curated dark low-glare color palette for a clock design.
 */
export interface ClockPalette {
  background: string;
  primary: string;
  secondary: string;
  muted: string;
}

/**
 * Date slot coordinates inside the 1000x1000 SVG viewBox.
 */
export interface DateSlotSpec {
  x: number;
  y: number;
  anchor?: 'start' | 'middle' | 'end';
}

/**
 * Props passed to every clock design SVG component.
 */
export interface ClockDesignProps {
  hoursAngle: number;
  minutesAngle: number;
  secondsAngle: number;
  formattedDate: string;
  showSecondHand: boolean;
  showDate: boolean;
  accentColor: string;
  sponsorLogo?: string | null;
}

/**
 * Contract for registering an independent clock design in the design registry.
 */
export interface ClockDesignDefinition {
  id: string;
  name: string;
  description: string;
  author: string;
  defaultPalette: ClockPalette;
  defaultAccentColor: string;
  dateSlot: DateSlotSpec;
  supportsSweep: boolean;
  defaultScale: number;
  component: ComponentType<ClockDesignProps>;
}

/**
 * Unified user/host customization settings.
 */
export interface ClockSettings {
  designId: string;
  clockScale: number;
  offsetX: number;
  offsetY: number;
  motionMode: MotionMode;
  showSecondHand: boolean;
  showDate: boolean;
  accentColor: string;
  bgDim: number;
  galleryEnabled: boolean;
  galleryOpacity: number;
  galleryPhotos: string[];
  activePhotoIndex: number;
  sponsorLogo: string | null;
}
