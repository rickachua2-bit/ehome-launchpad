import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Phone } from 'lucide-react';
import { usePhoneCalling } from '@/hooks/usePhoneCalling';

interface PhoneCallInterfaceProps {
  propertyId?: string;
  leadId?: string;
}

export const PhoneCallInterface = ({ propertyId, leadId }: PhoneCallInterfaceProps) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const { makeCall, isCalling } = usePhoneCalling();

  const handleCall = async () => {
    if (!phoneNumber.trim()) return;

    try {
      await makeCall({
        to: phoneNumber,
        propertyId,
        leadId,
      });
      setPhoneNumber('');
    } catch (error) {
      // Error already handled by hook
    }
  };

  const formatPhoneNumber = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Phone className="h-5 w-5" />
          Make AI Phone Call
        </CardTitle>
        <CardDescription>
          Call any phone number with your AI agent
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="phoneNumber">Phone Number</Label>
          <Input
            id="phoneNumber"
            type="tel"
            placeholder="(555) 123-4567"
            value={phoneNumber}
            onChange={handlePhoneChange}
            maxLength={14}
          />
          <p className="text-xs text-muted-foreground">
            Enter a valid phone number with country code
          </p>
        </div>

        <Button 
          onClick={handleCall} 
          disabled={isCalling || !phoneNumber.trim()}
          className="w-full gap-2"
          size="lg"
        >
          <Phone className="h-4 w-4" />
          {isCalling ? 'Calling...' : 'Start AI Call'}
        </Button>

        <div className="pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            <strong>How it works:</strong>
          </p>
          <ul className="text-sm text-muted-foreground space-y-1 mt-2 list-disc list-inside">
            <li>Your AI agent will call the number</li>
            <li>The conversation is powered by ElevenLabs</li>
            <li>Full transcript is saved automatically</li>
            <li>Lead qualification data is captured</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
