import { ReactNode } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/contexts/AdminContext";
import {
  LayoutDashboard,
  Package,
  Tags,
  MessageSquare,
  Image as ImageIcon,
  FileText,
  MapPin,
  DollarSign,
  Database,
  Settings,
  LogOut,
  Menu,
  X,
  Code,
  Upload,
  Diamond,
  Sparkles,
  PenTool,
  Sliders,
  Grid
} from "lucide-react";
import { useState } from "react";

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const { adminUser, logout } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const menuItems = [
    { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/admin/categories", icon: Tags, label: "Gold Categories" },
    { path: "/admin/products", icon: Package, label: "Gold Products" },
    { path: "/admin/product-import", icon: Upload, label: "Import Products" },
    { path: "/admin/ai-product-images", icon: Sparkles, label: "AI Product Images" },
    { path: "/admin/saree-categories", icon: Sparkles, label: "Saree Categories" },
    { path: "/admin/saree-products", icon: Package, label: "Saree Products" },
    { path: "/admin/fashion-hub", icon: Sparkles, label: "Fashion & Family CMS" },
    { path: "/admin/fashion-categories", icon: Tags, label: "Fashion Categories" },
    { path: "/admin/fashion-subcategories", icon: Tags, label: "Fashion Subcategories" },
    { path: "/admin/fashion-products", icon: Package, label: "Fashion Products" },
    { path: "/admin/fashion-banners", icon: ImageIcon, label: "Fashion Banners" },
    { path: "/admin/fashion-filters", icon: Sliders, label: "Fashion Attributes & Filters" },
    { path: "/admin/fashion-collections", icon: Grid, label: "Fashion Collections" },
    { path: "/admin/silver-categories", icon: Diamond, label: "Silver Categories" },
    { path: "/admin/silver-products", icon: Package, label: "Silver Products" },
    { path: "/admin/scheme-management", icon: Sparkles, label: "Scheme Management" },
    { path: "/admin/enquiries", icon: MessageSquare, label: "Enquiries" },
    { path: "/admin/banners", icon: ImageIcon, label: "Banners" },
    { path: "/admin/pages", icon: FileText, label: "Page Content" },
    { path: "/admin/store-locations", icon: MapPin, label: "Store Locations" },
    { path: "/admin/content-management", icon: PenTool, label: "Content Management" },
    { path: "/admin/price-management", icon: DollarSign, label: "Price Management" },
    { path: "/admin/database-management", icon: Database, label: "Database Management" },
    { path: "/admin/site-settings", icon: Settings, label: "Site Settings" },
    { path: "/admin/api-documentation", icon: Code, label: "API Documentation" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col`}>
        <div className="flex items-center justify-between h-16 px-6 border-b flex-shrink-0">
          <h1 className="text-lg font-display font-semibold text-primary">
            LRGP Admin
          </h1>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-8 px-4">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive(item.path)
                      ? "bg-primary text-primary-foreground"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="h-4 w-4 mr-3" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex-shrink-0 p-4 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm min-w-0 flex-1 mr-2">
              <p className="font-medium truncate">{adminUser?.username}</p>
              <p className="text-gray-500 text-xs truncate">{adminUser?.email}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              title="Logout"
              className="flex-shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-6 lg:px-8">
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">
              Welcome, {adminUser?.username}
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;