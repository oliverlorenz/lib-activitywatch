export type ExportedBucket = Record<string, unknown> & {
  id: string;
  events?: unknown[];
};

export type BucketsExport = {
  buckets: Record<string, ExportedBucket>;
};
