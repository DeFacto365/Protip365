// One-tap backups in the app's own iCloud container. Nothing is saved without a tap.
import { requireOptionalNativeModule } from "expo";
import { Data, validData } from "./domain";

export type CloudBackup = { id: string; savedAt: Date };
export type CloudFailure =
  | "cloud_cancelled"
  | "cloud_off"
  | "cloud_offline"
  | "cloud_full"
  | "cloud_invalid"
  | "cloud_failed";
export class CloudError extends Error {
  constructor(public code: CloudFailure) {
    super(code);
  }
}
const codes: string[] = ["cloud_cancelled", "cloud_off", "cloud_offline", "cloud_full", "cloud_invalid"];
export const cloudFailure = (error: unknown): CloudFailure => {
  const code = (error as { code?: string } | null)?.code ?? "";
  return codes.includes(code) ? (code as CloudFailure) : "cloud_failed";
};

// protip365-backup-2026-12-30T17-32-00-123Z.json, always UTC.
const backupName = (at: Date) =>
  `protip365-backup-${at.toISOString().replace(/[:.]/g, "-")}.json`;
const backupDate = (name: string) => {
  const m = /^protip365-backup-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z\.json$/.exec(name);
  const date = m && new Date(`${m[1]}T${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`);
  return date && !Number.isNaN(date.getTime()) ? date : null;
};
const dated = (files: { id: string; name: string }[]): CloudBackup[] =>
  files
    .flatMap(({ id, name }) => {
      const savedAt = backupDate(name);
      return savedAt ? [{ id, savedAt }] : [];
    })
    .sort((a, b) => b.savedAt.getTime() - a.savedAt.getTime());
const parse = (raw: string): Data => {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new CloudError("cloud_invalid");
  }
  if (!validData(data)) throw new CloudError("cloud_invalid");
  return data;
};

type Native = {
  save(name: string, contents: string): Promise<boolean>;
  list(): Promise<string[]>;
  read(name: string): Promise<string>;
};
const native = requireOptionalNativeModule<Native>("ProTipCloud");
export const cloudAvailable = () => native !== null;
export const canChooseAccount = false;
const iCloud = () => {
  if (!native) throw new CloudError("cloud_off");
  return native;
};
/** "waiting" means iCloud has the file queued on this phone but not uploaded yet. */
export async function saveToCloud(data: Data): Promise<"saved" | "waiting"> {
  return (await iCloud().save(backupName(new Date()), JSON.stringify(data))) ? "saved" : "waiting";
}
export async function listCloud(_chooseAccount = false): Promise<CloudBackup[]> {
  return dated((await iCloud().list()).map((name) => ({ id: name, name })));
}
export async function readCloud(id: string): Promise<Data> {
  return parse(await iCloud().read(id));
}
