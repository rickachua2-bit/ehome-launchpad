import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Upload, Loader2 } from "lucide-react";
import { useCustomAuth } from "@/hooks/useCustomAuth";

interface ClaimFormData {
  policyId: string;
  incidentDate: string;
  incidentType: string;
  claimAmount: number;
  description: string;
}

interface ClaimSubmissionFormProps {
  onSuccess?: () => void;
}

export const ClaimSubmissionForm = ({ onSuccess }: ClaimSubmissionFormProps) => {
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<ClaimFormData>();
  const [isLoading, setIsLoading] = useState(false);
  const [documents, setDocuments] = useState<File[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const { toast } = useToast();
  const { user } = useCustomAuth();

  // Fetch user policies
  useState(() => {
    const fetchPolicies = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('user_insurance_policies')
        .select('id, policy_number, insurance_plans(name)')
        .eq('user_id', user.id)
        .eq('status', 'active');
      setPolicies(data || []);
    };
    fetchPolicies();
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  const onSubmit = async (data: ClaimFormData) => {
    if (!user) {
      toast({ title: "Error", description: "Please log in to submit a claim", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      // Upload documents to storage
      const documentUrls: string[] = [];
      for (const file of documents) {
        const fileName = `${user.id}/${Date.now()}_${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('insurance-documents')
          .upload(fileName, file);

        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('insurance-documents')
          .getPublicUrl(fileName);
        
        documentUrls.push(publicUrl);
      }

      // Submit claim via edge function
      const { data: claimData, error: claimError } = await supabase.functions.invoke('insurance-process-claim', {
        body: {
          policyId: data.policyId,
          incidentDate: data.incidentDate,
          incidentType: data.incidentType,
          claimAmount: data.claimAmount,
          description: data.description,
          documentUrls,
          userId: user.id
        }
      });

      if (claimError) throw claimError;

      toast({
        title: "Claim Submitted Successfully",
        description: `Your claim #${claimData.claimNumber} has been submitted and is under review.`,
      });

      reset();
      setDocuments([]);
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit claim. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="policyId">Insurance Policy *</Label>
        <Select onValueChange={(value) => setValue('policyId', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select your policy" />
          </SelectTrigger>
          <SelectContent>
            {policies.map((policy) => (
              <SelectItem key={policy.id} value={policy.id}>
                {policy.policy_number} - {policy.insurance_plans?.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="incidentDate">Incident Date *</Label>
        <Input
          id="incidentDate"
          type="date"
          {...register("incidentDate", { required: "Incident date is required" })}
          max={new Date().toISOString().split('T')[0]}
        />
        {errors.incidentDate && (
          <p className="text-sm text-destructive">{errors.incidentDate.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="incidentType">Incident Type *</Label>
        <Select onValueChange={(value) => setValue('incidentType', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select incident type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="fire">Fire Damage</SelectItem>
            <SelectItem value="flood">Flood Damage</SelectItem>
            <SelectItem value="theft">Theft/Burglary</SelectItem>
            <SelectItem value="structural">Structural Damage</SelectItem>
            <SelectItem value="vandalism">Vandalism</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="claimAmount">Claim Amount (₦) *</Label>
        <Input
          id="claimAmount"
          type="number"
          placeholder="Enter estimated claim amount"
          {...register("claimAmount", { 
            required: "Claim amount is required",
            min: { value: 1000, message: "Minimum claim amount is ₦1,000" }
          })}
        />
        {errors.claimAmount && (
          <p className="text-sm text-destructive">{errors.claimAmount.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Incident Description *</Label>
        <Textarea
          id="description"
          placeholder="Provide detailed description of the incident"
          rows={5}
          {...register("description", { 
            required: "Description is required",
            minLength: { value: 50, message: "Please provide at least 50 characters" }
          })}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="documents">Supporting Documents</Label>
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
          <Input
            id="documents"
            type="file"
            multiple
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <Label htmlFor="documents" className="cursor-pointer">
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              Click to upload photos, videos, or documents
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supported: JPG, PNG, PDF (max 10MB each)
            </p>
          </Label>
          {documents.length > 0 && (
            <div className="mt-4 text-sm text-foreground">
              {documents.length} file(s) selected
            </div>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Claim"
        )}
      </Button>
    </form>
  );
};
