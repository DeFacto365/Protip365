// One-tap backups in the app's hidden Google Drive folder. Nothing is saved without a tap.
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
  authorize(chooseAccount: boolean): Promise<string>;
  forgetToken(token: string): Promise<void>;
};
const native = requireOptionalNativeModule<Native>("ProTipCloud");
export const cloudAvailable = () => native !== null;
export const canChooseAccount = true;
const FILES = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id";

async function send(url: string, token: string, init: RequestInit): Promise<{ status: number; body: string }> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 45000);
  try {
    const response = await fetch(url, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${token}` },
      signal: abort.signal,
    });
    return { status: response.status, body: await response.text() };
  } catch {
    throw new CloudError("cloud_offline");
  } finally {
    clearTimeout(timer);
  }
}
async function drive(url: string, init: RequestInit = {}, chooseAccount = false): Promise<string> {
  if (!native) throw new CloudError("cloud_off");
  let token = await native.authorize(chooseAccount);
  let result = await send(url, token, init);
  if (result.status === 401) {
    // The saved permission went stale: ask Google for a fresh one, once.
    await native.forgetToken(token);
    token = await native.authorize(false);
    result = await send(url, token, init);
  }
  if (result.status >= 200 && result.status < 300) return result.body;
  if (result.status === 403 && result.body.includes("storageQuotaExceeded")) throw new CloudError("cloud_full");
  throw new CloudError("cloud_failed");
}
export async function saveToCloud(data: Data): Promise<"saved" | "waiting"> {
  const boundary = `protip365-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const part = (content: string) =>
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${content}\r\n`;
  await drive(UPLOAD, {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body:
      part(JSON.stringify({ name: backupName(new Date()), parents: ["appDataFolder"] })) +
      part(JSON.stringify(data)) +
      `--${boundary}--`,
  });
  return "saved";
}
export async function listCloud(chooseAccount = false): Promise<CloudBackup[]> {
  const files: { id: string; name: string }[] = [];
  let page = "";
  do {
    const body = JSON.parse(
      await drive(
        `${FILES}?spaces=appDataFolder&pageSize=100&fields=nextPageToken,files(id,name)` +
          (page && `&pageToken=${encodeURIComponent(page)}`),
        {},
        chooseAccount && !page,
      ),
    ) as { files?: { id: string; name: string }[]; nextPageToken?: string };
    files.push(...(body.files ?? []));
    page = body.nextPageToken ?? "";
  } while (page);
  return dated(files);
}
export async function readCloud(id: string): Promise<Data> {
  return parse(await drive(`${FILES}/${encodeURIComponent(id)}?alt=media`));
}
