import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scale, FileText, History, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const UserLegalServices = () => {
  const navigate = useNavigate();

  const services = [
    {
      title: "Request Service",
      description: "Submit new verification or preparation requests",
      icon: FileText,
      action: () => navigate('request'),
      color: "bg-blue-50 text-blue-600",
      hoverColor: "hover:bg-blue-100"
    },
    {
      title: "Legal History",
      description: "View and download all your past legal requests",
      icon: History,
      action: () => navigate('history'),
      color: "bg-emerald-50 text-emerald-600",
      hoverColor: "hover:bg-emerald-100"
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Legal Services</h1>
        <p className="text-muted-foreground">Legal document preparation and property verification</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <Card key={service.title} className={`cursor-pointer transition-all duration-200 ${service.hoverColor} border-2 hover:border-primary/20`} onClick={service.action}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${service.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">{service.title}</h3>
                    <p className="text-muted-foreground mb-4">{service.description}</p>
                    <div className="flex items-center text-primary font-medium">
                      <span>Access Service</span>
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            Legal Services Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Document Verification</h4>
              <p className="text-sm text-muted-foreground">
                Get your property documents verified by licensed lawyers. We verify authenticity, 
                legal compliance, and provide certified verification reports.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Document Preparation</h4>
              <p className="text-sm text-muted-foreground">
                Professional preparation of legal documents including tenancy agreements, 
                deeds of assignment, power of attorney, and other property-related documents.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserLegalServices;