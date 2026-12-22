import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import About from "./pages/About";
import OurFounder from "./pages/OurFounder";
import StoreLocator from "./pages/StoreLocator";
import CustomJewellery from "./pages/CustomJewellery";
import Contact from "./pages/Contact";
import Shopping from "./pages/Shopping";
import SiteMap from "./pages/SiteMap";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import ShippingPolicy from "./pages/ShippingPolicy";
import ReturnPolicy from "./pages/ReturnPolicy";
import SizeGuide from "./pages/SizeGuide";
import ProductDetail from "./pages/ProductDetail";
import ThankYou from "./pages/ThankYou";
import NotFound from "./pages/NotFound";

// Admin imports
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CategoryManagement from "./pages/admin/CategoryManagement";
import ProductManagement from "./pages/admin/ProductManagement";
import EnquiryManagement from "./pages/admin/EnquiryManagement";
import BannerManagement from "./pages/admin/BannerManagement";
import PageManagement from "./pages/admin/PageManagement";
import StoreLocationManagement from "./pages/admin/StoreLocationManagement";
import PriceManagement from "./pages/admin/PriceManagement";
import DatabaseManagement from "./pages/admin/DatabaseManagement";
import SiteSettings from "./pages/admin/SiteSettings";
import ApiDocumentation from "./pages/admin/ApiDocumentation";
import Sarees from "./pages/Sarees";
import SareeDetail from "./pages/SareeDetail";
import Silver from "./pages/Silver";
import SilverDetail from "./pages/SilverDetail";
import SareeCategoryManagement from "./pages/admin/SareeCategoryManagement";
import SareeProductManagement from "./pages/admin/SareeProductManagement";
import SilverCategoryManagement from "./pages/admin/SilverCategoryManagement";
import SilverProductManagement from "./pages/admin/SilverProductManagement";
import FashionFamily from "./pages/FashionFamily";
import FashionLanding from "./pages/FashionLanding";
import FashionCategoryPage from "./pages/FashionCategoryPage";
import FashionProductDetail from "./pages/FashionProductDetail";
import FashionCategoryManagement from "./pages/admin/FashionCategoryManagement";
import FashionProductManagement from "./pages/admin/FashionProductManagement";
import FashionAdminHub from "./pages/admin/FashionAdminHub";
import FashionSubcategoryManagement from "./pages/admin/FashionSubcategoryManagement";
import FashionFilterManagement from "./pages/admin/FashionFilterManagement";
import FashionCollectionManagement from "./pages/admin/FashionCollectionManagement";
import FashionBannerManagement from "./pages/admin/FashionBannerManagement";
import ProductImport from "./pages/admin/ProductImport";
import PageOverview from "./pages/PageOverview";
import SchemeManagement from "./pages/admin/SchemeManagement";
import ContentManagement from "./pages/admin/ContentManagement";
import SchemeDetail from "./pages/SchemeDetail";
import AIProductImages from "./pages/admin/AIProductImages";
import PromotionalAdModal from "./components/PromotionalAdModal";
import { AdminProvider } from "./contexts/AdminContext";
import ProtectedRoute from "@/components/admin/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AdminProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <PromotionalAdModal />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/our-founder" element={<OurFounder />} />
            <Route path="/store-locator" element={<StoreLocator />} />
            <Route path="/custom-jewellery" element={<CustomJewellery />} />
            <Route path="/custom-jewellery/:id" element={<SchemeDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/shopping" element={<Shopping />} />
            
            {/* Fashion & Family Ecosystem */}
            <Route path="/fashion" element={<FashionLanding />} />
            <Route path="/fashion/product/:id" element={<FashionProductDetail />} />
            <Route path="/fashion/men" element={<FashionCategoryPage categorySlugOverride="men" />} />
            <Route path="/fashion/women" element={<FashionCategoryPage categorySlugOverride="women" />} />
            <Route path="/fashion/kids" element={<FashionCategoryPage categorySlugOverride="kids" />} />
            <Route path="/fashion/baby" element={<FashionCategoryPage categorySlugOverride="baby" />} />
            <Route path="/fashion/sarees" element={<FashionCategoryPage categorySlugOverride="sarees" />} />
            <Route path="/fashion/accessories" element={<FashionCategoryPage categorySlugOverride="accessories" />} />
            <Route path="/fashion/:sectionSlug/:subcategorySlug" element={<FashionCategoryPage />} />
            <Route path="/fashion/:sectionSlug" element={<FashionCategoryPage />} />
            <Route path="/fashion-family" element={<FashionLanding />} />
            <Route path="/fashion-family/:categorySlug/:subcategorySlug" element={<FashionCategoryPage />} />
            <Route path="/fashion-family/:categorySlug" element={<FashionCategoryPage />} />

            <Route path="/sarees" element={<Sarees />} />
            <Route path="/sarees/:slug" element={<SareeDetail />} />
            <Route path="/silver/:slug" element={<SilverDetail />} />
            <Route path="/silver" element={<Silver />} />
            <Route path="/product-detail" element={<ProductDetail />} />
            <Route path="/product-detail/:id" element={<ProductDetail />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/thank-you" element={<ThankYou />} />
            <Route path="/sitemap" element={<SiteMap />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/shipping-policy" element={<ShippingPolicy />} />
            <Route path="/return-policy" element={<ReturnPolicy />} />
            <Route path="/size-guide" element={<SizeGuide />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute><CategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/products" element={<ProtectedRoute><ProductManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-hub" element={<ProtectedRoute><FashionAdminHub /></ProtectedRoute>} />
            <Route path="/admin/fashion" element={<ProtectedRoute><FashionAdminHub /></ProtectedRoute>} />
            <Route path="/admin/fashion-family" element={<ProtectedRoute><FashionAdminHub /></ProtectedRoute>} />
            <Route path="/admin/fashion/family" element={<ProtectedRoute><FashionAdminHub /></ProtectedRoute>} />
            <Route path="/admin/fashion/hub" element={<ProtectedRoute><FashionAdminHub /></ProtectedRoute>} />
            <Route path="/admin/fashion/categories" element={<ProtectedRoute><FashionCategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion/subcategories" element={<ProtectedRoute><FashionSubcategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion/products" element={<ProtectedRoute><FashionProductManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion/banners" element={<ProtectedRoute><FashionBannerManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion/filters" element={<ProtectedRoute><FashionFilterManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion/collections" element={<ProtectedRoute><FashionCollectionManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-categories" element={<ProtectedRoute><FashionCategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-subcategories" element={<ProtectedRoute><FashionSubcategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-products" element={<ProtectedRoute><FashionProductManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-banners" element={<ProtectedRoute><FashionBannerManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-filters" element={<ProtectedRoute><FashionFilterManagement /></ProtectedRoute>} />
            <Route path="/admin/fashion-collections" element={<ProtectedRoute><FashionCollectionManagement /></ProtectedRoute>} />
            <Route path="/admin/enquiries" element={<ProtectedRoute><EnquiryManagement /></ProtectedRoute>} />
            <Route path="/admin/banners" element={<ProtectedRoute><BannerManagement /></ProtectedRoute>} />
            <Route path="/admin/pages" element={<ProtectedRoute><PageManagement /></ProtectedRoute>} />
            <Route path="/admin/store-locations" element={<ProtectedRoute><StoreLocationManagement /></ProtectedRoute>} />
            <Route path="/admin/price-management" element={<ProtectedRoute><PriceManagement /></ProtectedRoute>} />
            <Route path="/admin/database-management" element={<ProtectedRoute><DatabaseManagement /></ProtectedRoute>} />
            <Route path="/admin/database" element={<Navigate to="/admin/database-management" replace />} />
            <Route path="/admin/site-settings" element={<ProtectedRoute><SiteSettings /></ProtectedRoute>} />
            <Route path="/admin/api-documentation" element={<ProtectedRoute><ApiDocumentation /></ProtectedRoute>} />
            <Route path="/admin/saree-categories" element={<ProtectedRoute><SareeCategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/saree-products" element={<ProtectedRoute><SareeProductManagement /></ProtectedRoute>} />
            <Route path="/admin/silver-categories" element={<ProtectedRoute><SilverCategoryManagement /></ProtectedRoute>} />
            <Route path="/admin/silver-products" element={<ProtectedRoute><SilverProductManagement /></ProtectedRoute>} />
            <Route path="/admin/product-import" element={<ProtectedRoute><ProductImport /></ProtectedRoute>} />
            <Route path="/admin/scheme-management" element={<ProtectedRoute><SchemeManagement /></ProtectedRoute>} />
            <Route path="/admin/schemes" element={<Navigate to="/admin/scheme-management" replace />} />
            <Route path="/admin/content-management" element={<ProtectedRoute><ContentManagement /></ProtectedRoute>} />
            <Route path="/admin/ai-product-images" element={<ProtectedRoute><AIProductImages /></ProtectedRoute>} />
            <Route path="/page-overview" element={<PageOverview />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AdminProvider>
  </QueryClientProvider>
);

export default App;
