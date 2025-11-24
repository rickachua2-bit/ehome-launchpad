import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Wand2, Phone, CheckCircle } from 'lucide-react';
import { AddonMarketplace } from '@/components/addons/AddonMarketplace';
import { WebCallInterface } from '@/components/ai-calling/WebCallInterface';
import { PhoneCallInterface } from '@/components/ai-calling/PhoneCallInterface';
import { AIAgentConfig } from '@/components/ai-calling/AIAgentConfig';
import { Tour360Generator } from '@/components/addons/Tour360Generator';
import { LeadCaptureWidget } from '@/components/addons/LeadCaptureWidget';
import { LeadsDashboard } from '@/components/addons/LeadsDashboard';
import { useAddonSubscriptions } from '@/hooks/useAddonSubscriptions';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function AddonsDemo() {
  const navigate = useNavigate();
  const { hasAddon, loading } = useAddonSubscriptions();
  const [selectedTab, setSelectedTab] = useState('marketplace');
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
          <Sparkles className="h-10 w-10 text-primary" />
          AI-Powered Addons
        </h1>
        <p className="text-muted-foreground text-lg">
          Supercharge your real estate business with cutting-edge AI tools
        </p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="marketplace">
            <Sparkles className="h-4 w-4 mr-2" />
            Marketplace
          </TabsTrigger>
          <TabsTrigger value="content-writer" disabled={loading}>
            <Wand2 className="h-4 w-4 mr-2" />
            Content Writer
          </TabsTrigger>
          <TabsTrigger value="360-tours" disabled={loading}>
            <CheckCircle className="h-4 w-4 mr-2" />
            360° Tours
          </TabsTrigger>
          <TabsTrigger value="ai-calling" disabled={loading}>
            <Phone className="h-4 w-4 mr-2" />
            AI Calling
          </TabsTrigger>
          <TabsTrigger value="lead-gen" disabled={loading}>
            <Sparkles className="h-4 w-4 mr-2" />
            Lead Generator
          </TabsTrigger>
        </TabsList>

        <TabsContent value="marketplace" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Available AI Addons</CardTitle>
              <CardDescription>
                Explore and subscribe to powerful AI-driven features to enhance your property listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AddonMarketplace />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content-writer" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Wand2 className="h-6 w-6 text-primary" />
                    AI Listing Content Writer
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Generate compelling property descriptions with AI
                  </CardDescription>
                </div>
                {hasAddon('ai_listing_content_writer') && (
                  <Badge variant="default" className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/30 border rounded-lg p-6 space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">How it works:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>Navigate to Add/Edit Property form</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>Fill in basic property details (type, location, price, bedrooms, etc.)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>Click "Generate with AI" button in the description field</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>AI generates a professional, SEO-optimized description tailored to Nigerian real estate</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4">
                  <Button 
                    onClick={() => navigate('/property/add')}
                    size="lg"
                  >
                    <Wand2 className="h-4 w-4 mr-2" />
                    Try Content Writer
                  </Button>
                </div>
              </div>

              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <h4 className="font-semibold text-foreground mb-2">Features:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>Nigerian real estate expertise</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>SEO-optimized content</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>Professional tone</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>Location-aware descriptions</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="360-tours" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-6 w-6 text-primary" />
                    AI 360° Virtual Tour Generator
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Transform property images into immersive panoramic tours
                  </CardDescription>
                </div>
                {hasAddon('ai_360_tour') && (
                  <Badge variant="default" className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {hasAddon('ai_360_tour') ? (
                <div className="space-y-4">
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                    <p className="text-sm text-muted-foreground">
                      Upload 3-10 room images to generate an AI-powered 360° virtual tour with panoramic views.
                      Each image will be transformed into an immersive wide-angle panorama.
                    </p>
                  </div>

                  <Tour360Generator
                    propertyId="demo-property"
                    onComplete={(tourId) => {
                      toast.success('360° tour created! View it in your tours list.');
                      navigate('/dashboard/agent/addons/360-tours');
                    }}
                  />

                  <div className="pt-4">
                    <Button 
                      variant="outline"
                      onClick={() => navigate('/dashboard/agent/addons/360-tours')}
                    >
                      View My Tours
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="bg-muted/30 border rounded-lg p-6 text-center space-y-4">
                  <p className="text-muted-foreground">
                    Subscribe to the AI 360° Tour addon to create immersive virtual property tours
                  </p>
                  <Button onClick={() => setSelectedTab('marketplace')}>
                    View in Marketplace
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai-calling" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-6 w-6 text-primary" />
                    AI Calling Agent
                  </CardTitle>
                  <CardDescription className="mt-2">
                    24/7 AI-powered voice assistant for property inquiries
                  </CardDescription>
                </div>
                {hasAddon('ai_calling_agent') && (
                  <Badge variant="default" className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {hasAddon('ai_calling_agent') ? (
                <Tabs defaultValue="config" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="config">Configuration</TabsTrigger>
                    <TabsTrigger value="web">Web Calling</TabsTrigger>
                    <TabsTrigger value="phone">Phone Calling</TabsTrigger>
                  </TabsList>

                  <TabsContent value="config">
                    <AIAgentConfig />
                  </TabsContent>

                  <TabsContent value="web">
                    <WebCallInterface />
                  </TabsContent>

                  <TabsContent value="phone">
                    <PhoneCallInterface />
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="bg-muted/30 border rounded-lg p-6 text-center space-y-4">
                  <p className="text-muted-foreground">
                    Subscribe to the AI Calling Agent addon to enable voice-powered property assistance
                  </p>
                  <Button onClick={() => setSelectedTab('marketplace')}>
                    View in Marketplace
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lead-gen" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-primary" />
                    AI Lead Generator
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Intelligent lead capture, qualification, and nurturing system
                  </CardDescription>
                </div>
                {hasAddon('ai_lead_generator') && (
                  <Badge variant="default" className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {hasAddon('ai_lead_generator') ? (
                <Tabs defaultValue="capture" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="capture">Capture Leads</TabsTrigger>
                    <TabsTrigger value="dashboard">Leads Dashboard</TabsTrigger>
                  </TabsList>

                  <TabsContent value="capture" className="space-y-4">
                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold text-foreground mb-2">How it works:</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span>Capture lead information through the form below</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span>AI automatically analyzes and scores each lead (0-100)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span>Leads are classified as Hot, Warm, or Cold based on AI insights</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span>Get detailed qualification insights on affordability, urgency, and motivation</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span>Receive AI-powered recommendations and next steps for each lead</span>
                        </li>
                      </ul>
                    </div>

                    <LeadCaptureWidget />
                  </TabsContent>

                  <TabsContent value="dashboard">
                    <LeadsDashboard />
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="bg-muted/30 border rounded-lg p-6 text-center space-y-4">
                  <p className="text-muted-foreground">
                    Subscribe to the AI Lead Generator addon to start capturing and qualifying leads automatically
                  </p>
                  <Button onClick={() => setSelectedTab('marketplace')}>
                    View in Marketplace
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
