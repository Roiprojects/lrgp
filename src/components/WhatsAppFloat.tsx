import { useState } from "react";
import { MessageCircle, Calendar, X, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const WhatsAppFloat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { settings } = useSiteSettings();
  const [appointmentForm, setAppointmentForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    message: ""
  });
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const message = `*Appointment Booking Request*
━━━━━━━━━━━━━━━━━━
*Name:* ${appointmentForm.name}
*Email:* ${appointmentForm.email}
*Phone:* ${appointmentForm.phone}
*Date:* ${appointmentForm.date}
*Time:* ${appointmentForm.time}
${appointmentForm.message ? `*Message:* ${appointmentForm.message}` : ''}
━━━━━━━━━━━━━━━━━━
Please confirm my appointment. Thank you!`;

    const whatsappUrl = `https://wa.me/918105393504?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    setIsOpen(false);
    setAppointmentForm({ name: "", email: "", phone: "", date: "", time: "", message: "" });
    
    toast({
      title: "Appointment Request Sent!",
      description: "Your request has been sent via WhatsApp.",
    });
  };

  const handleWhatsApp = () => {
    const message = "Hi! I'm interested in your jewelry collection. Could you please help me with more information?";
    const whatsappNumber = '918105393504';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <>
      {/* Floating WhatsApp Button */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3">
        {/* Book Appointment Button */}
        <Button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-gradient-luxury hover:shadow-gold transition-all duration-300 hover:scale-110 shadow-lg group"
          size="icon"
        >
          <Calendar className="h-6 w-6 text-white group-hover:scale-110 transition-transform" />
        </Button>

        {/* WhatsApp Button */}
        <Button
          onClick={handleWhatsApp}
          className="w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 transition-all duration-300 hover:scale-110 shadow-lg group"
          size="icon"
        >
          <MessageCircle className="h-6 w-6 text-white group-hover:scale-110 transition-transform" />
        </Button>
      </div>

      {/* Appointment Booking Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="font-display text-xl text-primary">Book Appointment</DialogTitle>
                <DialogDescription>
                  Schedule a visit to our showroom for personalized jewelry consultation
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                placeholder="Your Name *"
                value={appointmentForm.name}
                onChange={(e) => setAppointmentForm({...appointmentForm, name: e.target.value})}
                required
              />
            </div>
            
            <div>
              <Input
                type="email"
                placeholder="Email Address *"
                value={appointmentForm.email}
                onChange={(e) => setAppointmentForm({...appointmentForm, email: e.target.value})}
                required
              />
            </div>
            
            <div>
              <Input
                type="tel"
                placeholder="Phone Number *"
                value={appointmentForm.phone}
                onChange={(e) => setAppointmentForm({...appointmentForm, phone: e.target.value})}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Input
                  type="date"
                  value={appointmentForm.date}
                  onChange={(e) => setAppointmentForm({...appointmentForm, date: e.target.value})}
                  required
                />
              </div>
              <div>
                <Input
                  type="time"
                  value={appointmentForm.time}
                  onChange={(e) => setAppointmentForm({...appointmentForm, time: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div>
              <Textarea
                placeholder="Special requirements or message (Optional)"
                value={appointmentForm.message}
                onChange={(e) => setAppointmentForm({...appointmentForm, message: e.target.value})}
                rows={3}
              />
            </div>

            <div className="flex space-x-3">
              <Button 
                type="submit" 
                className="flex-1 bg-gradient-luxury hover:shadow-gold transition-all duration-300"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Book Appointment
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleWhatsApp}
                className="px-4"
              >
                <Phone className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              We'll confirm your appointment within 2 hours via call or email
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WhatsAppFloat;