function stripVttOrSrt(content: string): string {
  return content
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "WEBVTT")
    .filter((line) => !/-->/.test(line))
    .filter((line) => !/^\d+$/.test(line.trim()))
    .map((line) => line.replace(/<v\s+([^>]+)>/gi, "$1: ").replace(/<\/v>/gi, ""))
    .map((line) => line.replace(/<[^>]+>/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseTranscriptFile(filename: string, content: string): string {
  const ext = filename.toLowerCase().split(".").pop() ?? "";
  if (ext === "vtt" || ext === "srt") return stripVttOrSrt(content);
  return content.trim();
}

export function titleFromFilename(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
}
