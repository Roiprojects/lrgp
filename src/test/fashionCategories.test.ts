import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  fashionCmsService,
  generateCategorySlug,
  ensureUniqueCategorySlug,
  subcategoryBelongsToCategory,
  productBelongsToCategory,
  productMatchesSubcategory,
} from "@/services/fashionCmsService";

describe("Fashion Categories Management — helpers & service workflows", () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Simulate offline/unreachable Express API in jsdom so tests exercise the resilient fallback cleanly without network calls
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline test environment"));
  });

  it("generates clean URL-safe slugs and deduplicates unique slugs", () => {
    expect(generateCategorySlug("Bridal Ethnic Wear!")).toBe("bridal-ethnic-wear");
    expect(generateCategorySlug("  MEN'S   Kurta & Shirts  ")).toBe("mens-kurta-shirts");

    const existing = [
      { id: "cat-men", slug: "men" },
      { id: "cat-men-2", slug: "men-2" },
    ];
    expect(ensureUniqueCategorySlug("men", existing)).toBe("men-3");
    expect(ensureUniqueCategorySlug("men", existing, "cat-men")).toBe("men");
  });

  it("correctly matches subcategories and products to parent categories", () => {
    const menCat = { id: "cat-men", slug: "men" };
    expect(subcategoryBelongsToCategory({ parent_category_id: "cat-men" }, menCat)).toBe(true);
    expect(subcategoryBelongsToCategory({ parent_category_id: "men" }, menCat)).toBe(true);
    expect(subcategoryBelongsToCategory({ parent_category_id: "cat-women" }, menCat)).toBe(false);

    expect(
      productBelongsToCategory({ category_id: "cat-men", category: "men" }, menCat)
    ).toBe(true);
    expect(
      productBelongsToCategory({ category_id: "cat-women", category: "women" }, menCat)
    ).toBe(false);

    const silkSub = { id: "sub-women-silk-sarees", name: "Silk Sarees", slug: "silk-sarees" };
    expect(productMatchesSubcategory({ subcategory_id: "sub-women-silk-sarees" }, silkSub)).toBe(true);
    expect(productMatchesSubcategory({ subcategory: "Silk Sarees" }, silkSub)).toBe(true);
    expect(productMatchesSubcategory({ subcategory: "silk-sarees" }, silkSub)).toBe(true);
    expect(productMatchesSubcategory({ subcategory: "Kurtas" }, silkSub)).toBe(false);
  });

  it("preserves existing seeded fashion categories (MEN, WOMEN, KIDS, BABY, SAREES, ACCESSORIES)", async () => {
    const cats = await fashionCmsService.getCategories();
    const slugs = cats.map((c) => c.slug);
    expect(slugs).toEqual(expect.arrayContaining(["men", "women", "kids", "baby", "sarees", "accessories"]));
  });

  it("creates, validates duplicates, updates, and persists a fashion category with all fields", async () => {
    const created = await fashionCmsService.saveCategory({
      name: "Festive Bridal",
      slug: "festive-bridal",
      image_url: "/lovable-uploads/fashion-categories/festive.jpg",
      description: "Exclusive royal bridal fashion line",
      parent_id: null,
      sort_order: 7,
      is_active: true,
      show_on_homepage: true,
      is_featured: true,
      seo_title: "Festive Bridal Fashion | LRGP",
      seo_description: "Discover royal bridal ethnicwear at Lakshmi R Gold Palace.",
    });

    expect(created.name).toBe("Festive Bridal");
    expect(created.slug).toBe("festive-bridal");

    // Duplicate name rejected
    await expect(
      fashionCmsService.saveCategory({
        name: "Festive Bridal",
        slug: "festive-bridal-alt",
      })
    ).rejects.toThrow(/already exists/i);

    // Duplicate slug rejected
    await expect(
      fashionCmsService.saveCategory({
        name: "Another Bridal",
        slug: "festive-bridal",
      })
    ).rejects.toThrow(/slug/i);

    // Edit category (set inactive & hidden on homepage)
    await fashionCmsService.saveCategory({
      id: created.id,
      name: "Festive Bridal Updated",
      slug: "festive-bridal",
      image_url: "/lovable-uploads/fashion-categories/festive-v2.jpg",
      description: "Updated bridal description",
      sort_order: 2,
      is_active: false,
      show_on_homepage: false,
      is_featured: false,
      seo_title: "Updated SEO Title",
      seo_description: "Updated SEO Desc",
    });

    const reloaded = await fashionCmsService.getCategories();
    const found = reloaded.find((c) => c.id === created.id);
    expect(found).toBeDefined();
    expect(found?.name).toBe("Festive Bridal Updated");
    expect(found?.is_active).toBe(false);
    expect(found?.show_on_homepage).toBe(false);
    expect(found?.seo_title).toBe("Updated SEO Title");
  });

  it("links subcategories to parent categories and blocks duplicate subcategories under same parent", async () => {
    const cat = await fashionCmsService.saveCategory({
      name: "Ethnic Footwear",
      slug: "ethnic-footwear",
      is_active: true,
      show_on_homepage: true,
    });

    const sub = await fashionCmsService.saveSubcategory({
      parent_category_id: cat.id,
      name: "Mojris",
      slug: "mojris",
      group_title: "FOOTWEAR",
      is_active: true,
      sort_order: 1,
    });
    expect(sub.name).toBe("Mojris");

    // Duplicate under same parent fails
    await expect(
      fashionCmsService.saveSubcategory({
        parent_category_id: cat.id,
        name: "Mojris",
        slug: "mojris",
      })
    ).rejects.toThrow(/already exists/i);

    // Protect deletion when subcategories exist unless reassigned
    await expect(
      fashionCmsService.reassignAndDeleteCategory({ id: cat.id, slug: cat.slug }, null)
    ).rejects.toThrow(/Cannot delete category/i);

    // Safe reassignment + deletion succeeds
    const allCats = await fashionCmsService.getCategories();
    const menCat = allCats.find((c) => c.slug === "men")!;
    await fashionCmsService.reassignAndDeleteCategory(
      { id: cat.id, slug: cat.slug },
      { id: menCat.id, slug: menCat.slug }
    );

    const remainingCats = await fashionCmsService.getCategories();
    expect(remainingCats.some((c) => c.id === cat.id)).toBe(false);

    const updatedSubs = await fashionCmsService.getSubcategories();
    const movedSub = updatedSubs.find((s) => s.id === sub.id);
    expect(movedSub?.parent_category_id).toBe(menCat.id);
  });
});
