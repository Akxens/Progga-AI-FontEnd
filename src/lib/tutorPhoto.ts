// Keep the file in this tab across sign-in, never in a URL or persistent storage.
let pending: { key: string; file: File } | undefined;

export function keepTutorPhoto(file: File) {
  const key = crypto.randomUUID();
  pending = { key, file };
  window.setTimeout(() => {
    if (pending?.key === key) pending = undefined;
  }, 10 * 60_000);
  return key;
}

export function takeTutorPhoto(key: string | null) {
  if (!pending || pending.key !== key) return;
  const { file } = pending;
  pending = undefined;
  return file;
}
