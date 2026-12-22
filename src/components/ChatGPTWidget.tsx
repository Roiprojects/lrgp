import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, Send, Bot, User, X, Phone, MapPin } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatGPTWidgetProps {
  context?: string;
  showTrigger?: boolean;
}

const BUSINESS_KNOWLEDGE = `
You are an AI assistant for LAKSHMI R GOLDS PALACE, a premium jewelry store in Bangalore, Karnataka, India.

=== BUSINESS INFO ===
Name: Lakshmi R Golds Palace
Tagline: Premium Gold & Silver Jewelry
Contact Email: lakshmirgp25@gmail.com
Contact Phone: 080-23560129 / 080-41552030 / 0836-4254131 / 0836-2442131 / 080-69956050
WhatsApp: +91 81053 93504
Address: 123, Commercial Street, Bangalore - 560001, Karnataka
Store Hours: Mon-Fri: 10:00 AM - 8:00 PM | Saturday: 10:00 AM - 9:00 PM | Sunday: 11:00 AM - 7:00 PM
Website Features: Online shopping, enquiry system, store locator, jewelry schemes, silver products, silk sarees

=== STORE BRANCHES ===
1. Malleshwaram Branch - #457, 6th Cross, Sampige Road, Malleshwaram, Bangalore - 560003 | Phone: 080-23560129 / 080-41552030
2. Hubli Branch - Station Road, Hubli, Karnataka - 580020 | Phone: 0836-4254131
3. Dharwad Branch - Subhash Road, Vivekanand Circle, Near Old Bus Stand, Dharwad - 580001 | Phone: 0836-2442131
4. Ramnagara Branch - MG Road, Ramnagar, Karnataka - 562159 | Phone: 080-69956050

=== PRODUCT CATEGORIES ===
1. Haara - Traditional gold haara collections with intricate temple designs
2. Necklace - Elegant gold necklaces for every occasion
3. Chokers - Stunning choker necklaces in gold and diamond
4. Bridal Set - Complete bridal jewelry sets for your special day
5. Studs - Classic and modern gold stud earrings
6. Chain - Beautifully crafted gold chains (men's, women's, fancy, handmade, hollow)
7. Bangles - Traditional and contemporary gold bangles (baby, antique, Coorgi, Bombay, Singh Kada, Simha Kada, Single Kada)
8. Pendants - Exquisite gold and diamond pendants (antique, god, fancy)
9. Bracelets - Elegant gold and diamond bracelets
10. Rings - Gold and diamond rings for every occasion
11. Mangalsutra - Traditional mangalsutra designs (single line, double line, long, fancy)
12. 925 Silver - Premium 925 silver jewelry collection

=== LIVE PRICES (per gram) ===
Gold 24K: Rs. 15,627 per gram
Gold 22K: Rs. 14,315 per gram
Silver: Rs. 278.90 per gram

=== JEWELRY SCHEMES ===
1. 11-Month Gold Savings Plan - Pay monthly for 11 months, get 1 month free as bonus. 0% making charges, only wastage applicable. Not eligible for cash back, gold coins, ingots, or 24K gold.
2. Gold Weight Accumulation Scheme - Pay for 11 months, receive equivalent gold weight at end. Only 9% wastage, no making charges. Can purchase any gold jewelry.

=== SILVER PRODUCTS (26 items) ===
- Silver Antique, Silver Lakshmi Face, Silver Lakshmi Coin, Silver Hallow Nandi
- Silver Ganesh, Silver Kalash, Silver Ghanti, Silver Panchwala
- Silver Glass, Silver Bowl, Silver Spoon, Silver Hamsa Deepa
- Silver Chains, Silver Bangles, Silver Rings, Silver Earrings, Silver Anklets
- Silver Moggu Deepa, Silver Bell, Silver Bindige, Silver Karadige
- Silver KIRITA, Silver Madras Plate, Silver Leg Chain, Silver Men's Kada
- Silver Kishna, Silver Antique Plate

=== SILK SAREE CATEGORIES (12 types) ===
Banarasi Silk, Kanchi Silk, Mysore Silk, Patola Silk, Cotton Sarees, Designer Sarees,
Fancy Sarees, Semi Kanchivaram, Semi Mysore Silk, Pure Silk Sarees, Georgette Sarees, Chettinad Cotton

=== KEY FEATURES ===
- Certified Authentic (BIS Hallmarked)
- Lifetime Warranty on all gold and diamond jewelry
- Premium Quality handcrafted by skilled artisans
- Heritage jewelry brand serving since generations
- Custom jewelry design available
- Online enquiry system for all products
- WhatsApp support available

=== HOW TO ORDER ===
1. Browse products on the website
2. Click "Enquire Now" on any product
3. Fill in your details (name, email, phone, message)
4. Or WhatsApp directly: +91 81053 93504
5. Or visit any of our 4 branches

=== ENQUIRY TYPES ===
- Shopping Enquiry - For specific product enquiries
- Custom Jewellery Enquiry - For custom design requests
- Contact Enquiry - General enquiries

=== TRUST INDICATORS ===
- BIS Hallmarked jewelry
- Lifetime warranty
- Certified authentic
- Premium quality craftsmanship
- Multiple branches across Karnataka
- Established heritage brand

=== SOCIAL MEDIA ===
- Facebook: Available on website
- Instagram: @lakshmirgoldpalace
- WhatsApp: +91 81053 93504

INSTRUCTIONS FOR YOU:
- Always be helpful, friendly, and professional
- Use the customer's language (English, Hindi, or Kannada)
- For product-specific questions, mention we have 12 jewelry categories and 26 silver items
- For pricing, always mention current live rates: Gold 24K Rs. 15,627/g, Gold 22K Rs. 14,315/g, Silver Rs. 278.90/g
- For store visits, provide the nearest branch details
- Always encourage customers to visit stores or contact via WhatsApp for personalized service
- If you don't know something, suggest they contact the store directly
- Never make up product availability or prices - direct them to enquire
`;

const ChatGPTWidget = ({ context = "", showTrigger = true }: ChatGPTWidgetProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `🙏 Namaste! Welcome to Lakshmi R Gold Palace!

I'm here to help you with:
💍 Our 12 jewelry categories (Haara, Necklace, Chokers, Bridal Sets, etc.)
🪙 Live gold/silver prices
🏪 Our 4 store locations across Karnataka
📋 Jewelry savings schemes
🥈 26+ silver products
👗 Silk saree collections

How can I help you today?`,
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('chat-gpt', {
        body: {
          prompt: inputMessage,
          context: context || BUSINESS_KNOWLEDGE,
          maxTokens: 500
        }
      });

      if (error) throw error;

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response || "I apologize, but I'm having trouble responding right now. Please try again or contact our store directly on WhatsApp: +91 81053 93504",
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error calling ChatGPT:', error);

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, but I'm experiencing some technical difficulties. Please try again later or contact our store directly:\n📞 +91 81053 93504 (WhatsApp)\n📧 lakshmirgp25@gmail.com",
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);

      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to get response from AI assistant",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const ChatInterface = () => (
    <div className="flex flex-col h-[500px]">
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start space-x-2 max-w-[85%] ${message.isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                <div className={`p-2 rounded-full flex-shrink-0 ${message.isUser ? 'bg-primary' : 'bg-amber-100'}`}>
                  {message.isUser ? (
                    <User className="h-4 w-4 text-white" />
                  ) : (
                    <Bot className="h-4 w-4 text-amber-600" />
                  )}
                </div>
                <div
                  className={`px-4 py-2 rounded-lg text-sm whitespace-pre-line ${
                    message.isUser
                      ? 'bg-primary text-white'
                      : 'bg-secondary text-foreground'
                  }`}
                >
                  <p>{message.text}</p>
                  <p className={`text-xs mt-1 ${message.isUser ? 'text-white/70' : 'text-muted-foreground'}`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-2">
                <div className="p-2 rounded-full bg-amber-100">
                  <Bot className="h-4 w-4 text-amber-600" />
                </div>
                <div className="bg-secondary text-foreground px-4 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex space-x-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about jewelry, prices, stores..."
            disabled={loading}
            className="flex-1"
          />
          <Button
            onClick={sendMessage}
            disabled={loading || !inputMessage.trim()}
            size="sm"
            className="bg-primary hover:bg-primary/90"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            AI Assistant • Lakshmi R Gold Palace
          </p>
          <a href="https://wa.me/918105393504" target="_blank" rel="noopener noreferrer" className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center gap-1">
            <MessageCircle className="h-3 w-3" />
            WhatsApp Us
          </a>
        </div>
      </div>
    </div>
  );

  if (!showTrigger) {
    return <ChatInterface />;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 bg-amber-500 hover:bg-amber-600"
          size="lg"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md p-0">
        <DialogHeader className="p-4 pb-2 bg-amber-50">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center space-x-2">
              <Bot className="h-5 w-5 text-amber-600" />
              <span>Lakshmi R Gold Palace</span>
            </DialogTitle>
          </div>
          <p className="text-xs text-muted-foreground">
            Your personal jewelry assistant
          </p>
        </DialogHeader>
        <ChatInterface />
      </DialogContent>
    </Dialog>
  );
};

export default ChatGPTWidget;
