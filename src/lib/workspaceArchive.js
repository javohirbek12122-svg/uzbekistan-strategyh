export function readZipEntryBytes(entry, maxBytes) {
  if (!entry || typeof entry.internalStream !== "function") {
    return Promise.reject(new Error("ZIP fayl oqimini o‘qib bo‘lmadi."));
  }
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) {
    return Promise.reject(new Error("ZIP hajm limiti noto‘g‘ri."));
  }

  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    let settled = false;
    const chunks = [];
    let stream;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      stream?.pause?.();
      reject(error instanceof Error ? error : new Error("ZIP oqimini o‘qib bo‘lmadi."));
    };

    try {
      stream = entry.internalStream("uint8array");
      stream.on("data", (value) => {
        if (settled) return;
        const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
        totalBytes += chunk.byteLength;
        if (totalBytes > maxBytes) {
          fail(new Error("ZIP fayli belgilangan hajm limitidan oshdi."));
          return;
        }
        chunks.push(chunk);
      });
      stream.on("error", fail);
      stream.on("end", () => {
        if (settled) return;
        settled = true;
        const result = new Uint8Array(totalBytes);
        let offset = 0;
        for (const chunk of chunks) {
          result.set(chunk, offset);
          offset += chunk.byteLength;
        }
        resolve(result);
      });
      stream.resume();
    } catch (error) {
      fail(error);
    }
  });
}

export async function readZipEntryText(entry, maxBytes) {
  const bytes = await readZipEntryBytes(entry, maxBytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("ZIP fayli to‘g‘ri UTF-8 matn emas.");
  }
}
