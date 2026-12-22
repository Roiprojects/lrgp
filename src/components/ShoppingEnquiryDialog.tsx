import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface ShoppingEnquiryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    price: number;
    weight: string;
    features: string[];
  } | null;
}

const ShoppingEnquiryDialog = ({ isOpen, onClose, product }: ShoppingEnquiryDialogProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!product) return;
    
    try {
      // Save enquiry to database
      const { error } = await supabase
        .from('enquiries')
        .insert([
          {
            name: enquiryForm.name,
            email: enquiryForm.email,
            phone: enquiryForm.phone,
            message: `[SHOPPING ENQUIRY] ${enquiryForm.message}`,
            product_id: product.id,
            product_name: product.name,
            product_price: product.price?.toString() || 'N/A',
            product_weight: product.weight || 'N/A',
            product_features: product.features || [],
            status: 'new'
          }
        ]);

      if (error) throw error;

      toast({
        title: "Enquiry Sent Successfully!",
        description: "We'll contact you within 24 hours with product details.",
      });
      
      setEnquiryForm({ name: "", email: "", phone: "", message: "" });
      onClose();
      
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-display">
            <MessageSquare className="h-5 w-5 text-primary" />
            Send Enquiry
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Product Info */}
          {product && (
            <div className="bg-muted/30 rounded-lg p-4">
              <h3 className="font-medium text-primary mb-2">{product.name}</h3>
              <p className="text-sm text-foreground/70">Weight: {product.weight || 'N/A'}</p>
            </div>
          )}

          {/* Enquiry Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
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
                onClick={onClose}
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

export default ShoppingEnquiryDialog;