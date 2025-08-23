import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CalendarIcon, Clock, Plus, Trash2, Ban } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAgentAvailability } from '@/hooks/useAgentAvailability';

const DAYS_OF_WEEK = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' }
];

export const AgentAvailabilityManager = () => {
  const {
    availability,
    blockedSlots,
    customSlots,
    loading,
    setWeeklyAvailability,
    removeWeeklyAvailability,
    blockSlot,
    removeBlockedSlot,
    addCustomSlot,
    removeCustomSlot
  } = useAgentAvailability();

  const [selectedDay, setSelectedDay] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [blockDate, setBlockDate] = useState<Date>();
  const [blockStartTime, setBlockStartTime] = useState('09:00');
  const [blockEndTime, setBlockEndTime] = useState('10:00');
  const [blockReason, setBlockReason] = useState('');
  const [isFullDay, setIsFullDay] = useState(false);
  const [customDate, setCustomDate] = useState<Date>();
  const [customStartTime, setCustomStartTime] = useState('09:00');
  const [customEndTime, setCustomEndTime] = useState('10:00');
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [customDialogOpen, setCustomDialogOpen] = useState(false);

  const getAvailabilityForDay = (dayOfWeek: number) => {
    return availability.find(a => a.day_of_week === dayOfWeek);
  };

  const handleSetAvailability = () => {
    setWeeklyAvailability(selectedDay, startTime, endTime);
  };

  const handleBlockSlot = () => {
    if (!blockDate) return;
    
    const dateStr = format(blockDate, 'yyyy-MM-dd');
    blockSlot(
      dateStr,
      isFullDay ? undefined : blockStartTime,
      isFullDay ? undefined : blockEndTime,
      blockReason || undefined,
      isFullDay
    );
    
    setBlockDialogOpen(false);
    setBlockDate(undefined);
    setBlockReason('');
    setIsFullDay(false);
  };

  const handleAddCustomSlot = () => {
    if (!customDate) return;
    
    const dateStr = format(customDate, 'yyyy-MM-dd');
    addCustomSlot(dateStr, customStartTime, customEndTime);
    
    setCustomDialogOpen(false);
    setCustomDate(undefined);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="weekly" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="weekly">Weekly Schedule</TabsTrigger>
          <TabsTrigger value="blocked">Blocked Times</TabsTrigger>
          <TabsTrigger value="custom">Custom Slots</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Set Weekly Availability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label>Day of Week</Label>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  >
                    {DAYS_OF_WEEK.map(day => (
                      <option key={day.value} value={day.value}>
                        {day.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Start Time</Label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <Label>End Time</Label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSetAvailability} disabled={loading}>
                    Set Availability
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current Weekly Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {DAYS_OF_WEEK.map(day => {
                  const dayAvailability = getAvailabilityForDay(day.value);
                  return (
                    <div key={day.value} className="flex items-center justify-between p-3 border rounded-lg">
                      <span className="font-medium">{day.label}</span>
                      {dayAvailability ? (
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary">
                            {dayAvailability.start_time} - {dayAvailability.end_time}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeWeeklyAvailability(day.value)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Badge variant="outline">Not Available</Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blocked" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Ban className="h-5 w-5" />
                Blocked Time Slots
              </CardTitle>
              <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Block Time
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Block Time Slot</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !blockDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {blockDate ? format(blockDate, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={blockDate}
                            onSelect={setBlockDate}
                            initialFocus
                            className="pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="full-day"
                        checked={isFullDay}
                        onCheckedChange={setIsFullDay}
                      />
                      <Label htmlFor="full-day">Block entire day</Label>
                    </div>

                    {!isFullDay && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Start Time</Label>
                          <Input
                            type="time"
                            value={blockStartTime}
                            onChange={(e) => setBlockStartTime(e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>End Time</Label>
                          <Input
                            type="time"
                            value={blockEndTime}
                            onChange={(e) => setBlockEndTime(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <Label>Reason (optional)</Label>
                      <Textarea
                        value={blockReason}
                        onChange={(e) => setBlockReason(e.target.value)}
                        placeholder="e.g., Personal appointment, Holiday"
                      />
                    </div>

                    <Button onClick={handleBlockSlot} className="w-full">
                      Block Time Slot
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {blockedSlots.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No blocked time slots</p>
                ) : (
                  blockedSlots.map(slot => (
                    <div key={slot.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">
                          {format(new Date(slot.blocked_date), 'PPP')}
                        </div>
                        {slot.is_full_day ? (
                          <Badge variant="destructive">Full Day</Badge>
                        ) : (
                          <Badge variant="secondary">
                            {slot.start_time} - {slot.end_time}
                          </Badge>
                        )}
                        {slot.reason && (
                          <p className="text-sm text-muted-foreground">{slot.reason}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeBlockedSlot(slot.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="custom" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Custom Availability Slots
              </CardTitle>
              <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Custom Slot
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Custom Availability</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !customDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {customDate ? format(customDate, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={customDate}
                            onSelect={setCustomDate}
                            initialFocus
                            className="pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Start Time</Label>
                        <Input
                          type="time"
                          value={customStartTime}
                          onChange={(e) => setCustomStartTime(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>End Time</Label>
                        <Input
                          type="time"
                          value={customEndTime}
                          onChange={(e) => setCustomEndTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button onClick={handleAddCustomSlot} className="w-full">
                      Add Custom Availability
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {customSlots.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No custom availability slots</p>
                ) : (
                  customSlots.map(slot => (
                    <div key={slot.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">
                          {format(new Date(slot.available_date), 'PPP')}
                        </div>
                        <Badge variant="secondary">
                          {slot.start_time} - {slot.end_time}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCustomSlot(slot.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};