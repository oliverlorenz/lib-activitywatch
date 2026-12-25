export class ActivityWatchApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ActivityWatchApiError';
  }
}

export class ActivityWatchConnectionError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ActivityWatchConnectionError';
  }
}
