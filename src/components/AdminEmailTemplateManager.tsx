import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  FileText, 
  Edit3, 
  Eye, 
  Mail, 
  Save, 
  Loader2,
  Palette,
  Code,
  TestTube
} from "lucide-react";

interface EmailTemplate {
  id: string;
  template_name: string;
  template_type: string;
  subject_template: string;
  html_template: string;
  text_template?: string;
  variables: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function AdminEmailTemplateManager() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const { toast } = useToast();

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .order('template_type', { ascending: true });

      if (error) throw error;
      
      // Convert the Json variables to string array
      const processedTemplates = (data || []).map(template => ({
        ...template,
        variables: Array.isArray(template.variables) ? template.variables : 
                  typeof template.variables === 'string' ? JSON.parse(template.variables) :
                  []
      }));
      
      setTemplates(processedTemplates);
    } catch (error) {
      console.error('Error loading email templates:', error);
      toast({
        title: "Error loading templates",
        description: "Failed to load email templates",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const saveTemplate = async (template: EmailTemplate) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('email_templates')
        .upsert({
          id: template.id,
          template_name: template.template_name,
          template_type: template.template_type,
          subject_template: template.subject_template,
          html_template: template.html_template,
          text_template: template.text_template,
          variables: template.variables,
          is_active: template.is_active,
        });

      if (error) throw error;

      toast({
        title: "Template Saved",
        description: "Email template has been saved successfully.",
      });
      
      await loadTemplates();
    } catch (error) {
      console.error('Error saving template:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save email template",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const testTemplate = async (template: EmailTemplate) => {
    if (!testEmail) {
      toast({
        title: "Test Email Required",
        description: "Please enter an email address for testing",
        variant: "destructive",
      });
      return;
    }

    setTesting(true);
    try {
      const { error } = await supabase.functions.invoke('smtp-email-sender', {
        body: {
          template_type: template.template_type,
          recipient_email: testEmail,
          variables: {
            user_name: "Test User",
            verification_code: "123456",
            verification_link: "https://ehomes.com/verify",
            amount: "₦50,000",
            transaction_id: "TXN123456"
          }
        }
      });

      if (error) throw error;

      toast({
        title: "Test Email Sent",
        description: `Test email sent to ${testEmail}`,
      });
    } catch (error) {
      console.error('Error sending test email:', error);
      toast({
        title: "Test Failed",
        description: "Failed to send test email",
        variant: "destructive",
      });
    } finally {
      setTesting(false);
    }
  };

  const toggleTemplateStatus = async (template: EmailTemplate) => {
    try {
      const { error } = await supabase
        .from('email_templates')
        .update({ is_active: !template.is_active })
        .eq('id', template.id);

      if (error) throw error;

      await loadTemplates();
      toast({
        title: "Template Updated",
        description: `Template ${template.is_active ? 'deactivated' : 'activated'}`,
      });
    } catch (error) {
      console.error('Error updating template:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update template status",
        variant: "destructive",
      });
    }
  };

  const getTemplatePreview = (template: EmailTemplate) => {
    // Replace common variables with sample data for preview
    let preview = template.html_template;
    const sampleData = {
      user_name: "John Doe",
      verification_code: "123456",
      verification_link: "https://ehomes.com/verify",
      amount: "₦50,000",
      transaction_id: "TXN123456",
      property_title: "Modern 3BR Apartment",
      company_name: "eHomes",
      support_email: "support@ehomesng.com"
    };

    Object.entries(sampleData).forEach(([key, value]) => {
      preview = preview.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    return preview;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Email Template Management</h2>
        </div>
      </div>

      {/* Test Email Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TestTube className="w-5 h-5" />
            Test Email Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter test email address"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              className="flex-1"
            />
            <Button variant="outline" disabled={!testEmail}>
              Set Test Email
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid gap-6">
        {templates.map((template) => (
          <Card key={template.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    {template.template_name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Type: {template.template_type}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={template.is_active ? "default" : "secondary"}>
                    {template.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <Switch
                    checked={template.is_active}
                    onCheckedChange={() => toggleTemplateStatus(template)}
                  />
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Subject Template</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {template.subject_template}
                  </p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Available Variables</Label>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {template.variables.map((variable) => (
                      <Badge key={variable} variant="outline" className="text-xs">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
                      <DialogHeader>
                        <DialogTitle>Template Preview: {template.template_name}</DialogTitle>
                      </DialogHeader>
                      <div className="border rounded-lg overflow-hidden">
                        <div 
                          dangerouslySetInnerHTML={{ 
                            __html: getTemplatePreview(template) 
                          }}
                          className="p-4 bg-white"
                        />
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Template: {template.template_name}</DialogTitle>
                      </DialogHeader>
                      <TemplateEditor 
                        template={template} 
                        onSave={saveTemplate}
                        saving={saving}
                      />
                    </DialogContent>
                  </Dialog>

                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => testTemplate(template)}
                    disabled={testing || !testEmail}
                  >
                    {testing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <TestTube className="w-4 h-4 mr-2" />
                    )}
                    Test Send
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

interface TemplateEditorProps {
  template: EmailTemplate;
  onSave: (template: EmailTemplate) => void;
  saving: boolean;
}

function TemplateEditor({ template, onSave, saving }: TemplateEditorProps) {
  const [editedTemplate, setEditedTemplate] = useState<EmailTemplate>(template);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="html" className="w-full">
        <TabsList>
          <TabsTrigger value="html">HTML Template</TabsTrigger>
          <TabsTrigger value="subject">Subject & Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="html" className="space-y-4">
          <div>
            <Label>HTML Content</Label>
            <Textarea
              value={editedTemplate.html_template}
              onChange={(e) => setEditedTemplate(prev => ({
                ...prev,
                html_template: e.target.value
              }))}
              className="min-h-[400px] font-mono text-sm"
              placeholder="Enter HTML template content..."
            />
          </div>
          
          <div>
            <Label>Text Fallback (Optional)</Label>
            <Textarea
              value={editedTemplate.text_template || ''}
              onChange={(e) => setEditedTemplate(prev => ({
                ...prev,
                text_template: e.target.value
              }))}
              className="min-h-[200px]"
              placeholder="Enter plain text version..."
            />
          </div>
        </TabsContent>
        
        <TabsContent value="subject" className="space-y-4">
          <div>
            <Label>Template Name</Label>
            <Input
              value={editedTemplate.template_name}
              onChange={(e) => setEditedTemplate(prev => ({
                ...prev,
                template_name: e.target.value
              }))}
            />
          </div>
          
          <div>
            <Label>Subject Template</Label>
            <Input
              value={editedTemplate.subject_template}
              onChange={(e) => setEditedTemplate(prev => ({
                ...prev,
                subject_template: e.target.value
              }))}
              placeholder="e.g., Welcome to {{company_name}}, {{user_name}}!"
            />
          </div>
          
          <div>
            <Label>Variables (comma-separated)</Label>
            <Input
              value={editedTemplate.variables.join(', ')}
              onChange={(e) => setEditedTemplate(prev => ({
                ...prev,
                variables: e.target.value.split(',').map(v => v.trim()).filter(Boolean)
              }))}
              placeholder="e.g., user_name, verification_code, amount"
            />
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="flex justify-end gap-2">
        <Button 
          onClick={() => onSave(editedTemplate)}
          disabled={saving}
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Template
            </>
          )}
        </Button>
      </div>
    </div>
  );
}