const UTC_OFFSET = /(Z|[+-]\d{2}:?\d{2})$/;

export class TimeMapper {
  public static fromApiTimestamp(timestamp: string): Date {
    return new Date(UTC_OFFSET.test(timestamp) ? timestamp : `${timestamp}Z`);
  }
}
