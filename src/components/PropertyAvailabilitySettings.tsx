import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface PropertyAvailabilitySettingsProps {
  formData: {
    has_custom_availability: boolean;
    inspection_duration_minutes: string;
    custom_availability_days: string[];
    custom_availability_start_time: string;
    custom_availability_end_time: string;
    allow_weekend_inspections: boolean;
  };
  onDataChange: (field: string, value: any) => void;
}

const DAYS_OF_WEEK = [
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
  { value: '0', label: 'Sunday' },
];

const DURATION_OPTIONS = [
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '1 hour' },
  { value: '90', label: '1.5 hours' },
  { value: '120', label: '2 hours' },
];

export const PropertyAvailabilitySettings = ({ formData, onDataChange }: PropertyAvailabilitySettingsProps) => {
  
  const handleDayToggle = (dayValue: string) => {
    const currentDays = formData.custom_availability_days;
    let newDays;
    
    if (currentDays.includes(dayValue)) {
      newDays = currentDays.filter(day => day !== dayValue);
    } else {
      newDays = [...currentDays, dayValue];
    }
    
    onDataChange('custom_availability_days', newDays);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Property Inspection Availability
        </CardTitle>
        <CardDescription>
          Set specific inspection availability for this property. If disabled, your general agent availability will be used.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable Custom Availability */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="custom-availability" className="text-sm font-medium">
              Custom Availability for This Property
            </Label>
            <p className="text-xs text-muted-foreground">
              Override your general availability settings for this specific property
            </p>
          </div>
          <Switch
            id="custom-availability"
            checked={formData.has_custom_availability}
            onCheckedChange={(checked) => onDataChange('has_custom_availability', checked)}
          />
        </div>

        {formData.has_custom_availability && (
          <>
            {/* Inspection Duration */}
            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Inspection Duration
              </Label>
              <Select 
                value={formData.inspection_duration_minutes} 
                onValueChange={(value) => onDataChange('inspection_duration_minutes', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select inspection duration" />
                </SelectTrigger>
                <SelectContent>
                  {DURATION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Available Days */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Available Days</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {DAYS_OF_WEEK.map((day) => (
                  <div key={day.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`day-${day.value}`}
                      checked={formData.custom_availability_days.includes(day.value)}
                      onCheckedChange={() => handleDayToggle(day.value)}
                    />
                    <Label 
                      htmlFor={`day-${day.value}`} 
                      className="text-sm font-normal cursor-pointer"
                    >
                      {day.label}
                    </Label>
                  </div>
                ))}
              </div>
              {formData.custom_availability_days.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.custom_availability_days.map((dayValue) => {
                    const day = DAYS_OF_WEEK.find(d => d.value === dayValue);
                    return (
                      <Badge key={dayValue} variant="secondary" className="text-xs">
                        {day?.label}
                      </Badge>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Available Hours */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-time" className="text-sm font-medium">
                  Start Time
                </Label>
                <Select 
                  value={formData.custom_availability_start_time} 
                  onValueChange={(value) => onDataChange('custom_availability_start_time', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Start time" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => {
                      const hour = i.toString().padStart(2, '0');
                      return (
                        <SelectItem key={`${hour}:00`} value={`${hour}:00`}>
                          {hour}:00
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-time" className="text-sm font-medium">
                  End Time
                </Label>
                <Select 
                  value={formData.custom_availability_end_time} 
                  onValueChange={(value) => onDataChange('custom_availability_end_time', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="End time" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => {
                      const hour = i.toString().padStart(2, '0');
                      return (
                        <SelectItem key={`${hour}:00`} value={`${hour}:00`}>
                          {hour}:00
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Weekend Inspections */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="weekend-inspections" className="text-sm font-medium">
                  Allow Weekend Inspections
                </Label>
                <p className="text-xs text-muted-foreground">
                  Enable Saturday and Sunday inspections for this property
                </p>
              </div>
              <Switch
                id="weekend-inspections"
                checked={formData.allow_weekend_inspections}
                onCheckedChange={(checked) => onDataChange('allow_weekend_inspections', checked)}
              />
            </div>

            {/* Info Alert */}
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                These settings will only apply to this specific property. Clients will see only the available times you've set here when booking inspections.
              </AlertDescription>
            </Alert>
          </>
        )}

        {!formData.has_custom_availability && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              This property will use your general agent availability settings. You can modify those in the Availability tab of your inspection dashboard.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};