export const maxMediaUploadBytes = 25 * 1024 * 1024

// Busboy emits its limit event when the threshold is reached.
export const mediaBodyParser = { limits: { fileSize: maxMediaUploadBytes + 1 } }
