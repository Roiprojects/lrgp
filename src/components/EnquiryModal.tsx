import { useState } from "react";
import * as React from "react";
import { MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface EnquiryModalProps {
  productName?: string;
  productPrice?: string;
  productWeight?: string;
  productFeatures?: string[];
  children: React.ReactNode;
}

const EnquiryModal = ({ 
  productName = "Selected Product", 
  productPrice = "",
  productWeight = "",
  productFeatures = [],
  children 
}: EnquiryModalProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Save enquiry to database
      const { error } = await supabase
        .from('enquiries')
        .insert([
          {
            name: enquiryForm.name,
            email: enquiryForm.email,
            phone: enquiryForm.phone,
            message: `[CUSTOM JEWELLERY ENQUIRY] ${enquiryForm.message}`,
            product_name: productName,
            product_price: productPrice,
            product_weight: productWeight,
            product_features: productFeatures,
            status: 'new'
          }
        ]);

      if (error) throw error;

      toast({
        title: "Enquiry Sent Successfully!",
        description: "We'll contact you within 24 hours with product details.",
      });
      
      setEnquiryForm({ name: "", email: "", phone: "", message: "" });
      setIsOpen(false);
      
      // Navigate to thank you page after a brief delay
      setTimeout(() => {
        navigate("/thank-you");
      }, 1500);
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit enquiry. Please try again.",
      });
    }
  };

  // Auto-open modal when selectedProduct changes
  React.useEffect(() => {
    if (productName && productName !== "Selected Product") {
      setIsOpen(true);
    }
  }, [productName]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-display">
            <MessageSquare className="h-5 w-5 text-primary" />
            Send Enquiry
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Product Info */}
          <div className="bg-muted/30 rounded-lg p-4">
            <h3 className="font-medium text-primary mb-2">{productName}</h3>
            {productWeight && <p className="text-sm text-foreground/70">Weight: {productWeight}</p>}
          </div>

          {/* Enquiry Form */}
          <form onSubmit={handleEnquirySubmit} className="space-y-4">
            <div>
              <Input
                placeholder="Your Name *"
                value={enquiryForm.name}
                onChange={(e) => setEnquiryForm({...enquiryForm, name: e.target.value})}
                required
              />
            </div>
            <div>
              <Input
                type="email"
                placeholder="Email Address *"
                value={enquiryForm.email}
                onChange={(e) => setEnquiryForm({...enquiryForm, email: e.target.value})}
                required
              />
            </div>
            <div>
              <Input
                type="tel"
                placeholder="Phone Number *"
                value={enquiryForm.phone}
                onChange={(e) => setEnquiryForm({...enquiryForm, phone: e.target.value})}
                required
              />
            </div>
            <div>
              <Textarea
                placeholder="Your Message (Optional)"
                value={enquiryForm.message}
                onChange={(e) => setEnquiryForm({...enquiryForm, message: e.target.value})}
                rows={3}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                <MessageSquare className="h-4 w-4 mr-2" />
                Send Enquiry
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnquiryModal;