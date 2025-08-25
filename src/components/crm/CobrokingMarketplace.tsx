import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter, TrendingUp, Users, HandCoins, Award } from "lucide-react";
import { useCobrokingMarketplace } from "@/hooks/useCobrokingMarketplace";
import { MarketplaceRequestCard } from "./MarketplaceRequestCard";
import { PostRequestModal } from "./PostRequestModal";
import { ApplicationModal } from "./ApplicationModal";

export const CobrokingMarketplace = () => {
  const {
    requests,
    analytics,
    createRequest,
    applyToRequest,
    approveApplication,
    declineApplication,
    loading
  } = useCobrokingMarketplace();

  const [showPostModal, setShowPostModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [propertyTypeFilter, setPropertyTypeFilter] = useState("");
  const [commissionFilter, setCommissionFilter] = useState("");

  const filteredRequests = requests.filter((request) => {
    const matchesSearch = !searchTerm || 
      request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = !locationFilter || locationFilter === "all" ||
      request.location.toLowerCase().includes(locationFilter.toLowerCase());
    
    const matchesPropertyType = !propertyTypeFilter || propertyTypeFilter === "all" ||
      request.property_type === propertyTypeFilter;
    
    const matchesCommission = !commissionFilter || commissionFilter === "all" ||
      request.available_commission_percentage >= parseFloat(commissionFilter);

    return matchesSearch && matchesLocation && matchesPropertyType && matchesCommission;
  });

  const handleApplyToRequest = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      setSelectedRequest(request);
      setShowApplicationModal(true);
    }
  };

  const handleSubmitApplication = async (applicationData: any) => {
    if (selectedRequest) {
      await applyToRequest(selectedRequest.id, applicationData);
      setShowApplicationModal(false);
      setSelectedRequest(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Analytics */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Co-Broking Marketplace</h1>
          <p className="text-muted-foreground">
            Collaborate with other agents and earn more commissions
          </p>
        </div>
        <Button onClick={() => setShowPostModal(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Post Request
        </Button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <div className="text-sm font-medium">Requests Posted</div>
            </div>
            <div className="text-2xl font-bold">{analytics?.total_requests_posted || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <div className="text-sm font-medium">Deals Joined</div>
            </div>
            <div className="text-2xl font-bold">{analytics?.total_deals_joined || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <HandCoins className="h-4 w-4 text-primary" />
              <div className="text-sm font-medium">Total Earnings</div>
            </div>
            <div className="text-2xl font-bold">₦{analytics?.total_marketplace_earnings?.toLocaleString() || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-primary" />
              <div className="text-sm font-medium">Success Rate</div>
            </div>
            <div className="text-2xl font-bold">{((analytics?.success_rate || 0) * 100).toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search requests..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            <SelectItem value="lagos">Lagos</SelectItem>
            <SelectItem value="abuja">Abuja</SelectItem>
            <SelectItem value="port harcourt">Port Harcourt</SelectItem>
            <SelectItem value="kano">Kano</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={propertyTypeFilter} onValueChange={setPropertyTypeFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Property Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="apartment">Apartment</SelectItem>
            <SelectItem value="house">House</SelectItem>
            <SelectItem value="commercial">Commercial</SelectItem>
            <SelectItem value="land">Land</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={commissionFilter} onValueChange={setCommissionFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Min Commission %" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Commission</SelectItem>
            <SelectItem value="5">5%+</SelectItem>
            <SelectItem value="10">10%+</SelectItem>
            <SelectItem value="15">15%+</SelectItem>
            <SelectItem value="20">20%+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Request List */}
      <div className="space-y-4">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-muted-foreground">
                No co-broking requests found matching your criteria.
              </div>
              <Button 
                onClick={() => setShowPostModal(true)} 
                className="mt-4"
                variant="outline"
              >
                Post the first request
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRequests.map((request) => (
              <MarketplaceRequestCard
                key={request.id}
                request={request}
                onApply={handleApplyToRequest}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <PostRequestModal
        open={showPostModal}
        onClose={() => setShowPostModal(false)}
        onSubmit={async (data) => { await createRequest(data); }}
      />

      <ApplicationModal
        open={showApplicationModal}
        onClose={() => {
          setShowApplicationModal(false);
          setSelectedRequest(null);
        }}
        request={selectedRequest}
        onSubmit={handleSubmitApplication}
      />
    </div>
  );
};