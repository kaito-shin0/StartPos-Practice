import { useCallback, useState } from "react";
import JSZip from "jszip";
import { MOD } from "../mods/startpos";
import logoUrl from "../assets/logo.png";

export type DownloadFormat = "geode" | "zip";

async function urlToBytes(url: string): Promise<Uint8Array> {
  if (url.startsWith("data:")) {
    const comma = url.indexOf(",");
    const meta = url.slice(0, comma);
    const payload = url.slice(comma + 1);
    if (meta.includes(";base64")) {
      const bin = atob(payload);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new TextEncoder().encode(decodeURIComponent(payload));
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`could not load the file (${res.status})`);
  return new Uint8Array(await res.arrayBuffer());
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6000);
}

/**
 * downloadGeode: the compiled Android 64-bit .geode.
 * downloadSource: the C++ project as a .zip.
 */
export function useDownloads() {
  const [busy, setBusy] = useState<DownloadFormat | null>(null);
  const [error, setError] = useState<string | null>(null);

  const downloadGeode = useCallback(async () => {
    setBusy("geode");
    setError(null);
    try {
      const bytes = await urlToBytes(MOD.geodeUrl);

      // Never hand out a package without the compiled binary: Geode would
      // reject it with "Unable to find platform binary".
      const zip = await JSZip.loadAsync(bytes);
      const binary = `${MOD.id}.android64.so`;
      if (!zip.file(binary) || !zip.file("mod.json")) {
        throw new Error(`the package is missing ${binary}`);
      }

      // octet-stream so mobile browsers keep the ".geode" extension.
      saveBlob(new Blob([bytes as BlobPart], { type: "application/octet-stream" }), MOD.filenameGeode);
    } catch (e) {
      setError(e instanceof Error ? e.message : "download failed");
    } finally {
      setBusy(null);
    }
  }, []);

  const downloadSource = useCallback(async () => {
    setBusy("zip");
    setError(null);
    try {
      const zip = new JSZip();
      const root = zip.folder(MOD.filenameSourceZip.replace(/\.zip$/, ""))!;
      for (const file of MOD.files) root.file(file.path, file.content);
      try {
        root.file("logo.png", await urlToBytes(logoUrl));
      } catch {
        /* the project still builds without the logo */
      }
      saveBlob(await zip.generateAsync({ type: "blob" }), MOD.filenameSourceZip);
    } catch (e) {
      setError(e instanceof Error ? e.message : "download failed");
    } finally {
      setBusy(null);
    }
  }, []);

  return { busy, error, downloadGeode, downloadSource };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
