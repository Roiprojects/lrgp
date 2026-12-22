import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  fashionCmsService,
  isValidHexColor,
  sizeBelongsToCategory,
  categoryUsesBabyAgeGroups,
} from "@/services/fashionCmsService";

describe("Fashion Attributes & Filters Management — CRUD, relevance & safe delete", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline test environment"));
  });

  it("validates HEX colours and enforces category-relevant attribute rules", () => {
    expect(isValidHexColor("#1B3B22")).toBe(true);
    expect(isValidHexColor("#fff")).toBe(true);
    expect(isValidHexColor("not-a-color")).toBe(false);

    expect(categoryUsesBabyAgeGroups("baby")).toBe(true);
    expect(categoryUsesBabyAgeGroups("men")).toBe(false);
    expect(categoryUsesBabyAgeGroups("women")).toBe(false);
    expect(categoryUsesBabyAgeGroups("kids")).toBe(false);

    expect(sizeBelongsToCategory({ size_category: "clothing" }, "men")).toBe(true);
    expect(sizeBelongsToCategory({ size_category: "clothing" }, "women")).toBe(true);
    expect(sizeBelongsToCategory({ size_category: "kids" }, "men")).toBe(false);
    expect(sizeBelongsToCategory({ size_category: "kids" }, "kids")).toBe(true);
    expect(sizeBelongsToCategory({ size_category: "baby" }, "baby")).toBe(true);
    expect(sizeBelongsToCategory({ size_category: "baby" }, "women")).toBe(false);
    expect(sizeBelongsToCategory({ size_category: "all" }, "kids")).toBe(true);
  });

  it("manages Baby Age Groups CRUD, sort order, deactivation, duplicate prevention & persistence", async () => {
    const initial = await fashionCmsService.getAgeGroups();
    expect(initial.map((a) => a.name)).toEqual(
      expect.arrayContaining(["0–1 Month", "12–18 Months", "2–3 Years", "4–5 Years"])
    );

    const created = await fashionCmsService.saveAgeGroup({
      name: "5–6 Years",
      slug: "5-6Y",
      sort_order: 11,
      is_active: true,
    });
    expect(created.name).toBe("5–6 Years");

    // Duplicate blocked
    await expect(
      fashionCmsService.saveAgeGroup({ name: "5–6 Years", slug: "5-6y-alt" })
    ).rejects.toThrow(/already exists/i);

    // Edit & deactivate
    await fashionCmsService.saveAgeGroup({
      id: created.id,
      name: "5–6 Years Toddler",
      slug: "5-6Y",
      sort_order: 2,
      is_active: false,
    });

    const reloaded = await fashionCmsService.getAgeGroups();
    const updated = reloaded.find((a) => a.id === created.id);
    expect(updated?.name).toBe("5–6 Years Toddler");
    expect(updated?.sort_order).toBe(2);
    expect(updated?.is_active).toBe(false);

    // Delete unused age group cleanly
    await fashionCmsService.deleteAttributeSafely("age", { id: created.id, name: "5–6 Years Toddler", slug: "5-6Y" });
    const afterDelete = await fashionCmsService.getAgeGroups();
    expect(afterDelete.some((a) => a.id === created.id)).toBe(false);
  });

  it("manages Sizes, Colours (with HEX & code validation), and Fabrics CRUD + product relationship protection", async () => {
    // 1. Add custom Size
    const customSize = await fashionCmsService.saveSize({
      name: "4XL",
      code: "4XL",
      size_category: "clothing",
      sort_order: 9,
      is_active: true,
    });
    expect(customSize.code).toBe("4XL");

    // Duplicate size in same category blocked
    await expect(
      fashionCmsService.saveSize({ name: "4XL", size_category: "clothing" })
    ).rejects.toThrow(/already exists/i);

    // 2. Add custom Colour with HEX validation
    await expect(
      fashionCmsService.saveColor({ name: "Bad Color", color_code: "xyz" })
    ).rejects.toThrow(/HEX/i);

    const customColor = await fashionCmsService.saveColor({
      name: "Royal Olive",
      code: "OLV",
      color_code: "#1B3B22",
      sort_order: 15,
      is_active: true,
    });
    expect(customColor.color_code).toBe("#1B3B22");

    // Duplicate colour code blocked
    await expect(
      fashionCmsService.saveColor({ name: "Deep Olive", code: "OLV", color_code: "#223311" })
    ).rejects.toThrow(/already assigned/i);

    // 3. Add custom Fabric with description
    const customFabric = await fashionCmsService.saveFabric({
      name: "Kanchipuram Zari Silk",
      description: "Pure handloom mulberry silk with authentic zari borders.",
      sort_order: 17,
      is_active: true,
    });
    expect(customFabric.description).toContain("handloom");

    // 4. Assign attributes (with IDs) to a product and verify safe delete protection
    const cats = await fashionCmsService.getCategories();
    const men = cats.find((c) => c.slug === "men")!;

    const prod = await fashionCmsService.saveProduct({
      name: "Royal Olive Zari Kurta",
      slug: "royal-olive-zari-kurta",
      sku: "LRGP-ATTR-901",
      category_id: men.id,
      price: 3999,
      size: "4XL",
      size_ids: [customSize.id],
      color: "Royal Olive",
      color_ids: [customColor.id],
      color_options: [{ name: "Royal Olive", hex: "#1B3B22" }],
      fabric: "Kanchipuram Zari Silk",
      fabric_id: customFabric.id,
      is_active: true,
    });

    expect(prod.size_ids).toEqual([customSize.id]);
    expect(prod.color_ids).toEqual([customColor.id]);
    expect(prod.fabric_id).toBe(customFabric.id);

    // Dependency checks find the linked product
    const colorDeps = await fashionCmsService.getAttributeDependencies("color", customColor);
    expect(colorDeps.products.some((p) => p.id === prod.id)).toBe(true);

    // Direct deletion blocked while in use
    await expect(
      fashionCmsService.deleteAttributeSafely("color", customColor, false)
    ).rejects.toThrow(/Cannot delete/i);

    // Safe unlink & delete succeeds and cleans reference on product
    await fashionCmsService.deleteAttributeSafely("color", customColor, true);
    const updatedProducts = await fashionCmsService.getProducts();
    const updatedProd = updatedProducts.find((p) => p.id === prod.id);
    expect(updatedProd?.color_ids).toEqual([]);
    expect(updatedProd?.color).toBe("");
  });
});
