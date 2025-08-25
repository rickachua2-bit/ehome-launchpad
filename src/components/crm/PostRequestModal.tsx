import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PostRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

export const PostRequestModal = ({ open, onClose, onSubmit }: PostRequestModalProps) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    property_type: "",
    listing_type: "",
    budget_min: "",
    budget_max: "",
    total_commission_amount: "",
    available_commission_percentage: "",
    max_participants: "3",
    priority_level: "medium",
    auto_approval_enabled: false,
    requirements_description: "",
    preferred_agent_criteria: ""
  });

  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title || !formData.description || !formData.location || 
        !formData.property_type || !formData.listing_type || 
        !formData.total_commission_amount || !formData.available_commission_percentage) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    if (parseFloat(formData.available_commission_percentage) > 100) {
      toast({
        title: "Validation Error",
        description: "Available commission percentage cannot exceed 100%",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      
      const submissionData = {
        ...formData,
        budget_min: formData.budget_min ? parseFloat(formData.budget_min) : null,
        budget_max: formData.budget_max ? parseFloat(formData.budget_max) : null,
        total_commission_amount: parseFloat(formData.total_commission_amount),
        available_commission_percentage: parseFloat(formData.available_commission_percentage),
        posting_agent_commission_percentage: 100 - parseFloat(formData.available_commission_percentage),
        max_participants: parseInt(formData.max_participants),
        tags: tags.length > 0 ? tags : null
      };

      await onSubmit(submissionData);
      
      // Reset form
      setFormData({
        title: "",
        description: "",
        location: "",
        property_type: "",
        listing_type: "",
        budget_min: "",
        budget_max: "",
        total_commission_amount: "",
        available_commission_percentage: "",
        max_participants: "3",
        priority_level: "medium",
        auto_approval_enabled: false,
        requirements_description: "",
        preferred_agent_criteria: ""
      });
      setTags([]);
      onClose();
    } catch (error) {
      console.error('Error submitting request:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 5) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Post Co-Broking Request</DialogTitle>
          <DialogDescription>
            Create a new co-broking opportunity for other agents to join
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Request Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="e.g., 3BR Apartment in Lekki - Need Sales Partner"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe the property and what kind of collaboration you're looking for..."
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="e.g., Lekki, Lagos"
                  required
                />
              </div>

              <div>
                <Label htmlFor="property_type">Property Type *</Label>
                <Select value={formData.property_type} onValueChange={(value) => setFormData({...formData, property_type: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="house">House</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="land">Land</SelectItem>
                    <SelectItem value="duplex">Duplex</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="listing_type">Listing Type *</Label>
              <Select value={formData.listing_type} onValueChange={(value) => setFormData({...formData, listing_type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select listing type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">For Sale</SelectItem>
                  <SelectItem value="rent">For Rent</SelectItem>
                  <SelectItem value="lease">For Lease</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Budget Range */}
          <div className="space-y-4">
            <Label>Budget Range</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="budget_min">Minimum (₦)</Label>
                <Input
                  id="budget_min"
                  type="number"
                  value={formData.budget_min}
                  onChange={(e) => setFormData({...formData, budget_min: e.target.value})}
                  placeholder="e.g., 5000000"
                />
              </div>
              <div>
                <Label htmlFor="budget_max">Maximum (₦)</Label>
                <Input
                  id="budget_max"
                  type="number"
                  value={formData.budget_max}
                  onChange={(e) => setFormData({...formData, budget_max: e.target.value})}
                  placeholder="e.g., 10000000"
                />
              </div>
            </div>
          </div>

          {/* Commission Details */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="total_commission_amount">Total Commission Amount (₦) *</Label>
              <Input
                id="total_commission_amount"
                type="number"
                value={formData.total_commission_amount}
                onChange={(e) => setFormData({...formData, total_commission_amount: e.target.value})}
                placeholder="e.g., 500000"
                required
              />
            </div>

            <div>
              <Label htmlFor="available_commission_percentage">Available Commission % *</Label>
              <Input
                id="available_commission_percentage"
                type="number"
                min="1"
                max="100"
                value={formData.available_commission_percentage}
                onChange={(e) => setFormData({...formData, available_commission_percentage: e.target.value})}
                placeholder="e.g., 40"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Percentage of total commission available for collaborating agents
              </p>
            </div>
          </div>

          {/* Collaboration Settings */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="max_participants">Max Participants</Label>
                <Select value={formData.max_participants} onValueChange={(value) => setFormData({...formData, max_participants: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Agent</SelectItem>
                    <SelectItem value="2">2 Agents</SelectItem>
                    <SelectItem value="3">3 Agents</SelectItem>
                    <SelectItem value="4">4 Agents</SelectItem>
                    <SelectItem value="5">5 Agents</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority_level">Priority Level</Label>
                <Select value={formData.priority_level} onValueChange={(value) => setFormData({...formData, priority_level: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="auto_approval"
                checked={formData.auto_approval_enabled}
                onCheckedChange={(checked) => setFormData({...formData, auto_approval_enabled: checked})}
              />
              <Label htmlFor="auto_approval">Enable Auto-Approval</Label>
              <p className="text-xs text-muted-foreground">
                Automatically approve qualified applications
              </p>
            </div>
          </div>

          {/* Additional Requirements */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="requirements_description">Requirements Description</Label>
              <Textarea
                id="requirements_description"
                value={formData.requirements_description}
                onChange={(e) => setFormData({...formData, requirements_description: e.target.value})}
                placeholder="Describe any specific requirements or expectations..."
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="preferred_agent_criteria">Preferred Agent Criteria</Label>
              <Textarea
                id="preferred_agent_criteria"
                value={formData.preferred_agent_criteria}
                onChange={(e) => setFormData({...formData, preferred_agent_criteria: e.target.value})}
                placeholder="Describe the type of agent you're looking for..."
                rows={2}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags (Optional)</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" variant="outline" onClick={addTag}>
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Posting..." : "Post Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};