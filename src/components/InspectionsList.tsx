import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User,
  Phone,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Inspection {
  id: string;
  propertyTitle: string;
  propertyLocation: string;
  clientName: string;
  clientPhone: string;
  clientAvatar?: string;
  scheduledDate: Date;
  inspectionFee: number;
  paymentStatus: "paid" | "pending" | "overdue";
  status: "scheduled" | "completed" | "cancelled" | "in_progress";
}

interface InspectionsListProps {
  inspections?: Inspection[];
  onApprove?: (inspection: Inspection) => void;
  onReject?: (inspection: Inspection) => void;
  onContact?: (inspection: Inspection) => void;
}

const mockInspections: Inspection[] = [
  {
    id: "1",
    propertyTitle: "Luxury 3-Bedroom Apartment",
    propertyLocation: "Victoria Island, Lagos",
    clientName: "John Doe",
    clientPhone: "+234 801 234 5678",
    scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    inspectionFee: 15000,
    paymentStatus: "paid",
    status: "scheduled"
  },
  {
    id: "2",
    propertyTitle: "Modern 4-Bedroom Duplex",
    propertyLocation: "Lekki Phase 1, Lagos", 
    clientName: "Sarah Johnson",
    clientPhone: "+234 802 345 6789",
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
    inspectionFee: 20000,
    paymentStatus: "pending",
    status: "scheduled"
  },
  {
    id: "3",
    propertyTitle: "Executive 2-Bedroom Flat",
    propertyLocation: "Ikeja GRA, Lagos",
    clientName: "Michael Chen",
    clientPhone: "+234 803 456 7890",
    scheduledDate: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    inspectionFee: 12000,
    paymentStatus: "paid",
    status: "completed"
  }
];

export const InspectionsList = ({ 
  inspections = mockInspections,
  onApprove,
  onReject,
  onContact 
}: InspectionsListProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      scheduled: "bg-blue-100 text-blue-800 border-blue-200",
      completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
      in_progress: "bg-yellow-100 text-yellow-800 border-yellow-200"
    };
    
    return (
      <Badge variant="outline" className={cn("text-xs", variants[status as keyof typeof variants])}>
        {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants = {
      paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      overdue: "bg-red-100 text-red-800 border-red-200"
    };
    
    const icons = {
      paid: <CheckCircle className="h-3 w-3 mr-1" />,
      pending: <Clock className="h-3 w-3 mr-1" />,
      overdue: <AlertCircle className="h-3 w-3 mr-1" />
    };
    
    return (
      <Badge variant="outline" className={cn("text-xs", variants[status as keyof typeof variants])}>
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Calendar className="h-4 w-4 text-blue-600" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-emerald-600" />;
      case "cancelled":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <Calendar className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (inspections.length === 0) {
    return (
      <Card className="border-0 shadow-soft">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Calendar className="h-10 w-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No inspections scheduled</h3>
          <p className="text-muted-foreground max-w-sm">
            Property inspections will appear here when clients book them
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Upcoming Inspections
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {inspections.map((inspection) => (
            <Card 
              key={inspection.id}
              className="border border-muted/20 hover:border-primary/30 transition-all duration-200 hover:shadow-sm"
            >
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Client Info */}
                  <div className="flex items-center gap-3 flex-1">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={inspection.clientAvatar} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {inspection.clientName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{inspection.clientName}</h4>
                        {getStatusBadge(inspection.status)}
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span>{inspection.propertyTitle}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(inspection.scheduledDate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className="flex flex-col items-start lg:items-end gap-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-primary">
                        {formatCurrency(inspection.inspectionFee)}
                      </span>
                    </div>
                    {getPaymentStatusBadge(inspection.paymentStatus)}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 lg:flex-col">
                    {inspection.status === "scheduled" && (
                      <>
                        <Button 
                          onClick={() => onApprove?.(inspection)}
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          onClick={() => onReject?.(inspection)}
                          variant="outline"
                          size="sm"
                          className="hover:bg-red-50 hover:border-red-200 hover:text-red-600"
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Decline
                        </Button>
                      </>
                    )}
                    
                    <Button 
                      onClick={() => onContact?.(inspection)}
                      variant="ghost"
                      size="sm"
                      className="hover:bg-primary/5"
                    >
                      <Phone className="h-4 w-4 mr-1" />
                      Contact
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};