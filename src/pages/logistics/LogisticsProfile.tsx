import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { User, Building, MapPin, Phone, Mail, Star } from "lucide-react";

export default function LogisticsProfile() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your logistics provider profile</p>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <Star className="h-3 w-3 mr-1" />
          Tier 1 Provider
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name</Label>
              <Input id="company-name" placeholder="Your logistics company name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-person">Contact Person</Label>
              <Input id="contact-person" placeholder="Primary contact name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="company@example.com" className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="phone" type="tel" placeholder="+234 800 000 0000" className="pl-10" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Business Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="business-address">Business Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="business-address" placeholder="Full business address" className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-areas">Service Areas</Label>
              <Input id="service-areas" placeholder="Lagos, Abuja, Port Harcourt" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="operating-hours">Operating Hours</Label>
              <Input id="operating-hours" placeholder="e.g., Mon-Fri: 8AM-6PM" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Business Description</Label>
              <Input id="description" placeholder="Brief description of your services" />
            </div>
          </CardContent>
        </Card>

        {/* Tier Information */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-green-600" />
              Tier 1 Status & Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <h4 className="font-medium">Current Tier</h4>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  Tier 1 - Basic
                </Badge>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Vehicle Limit</h4>
                <p className="text-2xl font-bold text-green-600">2</p>
                <p className="text-sm text-muted-foreground">vehicles allowed</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Commission Rate</h4>
                <p className="text-2xl font-bold text-blue-600">15%</p>
                <p className="text-sm text-muted-foreground">per completed job</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button size="lg">
          Save Profile Changes
        </Button>
      </div>
    </div>
  );
}