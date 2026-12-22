import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Image as ImageIcon, Users, MapPin, Settings, Phone, Mail } from "lucide-react";

const PageOverview = () => {
  const pages = [
    {
      name: "Home Page",
      route: "/",
      icon: <FileText className="h-5 w-5" />,
      dummyData: [
        "Hero section with placeholder jewelry images",
        "Generic 'Crafted with Excellence' messaging",
        "Stock photos of jewelry collections",
        "Lorem ipsum testimonials",
        "Placeholder collection images (bangles, earrings, necklaces, rings)",
        "Generic 'Why Choose Us' content",
        "Stock showroom interior images"
      ],
      realDataNeeded: [
        "High-quality hero images of actual jewelry pieces",
        "Real company tagline and brand messaging",
        "Authentic product photography of collections",
        "Genuine customer testimonials with names and photos",
        "Actual collection images from inventory",
        "Company-specific value propositions and USPs",
        "Real showroom photos and store interior"
      ]
    },
    {
      name: "About Us",
      route: "/about",
      icon: <Users className="h-5 w-5" />,
      dummyData: [
        "Generic company history placeholder text",
        "Stock images for heritage/craftsmanship",
        "Placeholder mission and vision statements",
        "Generic team member information",
        "Stock photos of jewelry making process"
      ],
      realDataNeeded: [
        "Actual company founding story and history",
        "Real photos of company heritage and milestones",
        "Authentic mission, vision, and values",
        "Real team member photos, names, and bios",
        "Genuine photos of craftsmanship and manufacturing process"
      ]
    },
    {
      name: "Our Founder",
      route: "/our-founder",
      icon: <Users className="h-5 w-5" />,
      dummyData: [
        "Placeholder founder biography",
        "Stock photo for founder image",
        "Generic achievement descriptions",
        "Lorem ipsum quotes and philosophy"
      ],
      realDataNeeded: [
        "Actual founder's biography and background",
        "Professional photo of the founder",
        "Real achievements and milestones",
        "Authentic quotes and business philosophy"
      ]
    },
    {
      name: "Store Locator",
      route: "/store-locator",
      icon: <MapPin className="h-5 w-5" />,
      dummyData: [
        "Sample store locations and addresses",
        "Placeholder contact numbers",
        "Generic store hours",
        "Stock store interior images"
      ],
      realDataNeeded: [
        "Actual store addresses and locations",
        "Real contact numbers for each store",
        "Accurate operating hours for each location",
        "Authentic photos of each store location"
      ]
    },
    {
      name: "Shopping/Products",
      route: "/shopping",
      icon: <ImageIcon className="h-5 w-5" />,
      dummyData: [
        "Placeholder product images",
        "Generic product names and descriptions",
        "Sample pricing information",
        "Stock jewelry photography",
        "Lorem ipsum product features"
      ],
      realDataNeeded: [
        "High-resolution photos of actual products",
        "Real product names and detailed descriptions",
        "Current pricing and weight information",
        "Professional product photography with multiple angles",
        "Accurate product specifications and features"
      ]
    },
    {
      name: "Contact",
      route: "/contact",
      icon: <Phone className="h-5 w-5" />,
      dummyData: [
        "Placeholder contact form",
        "Generic contact information",
        "Sample office address",
        "Stock contact page images"
      ],
      realDataNeeded: [
        "Functional contact form with real email integration",
        "Actual phone numbers and email addresses",
        "Real office/showroom addresses",
        "Authentic contact page imagery"
      ]
    },
    {
      name: "Custom Jewellery",
      route: "/custom-jewellery",
      icon: <Settings className="h-5 w-5" />,
      dummyData: [
        "Generic custom jewelry process description",
        "Placeholder scheme information",
        "Stock images of custom pieces",
        "Lorem ipsum service descriptions"
      ],
      realDataNeeded: [
        "Actual custom jewelry design process",
        "Real scheme details and pricing",
        "Photos of actual custom pieces created",
        "Authentic service offerings and capabilities"
      ]
    },
    {
      name: "Product Detail",
      route: "/product-detail",
      icon: <ImageIcon className="h-5 w-5" />,
      dummyData: [
        "Sample product specifications",
        "Placeholder product gallery",
        "Generic product descriptions",
        "Stock related products"
      ],
      realDataNeeded: [
        "Detailed product specifications (weight, materials, dimensions)",
        "High-quality product gallery images",
        "Comprehensive product descriptions and features",
        "Actual related products from inventory"
      ]
    }
  ];

  const adminPages = [
    {
      name: "Admin Dashboard",
      purpose: "Content Management System",
      functionality: "Manage all website content, products, categories, enquiries, and settings"
    },
    {
      name: "Category Management",
      purpose: "Product Organization",
      functionality: "Create and manage product categories and subcategories"
    },
    {
      name: "Product Management", 
      purpose: "Inventory Control",
      functionality: "Add, edit, and manage product listings with images and specifications"
    },
    {
      name: "Enquiry Management",
      purpose: "Customer Communication",
      functionality: "Track and respond to customer enquiries and product interests"
    },
    {
      name: "Site Settings",
      purpose: "Configuration",
      functionality: "Update social media links, contact information, and global settings"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-primary mb-2">Page Overview</h1>
            <p className="text-muted-foreground text-lg">
              Internal content audit - Dummy data vs Real data requirements
            </p>
            <Badge variant="outline" className="mt-2">Internal Use Only</Badge>
          </div>

          <div className="grid gap-6 mb-12">
            <h2 className="text-2xl font-semibold text-primary border-b pb-2">User-Facing Pages</h2>
            {pages.map((page, index) => (
              <Card key={index} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    {page.icon}
                    <div>
                      <CardTitle className="text-xl">{page.name}</CardTitle>
                      <CardDescription>Route: {page.route}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-red-700 mb-3 flex items-center gap-2">
                        <Badge variant="destructive" className="text-xs">DUMMY</Badge>
                        Current Placeholder Content
                      </h4>
                      <ul className="space-y-2">
                        {page.dummyData.map((item, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="text-red-500 mt-1">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                        <Badge variant="outline" className="text-green-700 border-green-200 text-xs">NEEDED</Badge>
                        Real Data to Procure
                      </h4>
                      <ul className="space-y-2">
                        {page.realDataNeeded.map((item, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="text-green-500 mt-1">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6">
            <h2 className="text-2xl font-semibold text-primary border-b pb-2">Admin Management Pages</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {adminPages.map((page, index) => (
                <Card key={index} className="border-blue-200 bg-blue-50">
                  <CardHeader>
                    <CardTitle className="text-blue-800 text-lg">{page.name}</CardTitle>
                    <CardDescription className="text-blue-600">{page.purpose}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-blue-700">{page.functionality}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Card className="mt-8 border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="text-amber-800 flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Content Collection Priority
              </CardTitle>
            </CardHeader>
            <CardContent className="text-amber-700">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">High Priority</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Product photography</li>
                    <li>• Hero images</li>
                    <li>• Company information</li>
                    <li>• Contact details</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Medium Priority</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Team photos & bios</li>
                    <li>• Customer testimonials</li>
                    <li>• Store photography</li>
                    <li>• Process documentation</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Low Priority</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Additional content pages</li>
                    <li>• Secondary imagery</li>
                    <li>• Extended descriptions</li>
                    <li>• Decorative elements</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PageOverview;