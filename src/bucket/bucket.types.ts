export type Bucket = {
  id: string;
  name?: string;
  type: string;
  client: string;
  hostname: string;
  created: Date;
  lastUpdated?: Date;
  data: Record<string, unknown>;
};

export type NewBucket = {
  type: string;
  client: string;
  hostname: string;
};

export type RawBucket = {
  id: string;
  name?: string | null;
  type: string;
  client: string;
  hostname: string;
  created: string;
  last_updated?: string | null;
  data?: Record<string, unknown>;
};

export type EnsureBucketResult = {
  alreadyExisted: boolean;
};
