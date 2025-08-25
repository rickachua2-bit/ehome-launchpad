import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Calendar, Clock, MapPin, User, Phone, Mail } from 'lucide-react';

// Mock data for demo - in real app this would come from Supabase
const mockInspection = {
  id: '1',
  propertyTitle: '3BR Apartment in Lekki',
  clientName: 'John Doe',
  clientEmail: 'john.doe@email.com',
  clientPhone: '+234 803 123 4567',
  date: '2024-08-30',
  time: '10:00 AM',
  location: 'Lekki Phase 1, Lagos',
  status: 'confirmed' as 'confirmed' | 'pending' | 'completed' | 'cancelled',
  notes: 'Client is interested in viewing the master bedroom and kitchen facilities. They have requested to see the parking area as well.',
  propertyDetails: {
    price: '₦85,000,000',
    bedrooms: 3,
    bathrooms: 2,
    size: '1,200 sq ft'
  }
};

const InspectionDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [inspection, setInspection] = useState(mockInspection); // In real app, fetch from Supabase

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusUpdate = (newStatus: string) => {
    // In real app, update status in Supabase
    console.log('Updating status to:', newStatus);
    setInspection(prev => ({ ...prev, status: newStatus as any }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/2">
      <div className="container mx-auto p-4 lg:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gradient">Inspection Details</h1>
              <p className="text-muted-foreground">Manage your property inspection</p>
            </div>
          </div>
          
          <Badge className={`${getStatusColor(inspection.status)} text-sm px-3 py-1`}>
            {inspection.status}
          </Badge>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Information */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Property Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold">{inspection.propertyTitle}</h3>
                    <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{inspection.location}</span>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Price</p>
                      <p className="font-semibold">{inspection.propertyDetails.price}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Bedrooms</p>
                      <p className="font-semibold">{inspection.propertyDetails.bedrooms}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Bathrooms</p>
                      <p className="font-semibold">{inspection.propertyDetails.bathrooms}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Size</p>
                      <p className="font-semibold">{inspection.propertyDetails.size}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Client Information */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">{inspection.clientName}</h3>
                  </div>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Mail className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{inspection.clientEmail}</p>
                        <p className="text-sm text-muted-foreground">Email Address</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Phone className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{inspection.clientPhone}</p>
                        <p className="text-sm text-muted-foreground">Phone Number</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle>Notes & Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {inspection.notes}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Schedule Info */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle>Schedule</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Calendar className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{new Date(inspection.date).toLocaleDateString()}</p>
                    <p className="text-sm text-muted-foreground">Inspection Date</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{inspection.time}</p>
                    <p className="text-sm text-muted-foreground">Inspection Time</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {inspection.status === 'pending' && (
                  <Button 
                    className="w-full"
                    onClick={() => handleStatusUpdate('confirmed')}
                  >
                    Confirm Inspection
                  </Button>
                )}
                
                {inspection.status === 'confirmed' && (
                  <Button 
                    className="w-full"
                    onClick={() => handleStatusUpdate('completed')}
                  >
                    Mark as Completed
                  </Button>
                )}

                <Button variant="outline" className="w-full">
                  <Phone className="h-4 w-4 mr-2" />
                  Call Client
                </Button>
                
                <Button variant="outline" className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </Button>

                {inspection.status !== 'cancelled' && inspection.status !== 'completed' && (
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={() => handleStatusUpdate('cancelled')}
                  >
                    Cancel Inspection
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InspectionDetails;