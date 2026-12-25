export type EventData = Record<string, unknown>;

export type Event<TData extends object = EventData> = {
  id?: number;
  timestamp: Date;
  duration: number;
  data: TData;
};

export type NewEvent<TData extends object = EventData> = {
  timestamp: Date;
  duration?: number;
  data: TData;
};

export type HeartbeatOptions = {
  pulsetime: number;
};

export type RawEvent = {
  id?: number | null;
  timestamp: string;
  duration?: number;
  data: object;
};

export type EventRange = {
  start?: Date;
  end?: Date;
};

export type GetEventsOptions = EventRange & {
  limit?: number;
};

export type CurrentWindowData = {
  app: string;
  title: string;
};

export type AfkStatusData = {
  status: 'afk' | 'not-afk';
};

export type WebTabData = {
  url: string;
  title: string;
  audible: boolean;
  incognito: boolean;
};

export type EditorActivityData = {
  file: string;
  project: string;
  language: string;
};
