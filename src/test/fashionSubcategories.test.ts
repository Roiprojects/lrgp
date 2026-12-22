import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  fashionCmsService,
  ensureUniqueSubcategorySlug,
  subcategoryBelongsToCategory,
  productBelongsToCategory,
  productMatchesSubcategory,
} from "@/services/fashionCmsService";

describe("Fashion Subcategories Management — full lifecycle & relationship integrity", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline test environment"));
  });

  it("generates unique subcategory slugs scoped per parent category", () => {
    const existing = [
      { id: "sub-men-tshirts", parent_category_id: "cat-men", slug: "t-shirts" },
      { id: "sub-men-tshirts-2", parent_category_id: "cat-men", slug: "t-shirts-2" },
      { id: "sub-women-tshirts", parent_category_id: "cat-women", slug: "t-shirts" },
    ];

    const menCat = { id: "cat-men", slug: "men" };
    const kidsCat = { id: "cat-kids", slug: "kids" };

    expect(ensureUniqueSubcategorySlug("t-shirts", existing, menCat)).toBe("t-shirts-3");
    expect(ensureUniqueSubcategorySlug("t-shirts", existing, menCat, "sub-men-tshirts")).toBe("t-shirts");
    expect(ensureUniqueSubcategorySlug("t-shirts", existing, kidsCat)).toBe("t-shirts");
  });

  it("preserves existing seeded subcategories under MEN, WOMEN, KIDS, and BABY without cross-contamination", async () => {
    const [cats, subs] = await Promise.all([
      fashionCmsService.getCategories(),
      fashionCmsService.getSubcategories(),
    ]);

    const men = cats.find((c) => c.slug === "men")!;
    const women = cats.find((c) => c.slug === "women")!;
    const kids = cats.find((c) => c.slug === "kids")!;
    const baby = cats.find((c) => c.slug === "baby")!;

    const menSubNames = subs.filter((s) => subcategoryBelongsToCategory(s, men)).map((s) => s.name);
    const womenSubNames = subs.filter((s) => subcategoryBelongsToCategory(s, women)).map((s) => s.name);
    const kidsSubNames = subs.filter((s) => subcategoryBelongsToCategory(s, kids)).map((s) => s.name);
    const babySubNames = subs.filter((s) => subcategoryBelongsToCategory(s, baby)).map((s) => s.name);

    expect(menSubNames).toEqual(expect.arrayContaining(["T-Shirts", "Shirts", "Kurta", "Formal Pants"]));
    expect(womenSubNames).toEqual(expect.arrayContaining(["Tops", "Silk Sarees", "Long Dresses", "Kurtas"]));
    expect(kidsSubNames).toEqual(expect.arrayContaining(["Boys", "Girls", "Kids Clothing"]));
    expect(babySubNames).toEqual(expect.arrayContaining(["Baby Clothing", "Baby Gift Box", "Blankets"]));

    // Ensure MEN list doesn't contain WOMEN-only items
    expect(menSubNames).not.toContain("Silk Sarees");
    expect(womenSubNames).not.toContain("Formal Pants");
  });

  it("creates, persists, edits (including changing parent category), and validates all 11 subcategory fields", async () => {
    const cats = await fashionCmsService.getCategories();
    const men = cats.find((c) => c.slug === "men")!;
    const women = cats.find((c) => c.slug === "women")!;

    const created = await fashionCmsService.saveSubcategory({
      name: "Linen Shirts",
      slug: "linen-shirts",
      parent_category_id: men.id,
      image_url: "/lovable-uploads/fashion-subcategories/linen-shirts.jpg",
      description: "Breathable pure organic linen shirts for summer elegance.",
      group_title: "CLOTHING",
      sort_order: 2,
      is_active: true,
      show_on_homepage: true,
      is_featured: true,
      seo_title: "Men's Linen Shirts | Lakshmi R Gold Palace",
      seo_description: "Explore handcrafted linen shirts in the Men's Fashion collection.",
    });

    expect(created.id).toBeTruthy();
    expect(created.name).toBe("Linen Shirts");
    expect(created.slug).toBe("linen-shirts");

    // Verify persistence on reload
    const afterCreate = await fashionCmsService.getSubcategories();
    const persisted = afterCreate.find((s) => s.id === created.id);
    expect(persisted).toBeDefined();
    expect(persisted?.image_url).toBe("/lovable-uploads/fashion-subcategories/linen-shirts.jpg");
    expect(persisted?.show_on_homepage).toBe(true);
    expect(persisted?.is_featured).toBe(true);
    expect(persisted?.seo_title).toBe("Men's Linen Shirts | Lakshmi R Gold Palace");
    expect(persisted?.seo_description).toBe("Explore handcrafted linen shirts in the Men's Fashion collection.");

    // Duplicate under same parent must fail
    await expect(
      fashionCmsService.saveSubcategory({
        name: "Linen Shirts",
        slug: "linen-shirts-dup",
        parent_category_id: men.id,
      })
    ).rejects.toThrow(/already exists/i);

    await expect(
      fashionCmsService.saveSubcategory({
        name: "Summer Linen",
        slug: "linen-shirts",
        parent_category_id: men.id,
      })
    ).rejects.toThrow(/already exists/i);

    // Same subcategory name under a DIFFERENT parent (WOMEN) must succeed
    const womenLinen = await fashionCmsService.saveSubcategory({
      name: "Linen Shirts",
      slug: "linen-shirts",
      parent_category_id: women.id,
      is_active: true,
    });
    expect(womenLinen.parent_category_id).toBe(women.id);

    // Attempting to move MEN's "Linen Shirts" to WOMEN (which already has "Linen Shirts") must be blocked
    await expect(
      fashionCmsService.saveSubcategory({
        id: created.id,
        name: "Linen Shirts",
        slug: "linen-shirts",
        parent_category_id: women.id,
      })
    ).rejects.toThrow(/already exists/i);

    // Edit all fields (toggle inactive, update SEO & image, change group)
    await fashionCmsService.saveSubcategory({
      id: created.id,
      name: "Royal Linen Shirts",
      slug: "royal-linen-shirts",
      parent_category_id: men.id,
      image_url: "/lovable-uploads/fashion-subcategories/royal-linen.jpg",
      description: "Updated royal linen description.",
      group_title: "TRADITIONAL",
      sort_order: 5,
      is_active: false,
      show_on_homepage: false,
      is_featured: false,
      seo_title: "Royal Linen SEO",
      seo_description: "Royal Linen SEO Desc",
    });

    const afterEdit = await fashionCmsService.getSubcategories();
    const updated = afterEdit.find((s) => s.id === created.id);
    expect(updated?.name).toBe("Royal Linen Shirts");
    expect(updated?.is_active).toBe(false);
    expect(updated?.show_on_homepage).toBe(false);
    expect(updated?.is_featured).toBe(false);
    expect(updated?.seo_title).toBe("Royal Linen SEO");
  });

  it("protects subcategories with associated products from accidental deletion and supports safe reassignment", async () => {
    const cats = await fashionCmsService.getCategories();
    const men = cats.find((c) => c.slug === "men")!;
    const women = cats.find((c) => c.slug === "women")!;

    const customMenSub = await fashionCmsService.saveSubcategory({
      name: "Nehru Jackets",
      slug: "nehru-jackets",
      parent_category_id: men.id,
      is_active: true,
    });

    const targetMenSub = await fashionCmsService.saveSubcategory({
      name: "Festive Blazers",
      slug: "festive-blazers",
      parent_category_id: men.id,
      is_active: true,
    });

    // Same-name subcategory under WOMEN to verify parent isolation
    const womenSameNameSub = await fashionCmsService.saveSubcategory({
      name: "Nehru Jackets",
      slug: "nehru-jackets",
      parent_category_id: women.id,
      is_active: true,
    });

    // Save a product linked to MEN -> Nehru Jackets
    await fashionCmsService.saveProduct({
      name: "Olive Silk Nehru Jacket",
      slug: "olive-silk-nehru-jacket",
      sku: "LRGP-NJ-001",
      category_id: men.id,
      category: men.slug,
      subcategory_id: customMenSub.id,
      subcategory: customMenSub.name,
      gender: "men",
      price: 3499,
      main_image: "/lovable-uploads/test.jpg",
      is_active: true,
      availability: "in_stock",
    });

    // Dependency check for MEN -> Nehru Jackets finds the 1 linked product
    const menDeps = await fashionCmsService.getSubcategoryDependencies(customMenSub);
    expect(menDeps.products.length).toBe(1);
    expect(menDeps.products[0].name).toBe("Olive Silk Nehru Jacket");
    expect(productBelongsToCategory(menDeps.products[0] as any, men)).toBe(true);
    expect(productMatchesSubcategory(menDeps.products[0] as any, customMenSub)).toBe(true);

    // Dependency check for WOMEN -> Nehru Jackets must be 0 (isolated by parent category!)
    const womenDeps = await fashionCmsService.getSubcategoryDependencies(womenSameNameSub);
    expect(womenDeps.products.length).toBe(0);

    // Deleting MEN -> Nehru Jackets without reassignment target must throw
    await expect(
      fashionCmsService.reassignAndDeleteSubcategory(customMenSub, null)
    ).rejects.toThrow(/Cannot delete subcategory/i);

    // Reassign product to Festive Blazers and delete Nehru Jackets
    await fashionCmsService.reassignAndDeleteSubcategory(customMenSub, targetMenSub);

    const remainingSubs = await fashionCmsService.getSubcategories();
    expect(remainingSubs.some((s) => s.id === customMenSub.id)).toBe(false);

    const updatedProducts = await fashionCmsService.getProducts();
    const movedProduct: any = updatedProducts.find((p) => p.name === "Olive Silk Nehru Jacket");
    expect(movedProduct).toBeDefined();
    expect(movedProduct.subcategory_id).toBe(targetMenSub.id);
    expect(movedProduct.subcategory).toBe("Festive Blazers");
  });
});
