export type ServerInfo = {
  hostname: string;
  version: string;
  testing: boolean;
  deviceId: string;
  profile?: string;
};

export type RawServerInfo = {
  hostname: string;
  version: string;
  testing: boolean;
  device_id: string;
  profile?: string;
};
