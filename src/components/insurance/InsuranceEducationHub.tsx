import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  GraduationCap, 
  FileText, 
  Video, 
  HelpCircle,
  Shield,
  Home,
  Flame,
  Droplets,
  Lock,
  ExternalLink
} from "lucide-react";

export const InsuranceEducationHub = () => {
  const guides = [
    {
      title: "Understanding Property Insurance in Nigeria",
      description: "Complete guide to property insurance basics, coverage types, and what you need to know",
      duration: "10 min read",
      category: "Basics",
      icon: Home,
      content: [
        "What is property insurance and why you need it",
        "Types of coverage: Buildings vs Contents",
        "Common misconceptions about insurance in Nigeria",
        "How to calculate your coverage needs",
        "Understanding policy documents and terms"
      ]
    },
    {
      title: "Fire Insurance Explained",
      description: "Everything about fire insurance coverage, claims, and prevention",
      duration: "8 min read",
      category: "Coverage Types",
      icon: Flame,
      content: [
        "What fire insurance covers (and doesn't cover)",
        "Fire safety measures that reduce premiums",
        "Filing a fire damage claim",
        "Common causes of fire claims denial",
        "Prevention tips to protect your property"
      ]
    },
    {
      title: "Flood & Water Damage Coverage",
      description: "Learn about flood insurance in Nigeria's climate",
      duration: "7 min read",
      category: "Coverage Types",
      icon: Droplets,
      content: [
        "Flood-prone areas in Nigeria",
        "Difference between flood and water damage",
        "What standard policies cover",
        "When to add flood riders",
        "Emergency response for water damage"
      ]
    },
    {
      title: "Security & Theft Protection",
      description: "Protecting your property from theft and burglary",
      duration: "6 min read",
      category: "Security",
      icon: Lock,
      content: [
        "How theft coverage works",
        "Security requirements for insurance validity",
        "Documenting your valuables",
        "Filing a theft claim",
        "Home security best practices"
      ]
    }
  ];

  const faqs = [
    {
      question: "What is the difference between buildings and contents insurance?",
      answer: "Buildings insurance covers the structure of your property (walls, roof, floors, fixtures) while contents insurance covers your personal belongings inside (furniture, electronics, clothing). Most comprehensive plans include both."
    },
    {
      question: "How quickly are claims processed?",
      answer: "With our digital claims system, most claims are reviewed within 48 hours. Simple claims can be approved within 24 hours, while complex cases requiring investigation may take 5-7 business days. We provide real-time status updates throughout."
    },
    {
      question: "Can I pay my premium in installments?",
      answer: "Yes! We offer flexible payment frequencies: daily, weekly, bi-weekly, monthly, or annual payments. You can pay via eHomes Wallet, debit card, bank transfer, mobile money (OPay, PalmPay), or USSD."
    },
    {
      question: "What happens if I miss a payment?",
      answer: "You have a 7-day grace period after your due date. During this time, your coverage remains active. If payment isn't received within 7 days, coverage is suspended until payment is made. We send reminders 3 days and 1 day before due dates."
    },
    {
      question: "Does my policy cover natural disasters?",
      answer: "It depends on your plan. Comprehensive plans typically cover fire, flood, and storm damage. Basic plans may exclude flood coverage. Check your policy document or contact support for specific coverage details."
    },
    {
      question: "How is my premium calculated?",
      answer: "Premiums are based on: property value, location (risk zones), building age/condition, security features, coverage type, and claims history. View the Transparency Dashboard for a detailed breakdown of your premium."
    },
    {
      question: "Can I cancel my policy anytime?",
      answer: "Yes, you can cancel anytime. If you cancel within 14 days of purchase (cooling-off period), you get a full refund. After 14 days, you'll receive a pro-rated refund minus any claims paid and administrative fees."
    },
    {
      question: "What documents do I need to file a claim?",
      answer: "You'll need: photos/videos of damage, police report (for theft/vandalism), purchase receipts for damaged items, and a detailed description of the incident. Our digital claims portal makes it easy to upload everything."
    },
    {
      question: "Is my rental property covered?",
      answer: "As a landlord, you need buildings insurance. As a tenant, you need contents insurance for your belongings. We offer plans for both landlords and tenants."
    },
    {
      question: "How do I know if my insurance company is legitimate?",
      answer: "Check for NAICOM (National Insurance Commission) licensing. We're fully licensed and regulated. You can verify our license number on NAICOM's website. Look for transparency in pricing, clear policy documents, and customer reviews."
    }
  ];

  const videos = [
    { title: "How to Choose the Right Insurance Plan", duration: "5:30", views: "12.5k" },
    { title: "Filing Your First Insurance Claim", duration: "4:15", views: "8.2k" },
    { title: "Understanding Your Premium Breakdown", duration: "3:45", views: "15.1k" },
    { title: "Top 5 Insurance Mistakes to Avoid", duration: "6:20", views: "20.3k" }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Insurance Education Center
          </CardTitle>
          <CardDescription>
            Learn everything you need to know about property insurance in Nigeria
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="guides" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="guides" className="gap-2">
            <BookOpen className="h-4 w-4" />
            Guides
          </TabsTrigger>
          <TabsTrigger value="videos" className="gap-2">
            <Video className="h-4 w-4" />
            Videos
          </TabsTrigger>
          <TabsTrigger value="faq" className="gap-2">
            <HelpCircle className="h-4 w-4" />
            FAQ
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guides" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guides.map((guide, index) => {
              const Icon = guide.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <Badge variant="secondary">{guide.category}</Badge>
                    </div>
                    <CardTitle className="text-lg">{guide.title}</CardTitle>
                    <CardDescription>{guide.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      {guide.duration}
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">What you'll learn:</p>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        {guide.content.slice(0, 3).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-primary mt-1">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button variant="outline" className="w-full gap-2">
                      Read Guide
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Video Tutorials</CardTitle>
              <CardDescription>Watch and learn about insurance at your own pace</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {videos.map((video, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <Video className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{video.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {video.duration} • {video.views} views
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="faq" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
              <CardDescription>Quick answers to common insurance questions</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
