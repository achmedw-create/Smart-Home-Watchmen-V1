export interface Point {
  x: number;
  y: number;
}

export interface CameraConfig {
  id?: string;
  name: string;
  streamUrl: string;
  codec?: string;
  resolution?: string;
  boundary?: Point[];
  baselineUrl?: string;
  confidence?: number;
}

export type OnboardingStep = 
  | 'discovery'
  | 'stream-test'
  | 'placement'
  | 'boundary'
  | 'baseline'
  | 'setup-test';
