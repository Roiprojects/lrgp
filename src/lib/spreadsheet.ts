/**
 * Zero-dependency, browser-native spreadsheet (CSV & XLSX) import/export utility.
 * Replaces vulnerable third-party SheetJS (`xlsx`) package with a clean, secure parser & exporter.
 */

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports an array of row objects as a UTF-8 BOM CSV file that opens cleanly in Excel,
 * Google Sheets, and LibreOffice Calc.
 */
export function exportRowsToCsv(rows: Record<string, unknown>[], filename: string): void {
  if (!rows || rows.length === 0) return;

  const headers = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row).forEach((k) => set.add(k));
      return set;
    }, new Set<string>())
  );

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(",")),
  ];

  // Prefix UTF-8 BOM so Microsoft Excel detects UTF-8 characters (e.g., ₹) accurately
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const safeName = filename.endsWith(".csv")
    ? filename
    : filename.replace(/\.(xlsx|xls)$/i, "") + ".csv";

  const link = document.createElement("a");
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parses an RFC-4180 CSV text string into an array of row objects keyed by header name.
 */
export function parseCsvText(rawText: string): Record<string, string>[] {
  const text = rawText.replace(/^\uFEFF/, "");
  const matrix: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(field);
        matrix.push(row);
        row = [];
        field = "";
        i += 1;
      } else if (ch === "\n" || ch === "\r") {
        row.push(field);
        matrix.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    matrix.push(row);
  }

  const nonEmptyRows = matrix.filter((r) => r.some((cell) => cell.trim() !== ""));
  if (nonEmptyRows.length < 2) return [];

  const headers = nonEmptyRows[0].map((h) => h.trim());
  const results: Record<string, string>[] = [];

  for (let i = 1; i < nonEmptyRows.length; i++) {
    const cells = nonEmptyRows[i];
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = (cells[idx] ?? "").trim();
    });
    results.push(obj);
  }

  return results;
}

function columnLettersToIndex(ref: string): number {
  const letters = ref.replace(/[0-9]/g, "").toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, col - 1);
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("XLSX decompression is not supported in this browser. Please upload a CSV file.");
  }
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  writer.write(compressed as unknown as BufferSource);
  writer.close();
  const response = new Response(ds.readable);
  const ab = await response.arrayBuffer();
  return new Uint8Array(ab);
}

/**
 * Extracts named XML entries from a standard ZIP (.xlsx) ArrayBuffer using native browser APIs.
 */
async function readZipEntries(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder("utf-8");

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid .xlsx archive format.");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirOffset = view.getUint32(eocdOffset + 16, true);

  const files = new Map<string, string>();
  let offset = centralDirOffset;

  for (let entryIdx = 0; entryIdx < totalEntries; entryIdx++) {
    if (offset + 46 > bytes.length || view.getUint32(offset, true) !== 0x02014b50) break;

    const compressionMethod = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);

    const entryName = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;

    if (
      entryName === "xl/sharedStrings.xml" ||
      entryName === "xl/worksheets/sheet1.xml"
    ) {
      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compressedSize);

      let contentBytes: Uint8Array;
      if (compressionMethod === 0) {
        contentBytes = slice;
      } else if (compressionMethod === 8) {
        contentBytes = await inflateRawBytes(slice);
      } else {
        continue;
      }
      files.set(entryName, decoder.decode(contentBytes));
    }
  }

  return files;
}

async function parseXlsxBuffer(buffer: ArrayBuffer): Promise<Record<string, string>[]> {
  const entries = await readZipEntries(buffer);
  const sheetXml = entries.get("xl/worksheets/sheet1.xml");
  if (!sheetXml) {
    throw new Error("Could not locate worksheet data in the uploaded .xlsx file.");
  }

  const parser = new DOMParser();
  const sharedStrings: string[] = [];
  const sharedXml = entries.get("xl/sharedStrings.xml");
  if (sharedXml) {
    const ssDoc = parser.parseFromString(sharedXml, "application/xml");
    const siNodes = Array.from(ssDoc.getElementsByTagName("si"));
    for (const si of siNodes) {
      const tNodes = Array.from(si.getElementsByTagName("t"));
      sharedStrings.push(tNodes.map((n) => n.textContent || "").join(""));
    }
  }

  const sheetDoc = parser.parseFromString(sheetXml, "application/xml");
  const rowNodes = Array.from(sheetDoc.getElementsByTagName("row"));
  const matrix: string[][] = [];

  for (const rowNode of rowNodes) {
    const cells: string[] = [];
    const cNodes = Array.from(rowNode.getElementsByTagName("c"));
    for (const c of cNodes) {
      const ref = c.getAttribute("r") || "";
      const colIdx = ref ? columnLettersToIndex(ref) : cells.length;
      const cellType = c.getAttribute("t") || "";
      let val = "";

      if (cellType === "s") {
        const vNode = c.getElementsByTagName("v")[0];
        const idx = Number(vNode?.textContent ?? -1);
        val = idx >= 0 && idx < sharedStrings.length ? sharedStrings[idx] : "";
      } else if (cellType === "inlineStr") {
        const tNodes = Array.from(c.getElementsByTagName("t"));
        val = tNodes.map((n) => n.textContent || "").join("");
      } else {
        const vNode = c.getElementsByTagName("v")[0];
        val = vNode?.textContent || "";
      }

      cells[colIdx] = val;
    }
    if (cells.some((cell) => (cell || "").trim() !== "")) {
      matrix.push(cells);
    }
  }

  if (matrix.length < 2) return [];
  const headers = matrix[0].map((h) => (h || "").trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const rowArr = matrix[i];
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = (rowArr[idx] ?? "").trim();
    });
    rows.push(obj);
  }

  return rows;
}

/**
 * Safely parses an uploaded CSV or XLSX ArrayBuffer into JSON row objects.
 */
export async function parseSpreadsheetBuffer(
  buffer: ArrayBuffer,
  filename?: string
): Promise<Record<string, string>[]> {
  const bytes = new Uint8Array(buffer);
  const isZipSignature =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (isZipSignature || (filename && filename.toLowerCase().endsWith(".xlsx"))) {
    return parseXlsxBuffer(buffer);
  }

  const text = new TextDecoder("utf-8").decode(bytes);
  return parseCsvText(text);
}
