import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Scale, Users, CreditCard, AlertTriangle, Gavel } from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';

const Terms = () => {
  const currentYear = new Date().getFullYear();

  const sections = [
    {
      icon: Users,
      title: 'Acceptance of Terms',
      content: `By accessing or using the eHomes platform, website, or mobile applications, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our services. These terms apply to all visitors, users, agents, vendors, logistics providers, and others who access or use the platform.`
    },
    {
      icon: FileText,
      title: 'Use of the Platform',
      content: `eHomes provides a marketplace and related services for real estate, home services, utilities, insurance, logistics, and payments. You agree to use the platform only for lawful purposes and in accordance with these terms. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.`
    },
    {
      icon: Scale,
      title: 'Listings and Transactions',
      content: `Property listings, product listings, and service offers are provided by users, agents, vendors, and partners. eHomes facilitates connections and transactions but does not guarantee the accuracy, quality, or legality of listings. Users are encouraged to verify information independently and conduct due diligence before entering into any agreement or transaction.`
    },
    {
      icon: CreditCard,
      title: 'Payments and Fees',
      content: `Certain features, listings, and transactions may incur fees. All applicable fees are disclosed before you complete a transaction. Payments are processed through secure third-party payment providers. You agree to pay all charges associated with your use of the platform and understand that refunds are handled in accordance with our refund and dispute policies.`
    },
    {
      icon: AlertTriangle,
      title: 'Prohibited Activities',
      content: `You may not use the platform to post false, misleading, fraudulent, or illegal content; harass or harm others; infringe intellectual property rights; distribute malware; interfere with platform operations; or engage in any activity that violates applicable laws. We reserve the right to suspend or terminate accounts that violate these rules.`
    },
    {
      icon: Gavel,
      title: 'Limitation of Liability',
      content: `To the fullest extent permitted by law, eHomes and its affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform. Our total liability for any claim arising from these terms or your use of the platform shall not exceed the amount you paid to eHomes in the twelve months preceding the claim.`
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Scale className="w-16 h-16 text-primary mx-auto mb-6" />
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">Terms and Conditions</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              This page is maintained by eHomes to outline the rules and expectations for using our platform and services.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: {currentYear}
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <Card className="mb-8">
              <CardContent className="p-8">
                <p className="text-muted-foreground leading-relaxed">
                  These Terms and Conditions govern your access to and use of the eHomes NG platform, including our website, 
                  mobile applications, and all related services. Please read these terms carefully before using our platform. 
                  If you have any questions, contact us at support@ehomesng.com.
                </p>
              </CardContent>
            </Card>

            <div className="space-y-6">
              {sections.map((section, index) => {
                const Icon = section.icon;
                return (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        {section.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed">
                        {section.content}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card className="mt-8 bg-muted/30">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-4">Account Termination</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We may suspend or terminate your account and access to the platform at any time, with or without notice, 
                  for conduct that we believe violates these terms, is harmful to other users or third parties, or is otherwise inappropriate.
                </p>
                <h2 className="text-2xl font-bold mb-4 mt-8">Governing Law</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  These terms shall be governed by and construed in accordance with the laws of the Federal Republic of Nigeria. 
                  Any disputes arising from these terms or your use of the platform shall be subject to the exclusive jurisdiction 
                  of the courts of Nigeria.
                </p>
                <h2 className="text-2xl font-bold mb-4 mt-8">Changes to These Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We may update these Terms and Conditions from time to time. Material changes will be communicated through the platform 
                  or by updating the effective date above. Your continued use of eHomes after such changes constitutes acceptance of the revised terms.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Terms;
