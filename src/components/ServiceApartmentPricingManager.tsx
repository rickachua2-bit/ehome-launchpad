import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon, Plus, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useDynamicPricing, PeakSeason } from "@/hooks/useDynamicPricing";
import { Property } from "@/hooks/useProperties";

interface ServiceApartmentPricingManagerProps {
  property: Property;
  onPricingUpdate?: () => void;
}

export const ServiceApartmentPricingManager: React.FC<ServiceApartmentPricingManagerProps> = ({
  property,
  onPricingUpdate
}) => {
  const [weekdayRate, setWeekdayRate] = useState(property.weekday_rate || property.service_apartment_details?.daily_rate || 0);
  const [weekendRate, setWeekendRate] = useState(property.weekend_rate || property.service_apartment_details?.daily_rate || 0);
  const [peakSeasons, setPeakSeasons] = useState<PeakSeason[]>([]);
  const [newPeakSeason, setNewPeakSeason] = useState<Omit<PeakSeason, 'id'>>({
    season_name: '',
    start_date: '',
    end_date: '',
    daily_rate: 0
  });
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { loading, managePeakSeasons, updatePropertyPricing } = useDynamicPricing();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(amount);
  };

  useEffect(() => {
    loadPeakSeasons();
  }, []);

  const loadPeakSeasons = async () => {
    const seasons = await managePeakSeasons.fetch(property.id);
    setPeakSeasons(seasons);
  };

  const handleUpdateBasicPricing = async () => {
    const success = await updatePropertyPricing(property.id, {
      weekday_rate: weekdayRate,
      weekend_rate: weekendRate
    });

    if (success && onPricingUpdate) {
      onPricingUpdate();
    }
  };

  const handleAddPeakSeason = async () => {
    if (!startDate || !endDate) return;

    const peakSeason = {
      ...newPeakSeason,
      start_date: format(startDate, 'yyyy-MM-dd'),
      end_date: format(endDate, 'yyyy-MM-dd')
    };

    const created = await managePeakSeasons.create(property.id, peakSeason);
    if (created) {
      setNewPeakSeason({
        season_name: '',
        start_date: '',
        end_date: '',
        daily_rate: 0
      });
      setStartDate(undefined);
      setEndDate(undefined);
      setIsDialogOpen(false);
      loadPeakSeasons();
    }
  };

  const handleDeletePeakSeason = async (id: string) => {
    const success = await managePeakSeasons.delete(id);
    if (success) {
      loadPeakSeasons();
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Dynamic Pricing Settings</CardTitle>
          <CardDescription>
            Set different rates for weekdays, weekends, and peak seasons to maximize your earnings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weekday-rate">Weekday Rate (Mon-Thu)</Label>
              <Input
                id="weekday-rate"
                type="number"
                value={weekdayRate}
                onChange={(e) => setWeekdayRate(Number(e.target.value))}
                placeholder="Enter weekday rate"
              />
              <p className="text-sm text-muted-foreground">
                Current: {formatCurrency(weekdayRate)}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="weekend-rate">Weekend Rate (Fri-Sun)</Label>
              <Input
                id="weekend-rate"
                type="number"
                value={weekendRate}
                onChange={(e) => setWeekendRate(Number(e.target.value))}
                placeholder="Enter weekend rate"
              />
              <p className="text-sm text-muted-foreground">
                Current: {formatCurrency(weekendRate)}
              </p>
            </div>
          </div>

          <Button 
            onClick={handleUpdateBasicPricing}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Updating..." : "Update Basic Rates"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Peak Season Rates</CardTitle>
            <CardDescription>
              Set special rates for holidays, events, or high-demand periods.
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Peak Season
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Peak Season</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="season-name">Season Name</Label>
                  <Input
                    id="season-name"
                    value={newPeakSeason.season_name}
                    onChange={(e) => setNewPeakSeason(prev => ({ ...prev, season_name: e.target.value }))}
                    placeholder="e.g., Christmas Holiday"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !startDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {startDate ? format(startDate, "PPP") : "Pick date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={startDate}
                          onSelect={setStartDate}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !endDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {endDate ? format(endDate, "PPP") : "Pick date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={endDate}
                          onSelect={setEndDate}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="peak-rate">Peak Season Rate</Label>
                  <Input
                    id="peak-rate"
                    type="number"
                    value={newPeakSeason.daily_rate}
                    onChange={(e) => setNewPeakSeason(prev => ({ ...prev, daily_rate: Number(e.target.value) }))}
                    placeholder="Enter peak season rate"
                  />
                </div>

                <Button 
                  onClick={handleAddPeakSeason}
                  disabled={loading || !newPeakSeason.season_name || !startDate || !endDate}
                  className="w-full"
                >
                  {loading ? "Adding..." : "Add Peak Season"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {peakSeasons.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No peak seasons configured. Add one to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {peakSeasons.map((season) => (
                <div key={season.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{season.season_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(season.start_date), "MMM d")} - {format(new Date(season.end_date), "MMM d, yyyy")}
                    </p>
                    <p className="text-sm font-medium text-primary">
                      {formatCurrency(season.daily_rate)}/night
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeletePeakSeason(season.id!)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};