import { describe, it, expect } from "vitest";
import { parseCsvText, parseSpreadsheetBuffer } from "@/lib/spreadsheet";

describe("Zero-dependency spreadsheet parser", () => {
  it("parses RFC-4180 CSV with BOM, quoted fields, commas, and escaped quotes", () => {
    const csv =
      '\uFEFFname,price,description\r\n"Royal ""Gold"" Kurta",3499,"Pure silk, hand-embroidered"\r\nCotton Shirt,1499,Crisp formal shirt\r\n';
    const rows = parseCsvText(csv);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      name: 'Royal "Gold" Kurta',
      price: "3499",
      description: "Pure silk, hand-embroidered",
    });
    expect(rows[1]).toEqual({
      name: "Cotton Shirt",
      price: "1499",
      description: "Crisp formal shirt",
    });
  });

  it("parses CSV ArrayBuffer via parseSpreadsheetBuffer", async () => {
    const encoder = new TextEncoder();
    const buf = encoder.encode("sku,name\nLRGP-1,Silk Saree\n").buffer;
    const rows = await parseSpreadsheetBuffer(buf, "sample.csv");
    expect(rows).toEqual([{ sku: "LRGP-1", name: "Silk Saree" }]);
  });
});
