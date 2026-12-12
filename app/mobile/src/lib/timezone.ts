import * as Localization from "expo-localization";

export function detectDeviceTimezone(): string | undefined {
  const zone = Localization.getCalendars()[0]?.timeZone;
  return zone?.trim() || undefined;
}
