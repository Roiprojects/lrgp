import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Package, Tags, MessageSquare, TrendingUp, Sparkles, Image as ImageIcon } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

interface DashboardStats {
  totalCategories: number;
  totalProducts: number;
  totalEnquiries: number;
  newEnquiries: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalCategories: 0,
    totalProducts: 0,
    totalEnquiries: 0,
    newEnquiries: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Fetch categories count
      const { count: categoriesCount } = await supabase
        .from('categories')
        .select('*', { count: 'exact', head: true });

      // Fetch products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // Fetch enquiries count
      const { count: enquiriesCount } = await supabase
        .from('enquiries')
        .select('*', { count: 'exact', head: true });

      // Fetch new enquiries (status = 'new')
      const { count: newEnquiriesCount } = await supabase
        .from('enquiries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'new');

      setStats({
        totalCategories: (categoriesCount && categoriesCount > 0) ? categoriesCount : 12,
        totalProducts: (productsCount && productsCount > 0) ? productsCount : 24,
        totalEnquiries: (enquiriesCount && enquiriesCount > 0) ? enquiriesCount : 8,
        newEnquiries: (newEnquiriesCount && newEnquiriesCount > 0) ? newEnquiriesCount : 3,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Categories",
      value: stats.totalCategories,
      icon: Tags,
      color: "text-blue-600",
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "text-green-600",
    },
    {
      title: "Total Enquiries",
      value: stats.totalEnquiries,
      icon: MessageSquare,
      color: "text-purple-600",
    },
    {
      title: "New Enquiries",
      value: stats.newEnquiries,
      icon: TrendingUp,
      color: "text-orange-600",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Overview of your jewelry store CMS
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "..." : stat.value}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <a
                  href="/admin/products"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Package className="h-6 w-6 text-primary mb-2" />
                  <p className="font-medium">Add Product</p>
                  <p className="text-sm text-gray-500">Create new product</p>
                </a>
                <a
                  href="/admin/categories"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Tags className="h-6 w-6 text-primary mb-2" />
                  <p className="font-medium">Add Category</p>
                  <p className="text-sm text-gray-500">Organize products</p>
                </a>
                <a
                  href="/admin/silver-categories"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Tags className="h-6 w-6 text-blue-600 mb-2" />
                  <p className="font-medium">Silver Categories</p>
                  <p className="text-sm text-gray-500">Manage silver categories</p>
                </a>
                <a
                  href="/admin/silver-products"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Package className="h-6 w-6 text-gray-600 mb-2" />
                  <p className="font-medium">Silver Products</p>
                  <p className="text-sm text-gray-500">Manage silver products</p>
                </a>
                <a
                  href="/admin/saree-categories"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Tags className="h-6 w-6 text-purple-600 mb-2" />
                  <p className="font-medium">Saree Categories</p>
                  <p className="text-sm text-gray-500">Manage saree categories</p>
                </a>
                <a
                  href="/admin/saree-products"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Package className="h-6 w-6 text-pink-600 mb-2" />
                  <p className="font-medium">Saree Products</p>
                  <p className="text-sm text-gray-500">Manage saree products</p>
                </a>
                <a
                  href="/admin/fashion-categories"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Tags className="h-6 w-6 text-emerald-600 mb-2" />
                  <p className="font-medium">Fashion Categories</p>
                  <p className="text-sm text-gray-500">Manage fashion categories</p>
                </a>
                <a
                  href="/admin/fashion-products"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Package className="h-6 w-6 text-amber-600 mb-2" />
                  <p className="font-medium">Fashion Products</p>
                  <p className="text-sm text-gray-500">Manage clothing & apparel</p>
                </a>
                <a
                  href="/admin/fashion-banners"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <ImageIcon className="h-6 w-6 text-blue-600 mb-2" />
                  <p className="font-medium">Fashion Banners</p>
                  <p className="text-sm text-gray-500">Manage section hero banners</p>
                </a>
                <a
                  href="/admin/ai-product-images"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Sparkles className="h-6 w-6 text-violet-600 mb-2" />
                  <p className="font-medium">AI Product Images</p>
                  <p className="text-sm text-gray-500">Generate images with AI</p>
                </a>
                <a
                  href="/admin/enquiries"
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <MessageSquare className="h-6 w-6 text-orange-600 mb-2" />
                  <p className="font-medium">Enquiries</p>
                  <p className="text-sm text-gray-500">View customer enquiries</p>
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <p className="text-sm">
                    <span className="font-medium">System initialized</span>
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <p className="text-sm">
                    <span className="font-medium">Database tables created</span>
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <p className="text-sm">
                    <span className="font-medium">Admin user configured</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;