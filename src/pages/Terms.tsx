import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mb-8 text-center">
              TERMS & CONDITIONS
            </h1>
            
            <div className="prose prose-lg max-w-none space-y-6 text-foreground/80">
              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">1. Acceptance of Terms</h2>
                <p>This Terms & Conditions document assumes that the client has read, understood and accepted the terms, conditions and contents of this document.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">2. Final Sale</h2>
                <p>Goods once sold are final.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">3. Usage Damage</h2>
                <p>Dents, breakages, colour changes or any other consequences of usage will not warrant free exchange, repairs or replacement.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">4. Stone Setting</h2>
                <p>LAKSHMI R GOLD PALACE LLP manufactures jewellery with care and caution. However, when jewellery is set with precious, semi-precious and synthetic stones, they may come out of the setting. All repairs and replacements will be at additional cost to the client, subject to availability of similar stones.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">5. Pricing</h2>
                <p>Prices include cost of metal, labour charges, manufacturing wastage, gemstones and other charges in specific cases, and taxes as applicable.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">6. Metal Rates Reference</h2>
                <p>Gold and silver metal rates mentioned on the bills are for reference purpose only and do not include the above charges.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">7. Invoice Preservation</h2>
                <p>You are requested to preserve the final cash bill for all future transactions regarding the items contained therein.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">8. Return Value</h2>
                <p>Return of goods as per these invoices is calculated at market price less 10% for plain jewellery and less 15% for studded jewellery, minus the weight of the stones.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">9. Buy Back Terms</h2>
                <p>Buy back terms may vary from time to time. You are requested to check with our showroom staff at the time you wish to resell, exchange or convert your price.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">10. Exchange Validity</h2>
                <p>Exchange will be valid only for 7 days. After 7 days, reductions of wastage and making charges will be applicable as per the exchange date.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">11. Delivery Verification</h2>
                <p>Customers are requested to ensure and verify the correctness of weight, size, design and other variables of the ornaments before accepting delivery. After the items are taken out of the stores, no claims will be entertained in this regard and the customer is not entitled to get free exchange.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">12. Metal Oxidation</h2>
                <p>Metal oxidation is a natural phenomenon, i.e. metal turning black or white especially at joints. This is in no way related to purity and does not warrant exchange.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">13. Jurisdiction</h2>
                <p>Disputes, if any, will be subject to Bangalore jurisdiction only.</p>
              </section>

              <section>
                <h2 className="font-display text-xl md:text-2xl font-bold text-primary mb-4">14. Returns</h2>
                <p>Returns are accepted within 3–5 days of purchase only, provided the customer presents the original bill/invoice as proof of purchase.</p>
              </section>

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Terms;
