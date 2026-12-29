/** Whether this browser can hand a file to another app. Asked with the real file: some take text but no pictures. */
export function canShare(file: File): boolean {
  try { return typeof navigator.share === "function" && !!navigator.canShare?.({ files: [file] }); } catch { return false; }
}

/**
 * Opens the share sheet of the device. Has to be called straight from a click, with the file ready. "handed" means that an app
 * took it, not that anything was sent: nobody tells the page about that.
 */
export async function shareFile(file: File, title: string): Promise<"handed" | "cancelled" | "failed"> {
  try {
    await navigator.share({ files: [file], title, text: "Please find my project requirements attached." });
    return "handed";
  } catch (e) {
    return e instanceof DOMException && e.name === "AbortError" ? "cancelled" : "failed";
  }
}

/** Saves a file. Its address is given back once the browser had time to read it. */
export function download(file: File) {
  const url = URL.createObjectURL(file), a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
