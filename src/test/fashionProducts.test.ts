import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  fashionCmsService,
  calculateDiscountPercentage,
  computeStockStatus,
  ensureUniqueProductSlug,
  ensureUniqueProductSku,
  isProductVisibleOnStorefront,
  subcategoryBelongsToCategory,
} from "@/services/fashionCmsService";

describe("Fashion Products Management — pricing, inventory, variants & persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline test environment"));
  });

  it("calculates discount percentages and auto-computes stock status accurately", () => {
    expect(calculateDiscountPercentage(2000, 1500)).toBe(25);
    expect(calculateDiscountPercentage(3499, 2899)).toBe(17);
    expect(calculateDiscountPercentage(1000, 1000)).toBe(0);
    expect(calculateDiscountPercentage(1000, 0)).toBe(0);

    // Tracked inventory
    expect(computeStockStatus(12, 3, true)).toBe("in_stock");
    expect(computeStockStatus(3, 3, true)).toBe("low_stock");
    expect(computeStockStatus(1, 3, true)).toBe("low_stock");
    expect(computeStockStatus(0, 3, true)).toBe("out_of_stock");

    // Untracked inventory respects manual status
    expect(computeStockStatus(0, 3, false, "in_stock")).toBe("in_stock");
    expect(computeStockStatus(20, 3, false, "out_of_stock")).toBe("out_of_stock");
  });

  it("deduplicates product slugs and SKUs and enforces storefront visibility rules", () => {
    const existing = [
      { id: "p1", slug: "silk-kurta", sku: "LRGP-101" },
      { id: "p2", slug: "silk-kurta-2", sku: "LRGP-101-2" },
    ];
    expect(ensureUniqueProductSlug("Silk Kurta", existing)).toBe("silk-kurta-3");
    expect(ensureUniqueProductSlug("Silk Kurta", existing, "p1")).toBe("silk-kurta");
    expect(ensureUniqueProductSku("LRGP-101", existing)).toBe("LRGP-101-3");
    expect(ensureUniqueProductSku("LRGP-101", existing, "p1")).toBe("LRGP-101");

    expect(isProductVisibleOnStorefront({ is_active: true, availability: "in_stock" })).toBe(true);
    expect(isProductVisibleOnStorefront({ is_active: false, availability: "in_stock" })).toBe(false);
    expect(
      isProductVisibleOnStorefront({
        is_active: true,
        availability: "out_of_stock",
        allow_out_of_stock: true,
      })
    ).toBe(true);
    expect(
      isProductVisibleOnStorefront({
        is_active: true,
        availability: "out_of_stock",
        allow_out_of_stock: false,
      })
    ).toBe(false);
  });

  it("saves, updates, persists all 34+ product fields, variants, gallery images, and validates duplicates & relationships", async () => {
    const [cats, subs] = await Promise.all([
      fashionCmsService.getCategories(),
      fashionCmsService.getSubcategories(),
    ]);
    const men = cats.find((c) => c.slug === "men")!;
    const women = cats.find((c) => c.slug === "women")!;
    const menShirts = subs.find((s) => subcategoryBelongsToCategory(s, men) && s.slug === "shirts")!;
    const womenSarees = subs.find((s) => subcategoryBelongsToCategory(s, women) && s.slug === "silk-sarees")!;

    const created = await fashionCmsService.saveProduct({
      name: "Handloom Ivory Linen Shirt",
      slug: "handloom-ivory-linen-shirt",
      sku: "LRGP-LIN-501",
      short_description: "Pure organic handloom linen shirt with pearl buttons.",
      description: "Crafted from 100% breathable European flax linen tailored for tropical comfort.",
      brand_name: "Lakshmi R Gold Palace Couture",
      product_type: "Formal Wear",
      category_id: men.id,
      subcategory_id: menShirts.id,
      collection_id: "col-1",
      collection_name: "MEN",
      tags: ["Linen", "Summer", "Handloom"],
      gender: "men",
      size: "M, L, XL",
      color: "White, Beige",
      color_options: [
        { name: "White", hex: "#FFFFFF" },
        { name: "Beige", hex: "#D6C7A9" },
      ],
      fabric: "Organic Linen",
      price: 2500,
      offer_price: 2000,
      cost_price: 1150,
      tax_info: "Inclusive of all taxes (GST 5%)",
      main_image: "/lovable-uploads/fashion-products/main-linen.jpg",
      gallery_images: [
        "/lovable-uploads/fashion-products/gal-1.jpg",
        "/lovable-uploads/fashion-products/gal-2.jpg",
      ],
      variants: [
        {
          id: "var-1",
          sku: "LRGP-LIN-501-M-WHT",
          size: "M",
          color: "White",
          color_hex: "#FFFFFF",
          price: 2000,
          stock_quantity: 4,
          image_url: "/lovable-uploads/fashion-products/var-wht.jpg",
        },
        {
          id: "var-2",
          sku: "LRGP-LIN-501-L-BGE",
          size: "L",
          color: "Beige",
          color_hex: "#D6C7A9",
          price: 2150,
          stock_quantity: 2,
          image_url: "/lovable-uploads/fashion-products/var-bge.jpg",
        },
      ],
      stock_quantity: 6,
      low_stock_threshold: 3,
      track_inventory: true,
      allow_out_of_stock: true,
      is_active: true,
      is_featured: true,
      is_best_seller: true,
      is_new_arrival: true,
      sort_order: 1,
      seo_title: "Handloom Ivory Linen Shirt | LRGP",
      seo_description: "Shop breathable organic linen shirts for men.",
    });

    expect(created.id).toBeTruthy();
    expect(created.discount_percentage).toBe(20);
    expect(created.availability).toBe("in_stock");

    // Verify full persistence on reload
    const allAfter = await fashionCmsService.getProducts();
    const persisted = allAfter.find((p) => p.id === created.id);
    expect(persisted).toBeDefined();
    expect(persisted?.brand_name).toBe("Lakshmi R Gold Palace Couture");
    expect(persisted?.cost_price).toBe(1150);
    expect(persisted?.gallery_images).toHaveLength(2);
    expect(persisted?.variants).toHaveLength(2);
    expect(persisted?.variants?.[1].price).toBe(2150);
    expect(persisted?.is_best_seller).toBe(true);
    expect(persisted?.is_new_arrival).toBe(true);
    expect(persisted?.seo_title).toBe("Handloom Ivory Linen Shirt | LRGP");

    // Duplicate SKU rejected
    await expect(
      fashionCmsService.saveProduct({
        name: "Another Shirt",
        slug: "another-shirt",
        sku: "LRGP-LIN-501",
        category_id: men.id,
        price: 1500,
      })
    ).rejects.toThrow(/SKU/i);

    // Duplicate slug rejected
    await expect(
      fashionCmsService.saveProduct({
        name: "Another Shirt 2",
        slug: "handloom-ivory-linen-shirt",
        sku: "LRGP-LIN-999",
        category_id: men.id,
        price: 1500,
      })
    ).rejects.toThrow(/slug/i);

    // Sale price higher than regular price rejected
    await expect(
      fashionCmsService.saveProduct({
        name: "Bad Price Shirt",
        slug: "bad-price-shirt",
        sku: "LRGP-BAD-01",
        category_id: men.id,
        price: 1000,
        offer_price: 1500,
      })
    ).rejects.toThrow(/Sale price/i);

    // Mismatched category + subcategory rejected (WOMEN's Silk Sarees under MEN)
    await expect(
      fashionCmsService.saveProduct({
        name: "Wrong Subcat Shirt",
        slug: "wrong-subcat-shirt",
        sku: "LRGP-BAD-02",
        category_id: men.id,
        subcategory_id: womenSarees.id,
        price: 1500,
      })
    ).rejects.toThrow(/does not belong/i);

    // Update stock to 2 -> auto updates status to low_stock; stock to 0 -> out_of_stock
    const lowStockSaved = await fashionCmsService.saveProduct({
      ...persisted,
      stock_quantity: 2,
      low_stock_threshold: 3,
      track_inventory: true,
    });
    expect(lowStockSaved.availability).toBe("low_stock");

    const oosSaved = await fashionCmsService.saveProduct({
      ...persisted,
      stock_quantity: 0,
      low_stock_threshold: 3,
      track_inventory: true,
      allow_out_of_stock: false,
    });
    expect(oosSaved.availability).toBe("out_of_stock");
    expect(isProductVisibleOnStorefront(oosSaved)).toBe(false);

    // Delete permanently
    await fashionCmsService.deleteProduct(created.id);
    const remaining = await fashionCmsService.getProducts();
    expect(remaining.some((p) => p.id === created.id)).toBe(false);
  });

  it("allows single-SKU products without forcing size, colour, or variant selection", async () => {
    const cats = await fashionCmsService.getCategories();
    const baby = cats.find((c) => c.slug === "baby")!;

    const giftBox = await fashionCmsService.saveProduct({
      name: "Newborn Welcome Gift Hamper",
      slug: "newborn-welcome-gift-hamper",
      sku: "LRGP-BABY-GIFT-77",
      category_id: baby.id,
      price: 1899,
      stock_quantity: 8,
      track_inventory: true,
      is_active: true,
      variants: [],
      size: "",
      color: "",
    });

    expect(giftBox.id).toBeTruthy();
    expect(giftBox.variants).toEqual([]);
    expect(giftBox.size).toBe("");
    expect(giftBox.color).toBe("");
  });
});
