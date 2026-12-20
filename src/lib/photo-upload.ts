// Payload submits one request per photo, including from the bulk upload drawer.
const MiB = 1024 * 1024;
export const photoLimitMiB = 25;
export const photoRequestBytes = (photoLimitMiB + 1) * MiB; // Allow for fields and multipart framing.
export const photoSizeError = `Das Bild ist zu groß. Bitte verkleinern Sie es auf höchstens ${photoLimitMiB} MB und laden Sie es erneut hoch.`;

export const photoUpload = {
  // Busboy emits "limit" as soon as it reaches the threshold. Allow exactly 25 MiB.
  limits: { fileSize: photoLimitMiB * MiB + 1 },
  requestSizeLimit: photoRequestBytes,
  abortOnLimit: true,
  responseOnLimit: photoSizeError,
};
