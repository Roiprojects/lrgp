import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mb-8 text-center">
              Privacy Policy
            </h1>
            
            <div className="prose prose-lg max-w-none space-y-6 text-foreground/80">
              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">1. Information We Collect</h2>
                <p>We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support. This includes name, email, phone number, and address.</p>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">2. How We Use Your Information</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>To process transactions and provide customer service</li>
                  <li>To send you information about our products and services</li>
                  <li>To improve our website and services</li>
                  <li>To comply with legal obligations</li>
                </ul>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">3. Information Sharing</h2>
                <p>We do not sell, trade, or rent your personal information to third parties. We may share information with trusted partners who assist us in operating our business, subject to confidentiality agreements.</p>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">4. Data Security</h2>
                <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">5. Your Rights</h2>
                <p>You have the right to access, update, or delete your personal information. You may also opt out of receiving promotional communications from us.</p>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">6. Cookies</h2>
                <p>We use cookies to enhance your browsing experience and analyze website traffic. You can choose to disable cookies in your browser settings.</p>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">7. Contact Us</h2>
                <p>If you have questions about this Privacy Policy, please contact us at privacy@shrilakshmigold.com or visit our store.</p>
              </section>

              <div className="bg-primary/5 rounded-lg p-6 mt-8">
                <p className="text-sm"><strong>Last Updated:</strong> January 2024</p>
                <p className="text-sm mt-2">This policy complies with applicable data protection regulations including GDPR principles.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Privacy;