import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AIAgentConfig } from '@/components/ai-calling/AIAgentConfig';
import { WebCallInterface } from '@/components/ai-calling/WebCallInterface';
import { PhoneCallInterface } from '@/components/ai-calling/PhoneCallInterface';
import { CallHistoryViewer } from '@/components/ai-calling/CallHistoryViewer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, Globe, Settings, History } from 'lucide-react';

const AICallingDemo = () => {
  const [activeAgentId, setActiveAgentId] = useState<string>('demo-agent-id');

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">AI Calling Agent</h1>
          <p className="text-muted-foreground text-lg">
            Automated voice conversations powered by ElevenLabs AI
          </p>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="config" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="config" className="gap-2">
              <Settings className="h-4 w-4" />
              Configure
            </TabsTrigger>
            <TabsTrigger value="web" className="gap-2">
              <Globe className="h-4 w-4" />
              Web Call
            </TabsTrigger>
            <TabsTrigger value="phone" className="gap-2">
              <Phone className="h-4 w-4" />
              Phone Call
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          {/* Configuration Tab */}
          <TabsContent value="config" className="space-y-6">
            <AIAgentConfig onConfigSaved={setActiveAgentId} />
            
            <Card>
              <CardHeader>
                <CardTitle>What is AI Calling Agent?</CardTitle>
                <CardDescription>
                  An intelligent voice assistant that can handle calls autonomously
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" />
                      Web Calling
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Test your AI agent directly in the browser. Perfect for development and demos.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Phone className="h-4 w-4 text-primary" />
                      Phone Calling
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Make real phone calls to any number. Production-ready with Twilio integration.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="font-semibold mb-2">Key Features:</h3>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Natural voice conversations with multiple voice options</li>
                    <li>Automatic lead qualification and data capture</li>
                    <li>Real-time transcription and recording</li>
                    <li>Appointment scheduling capabilities</li>
                    <li>Integration with your CRM and property data</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Web Call Tab */}
          <TabsContent value="web">
            <WebCallInterface 
              agentId={activeAgentId}
              agentName="Real Estate AI Agent"
            />
          </TabsContent>

          {/* Phone Call Tab */}
          <TabsContent value="phone">
            <PhoneCallInterface />
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <CallHistoryViewer />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AICallingDemo;
