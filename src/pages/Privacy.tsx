import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, Eye, Database, UserCheck, Mail } from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';

const Privacy = () => {
  const currentYear = new Date().getFullYear();

  const sections = [
    {
      icon: Database,
      title: 'Information We Collect',
      content: `We collect information you provide directly to us, such as your name, email address, phone number, and property preferences when you create an account, list a property, or use our services. We also collect information about your interactions with our platform, including device information, IP address, and usage data to improve your experience.`
    },
    {
      icon: Shield,
      title: 'How We Use Your Information',
      content: `We use your information to provide, maintain, and improve our real estate super app services, process transactions, communicate with you, verify identities, prevent fraud, and comply with legal obligations. This includes matching you with properties, service providers, and relevant features across marketplace, payments, logistics, insurance, and utilities.`
    },
    {
      icon: Lock,
      title: 'How We Protect Your Data',
      content: `We implement appropriate technical and organizational measures to safeguard your personal information. These include encryption in transit, access controls, regular security reviews, and secure hosting through trusted cloud providers. No method of transmission over the internet is completely secure, and we continuously work to protect your data.`
    },
    {
      icon: Eye,
      title: 'Information Sharing',
      content: `We do not sell your personal information. We may share information with verified service providers, agents, vendors, and logistics partners when necessary to fulfill a transaction or service you request. We may also share information when required by law or to protect our rights, users, or platform safety.`
    },
    {
      icon: UserCheck,
      title: 'Your Rights and Choices',
      content: `You may access, update, or delete your account information through your profile settings. You can also contact us to request access to, correction of, or deletion of your personal data. You may opt out of marketing communications at any time by following the unsubscribe link in our emails.`
    },
    {
      icon: Mail,
      title: 'Contact Us',
      content: `If you have questions about this Privacy Policy or how we handle your data, please contact us at support@ehomesng.com or by mail at EHOMES GLOBAL INCLUSIVE LIMITED, LANE 14, OLORUNTEDO STREET OPPOSITE CAC APATA AYERAYE CHURCH ELEBU OYO.`
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Shield className="w-16 h-16 text-primary mx-auto mb-6" />
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">Privacy Policy</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              This page is maintained by eHomes to explain how we collect, use, and protect your personal information when you use our platform.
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
                  eHomes NG (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates the eHomes real estate super app. 
                  This Privacy Policy describes how we handle personal information through our website, mobile applications, 
                  and related services. By using our platform, you agree to the practices described in this policy.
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
                <h2 className="text-2xl font-bold mb-4">Cookies and Tracking</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We use cookies and similar technologies to enhance your experience, analyze usage, and support platform security. 
                  You can manage cookie preferences through your browser settings. Some features may not function properly if cookies are disabled.
                </p>
                <h2 className="text-2xl font-bold mb-4 mt-8">Changes to This Policy</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We may update this Privacy Policy from time to time. When we make material changes, we will notify you through 
                  the platform or by updating the effective date above. Continued use of eHomes after changes means you accept the revised policy.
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

export default Privacy;
