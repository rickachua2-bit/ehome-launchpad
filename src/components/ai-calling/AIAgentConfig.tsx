import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AIAgentConfigProps {
  onConfigSaved?: (agentId: string) => void;
}

const VOICE_OPTIONS = [
  { value: 'alloy', label: 'Alloy - Neutral and balanced' },
  { value: 'echo', label: 'Echo - Clear and articulate' },
  { value: 'shimmer', label: 'Shimmer - Warm and friendly' },
  { value: 'sage', label: 'Sage - Calm and professional' },
  { value: 'coral', label: 'Coral - Bright and engaging' },
];

export const AIAgentConfig = ({ onConfigSaved }: AIAgentConfigProps) => {
  const { toast } = useToast();
  const [configName, setConfigName] = useState('');
  const [greetingMessage, setGreetingMessage] = useState('Hello! How can I help you today?');
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful real estate assistant. Be professional, friendly, and concise.');
  const [voiceId, setVoiceId] = useState('alloy');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!configName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a configuration name",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('ai_call_agent_configs')
        .insert({
          user_id: user.id,
          config_name: configName,
          greeting_message: greetingMessage,
          system_prompt: systemPrompt,
          voice_id: voiceId,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "AI agent configuration saved",
      });

      onConfigSaved?.(data.id);

      // Reset form
      setConfigName('');
      setGreetingMessage('Hello! How can I help you today?');
      setSystemPrompt('You are a helpful real estate assistant. Be professional, friendly, and concise.');
      setVoiceId('alloy');

    } catch (error) {
      console.error('Error saving config:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save configuration",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Calling Agent Configuration</CardTitle>
        <CardDescription>
          Configure your AI agent's personality, voice, and behavior
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="configName">Configuration Name</Label>
          <Input
            id="configName"
            placeholder="e.g., Property Inquiry Agent"
            value={configName}
            onChange={(e) => setConfigName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="greetingMessage">Greeting Message</Label>
          <Input
            id="greetingMessage"
            placeholder="First message the agent says"
            value={greetingMessage}
            onChange={(e) => setGreetingMessage(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="systemPrompt">System Prompt</Label>
          <Textarea
            id="systemPrompt"
            placeholder="Instructions for the AI agent"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            This defines the agent's personality, knowledge, and behavior
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="voice">Voice</Label>
          <Select value={voiceId} onValueChange={setVoiceId}>
            <SelectTrigger id="voice">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VOICE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="w-full"
        >
          {isSaving ? 'Saving...' : 'Save Configuration'}
        </Button>
      </CardContent>
    </Card>
  );
};
