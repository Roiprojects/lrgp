import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Copy, Check, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ApiDocumentation = () => {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const { toast } = useToast();

  const handlePasswordSubmit = () => {
    if (password === "APILaksmhi") {
      setIsAuthenticated(true);
      toast({
        title: "Access Granted",
        description: "You can now view the API documentation.",
      });
    } else {
      toast({
        title: "Access Denied",
        description: "Invalid password. Please try again.",
        variant: "destructive",
      });
    }
  };

  const baseUrl =
    (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : "");

  const apiEndpoints = [
    {
      name: "Categories API",
      endpoint: `${baseUrl}/api-categories`,
      method: "GET",
      description: "Fetch all active categories for the jewelry store",
      parameters: "None",
      response: "Array of category objects with id, name, slug, description, image_url, etc."
    },
    {
      name: "Products API",
      endpoint: `${baseUrl}/api-products`,
      method: "GET",
      description: "Fetch products with optional filtering",
      parameters: "category_id (optional), featured (true/false), limit (number)",
      response: "Array of product objects with details, images, pricing, etc."
    },
    {
      name: "Store Locations API", 
      endpoint: `${baseUrl}/api-store-locations`,
      method: "GET",
      description: "Fetch all active store locations",
      parameters: "None",
      response: "Array of store location objects with address, hours, contact info, etc."
    },
    {
      name: "Site Settings API",
      endpoint: `${baseUrl}/api-site-settings`,
      method: "GET", 
      description: "Fetch site configuration and settings",
      parameters: "None",
      response: "Object with social media links, contact info, WhatsApp number, etc."
    }
  ];

  const copyToClipboard = (text: string, endpointName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(endpointName);
    setTimeout(() => setCopiedEndpoint(null), 2000);
    toast({
      title: "Copied!",
      description: "Endpoint URL copied to clipboard.",
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">API Documentation Access</CardTitle>
            <CardDescription>
              Enter the password to view API endpoints for Android app integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input
                type="password"
                placeholder="Enter API access password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
              />
            </div>
            <Button onClick={handlePasswordSubmit} className="w-full">
              <Key className="mr-2 h-4 w-4" />
              Access API Documentation
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">API Documentation</h1>
            <p className="text-muted-foreground">
              Complete API endpoints for Android app integration
            </p>
          </div>

          <div className="grid gap-6">
            {apiEndpoints.map((api, index) => (
              <Card key={index} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{api.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {api.description}
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="text-green-600 border-green-200">
                      {api.method}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Endpoint URL</label>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="flex-1 px-3 py-2 bg-muted rounded-md text-sm font-mono">
                        {api.endpoint}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(api.endpoint, api.name)}
                      >
                        {copiedEndpoint === api.name ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Parameters</label>
                    <p className="text-sm mt-1">{api.parameters}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Response Format</label>
                    <p className="text-sm mt-1">{api.response}</p>
                  </div>

                  <div className="bg-muted/50 p-3 rounded-md">
                    <label className="text-sm font-medium text-muted-foreground">Example Response</label>
                    <pre className="text-xs mt-2 text-muted-foreground">
{`{
  "success": true,
  "data": [...],
  "timestamp": "2024-01-01T00:00:00.000Z"
}`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-8 border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="text-amber-800">Important Notes</CardTitle>
            </CardHeader>
            <CardContent className="text-amber-700 space-y-2">
              <p>• All APIs return JSON responses with consistent structure</p>
              <p>• CORS is enabled for cross-origin requests</p>
              <p>• No authentication required for read-only endpoints</p>
              <p>• Base URL: {baseUrl}</p>
              <p>• All timestamps are in ISO 8601 format</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ApiDocumentation;