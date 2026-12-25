import type { Timeperiod } from '../query/index.js';

export type ActiveTimeOptions = {
  windowBucketId: string;
  afkBucketId: string;
  timeperiods: Timeperiod[];
};

export type AppUsage = {
  app: string;
  duration: number;
};
