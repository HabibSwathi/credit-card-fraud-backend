export function bufferFromBase64(dataUrl) {
  const m = dataUrl.match(/^data:.+;base64,(.*)$/);
  if (!m) throw new Error("Invalid image data");
  return Buffer.from(m[1], "base64");
}
