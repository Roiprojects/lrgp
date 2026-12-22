import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sparkles, 
  Package, 
  Tags, 
  Image as ImageIcon, 
  Sliders, 
  FolderPlus, 
  Layers, 
  Plus, 
  RefreshCw,
  TrendingUp,
  Grid
} from "lucide-react";
import { Link } from "react-router-dom";
import { fashionCmsService, onFashionCmsUpdated } from "@/services/fashionCmsService";

import FashionCategoryManagement from "./FashionCategoryManagement";
import FashionSubcategoryManagement from "./FashionSubcategoryManagement";
import FashionProductManagement from "./FashionProductManagement";
import FashionBannerManagement from "./FashionBannerManagement";
import FashionFilterManagement from "./FashionFilterManagement";
import FashionCollectionManagement from "./FashionCollectionManagement";

const FashionAdminHub = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    categories: 0,
    subcategories: 0,
    products: 0,
    banners: 0,
    ageGroups: 0,
    sizes: 0,
    colors: 0,
    fabrics: 0,
    collections: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [cats, subs, prods, bans, ages, szs, cols, fabs, curations] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
        fashionCmsService.getProducts(),
        fashionCmsService.getBanners(),
        fashionCmsService.getAgeGroups(),
        fashionCmsService.getSizes(),
        fashionCmsService.getColors(),
        fashionCmsService.getFabrics(),
        fashionCmsService.getCollections()
      ]);

      setStats({
        categories: cats.length,
        subcategories: subs.length,
        products: prods.length,
        banners: bans.length,
        ageGroups: ages.length,
        sizes: szs.length,
        colors: cols.length,
        fabrics: fabs.length,
        collections: curations.length
      });
    } catch (e) {
      console.error("Failed to load CMS stats", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    return onFashionCmsUpdated(fetchStats);
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border shadow-sm">
          <div>
            <div className="flex items-center space-x-2 text-primary mb-1">
              <Sparkles className="h-5 w-5 text-accent" />
              <span className="text-xs font-bold uppercase tracking-widest font-display">
                Lakshmi R Gold Palace CMS
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-gray-900">
              Fashion & Family Management
            </h1>
            <p className="text-sm text-gray-500 font-body">
              100% Dynamic CMS — Manage categories, subcategories, products, banners, filters & collections.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm" onClick={fetchStats} disabled={loading} className="gap-2">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2" asChild>
              <Link to="/fashion" target="_blank">
                Live Preview →
              </Link>
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full flex flex-wrap h-auto p-1.5 bg-white border rounded-xl gap-1 justify-start">
            <TabsTrigger value="overview" className="gap-2 text-xs md:text-sm py-2">
              <TrendingUp className="h-4 w-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-2 text-xs md:text-sm py-2">
              <Tags className="h-4 w-4" /> Main Categories ({stats.categories})
            </TabsTrigger>
            <TabsTrigger value="subcategories" className="gap-2 text-xs md:text-sm py-2">
              <FolderPlus className="h-4 w-4" /> Subcategories ({stats.subcategories})
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-2 text-xs md:text-sm py-2">
              <Package className="h-4 w-4" /> Products ({stats.products})
            </TabsTrigger>
            <TabsTrigger value="banners" className="gap-2 text-xs md:text-sm py-2">
              <ImageIcon className="h-4 w-4" /> Banners ({stats.banners})
            </TabsTrigger>
            <TabsTrigger value="filters" className="gap-2 text-xs md:text-sm py-2">
              <Sliders className="h-4 w-4" /> Attributes & Filters
            </TabsTrigger>
            <TabsTrigger value="collections" className="gap-2 text-xs md:text-sm py-2">
              <Grid className="h-4 w-4" /> Collections ({stats.collections})
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-6 pt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Categories</CardTitle>
                  <Tags className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{stats.categories}</div>
                  <p className="text-xs text-gray-500">Men, Women, Kids, Baby...</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Subcategories</CardTitle>
                  <FolderPlus className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{stats.subcategories}</div>
                  <p className="text-xs text-gray-500">T-Shirts, Sarees, Kurta...</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Products</CardTitle>
                  <Package className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{stats.products}</div>
                  <p className="text-xs text-gray-500">Active catalog items</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Banners</CardTitle>
                  <ImageIcon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{stats.banners}</div>
                  <p className="text-xs text-gray-500">Hero & Department Banners</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-l-4 border-l-primary">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Tags className="h-4 w-4 text-primary" /> Categories & Subcategories
                  </CardTitle>
                  <CardDescription>Add or reorder departments and nested clothing types.</CardDescription>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setActiveTab("categories")}>
                    Manage Categories
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setActiveTab("subcategories")}>
                    Manage Subcategories
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-accent">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Package className="h-4 w-4 text-accent" /> Catalog & Products
                  </CardTitle>
                  <CardDescription>Create clothing items with sizes, colors & age tags.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button size="sm" onClick={() => setActiveTab("products")} className="bg-primary text-white">
                    <Plus className="h-4 w-4 mr-1" /> Add / Manage Products
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-amber-500">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-amber-600" /> Filter Attributes
                  </CardTitle>
                  <CardDescription>Manage Baby Age Groups, Sizes, Colors & Fabrics.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" size="sm" onClick={() => setActiveTab("filters")}>
                    Manage Filter Options
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Sub Tab Modules */}
          <TabsContent value="categories">
            <FashionCategoryManagement embedded={true} />
          </TabsContent>

          <TabsContent value="subcategories">
            <FashionSubcategoryManagement embedded={true} />
          </TabsContent>

          <TabsContent value="products">
            <FashionProductManagement embedded={true} />
          </TabsContent>

          <TabsContent value="banners">
            <FashionBannerManagement embedded={true} />
          </TabsContent>

          <TabsContent value="filters">
            <FashionFilterManagement embedded={true} />
          </TabsContent>

          <TabsContent value="collections">
            <FashionCollectionManagement embedded={true} />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default FashionAdminHub;
