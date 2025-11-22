import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scale, FileText, History, ArrowRight, Shield, Quote } from "lucide-react";
import { useNavigate } from "react-router-dom";

const UserLegalServices = () => {
  const navigate = useNavigate();

  const services = [
    {
      title: "Request Service",
      description: "Submit new verification or preparation requests with transparent pricing",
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
        <p className="text-muted-foreground">Professional legal document services with transparent pricing</p>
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

      {/* Pricing Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <Shield className="h-5 w-5" />
              Document Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Single Document</span>
                <span className="font-bold text-blue-700">₦25,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Up to 3 Documents</span>
                <span className="font-bold text-blue-700">₦50,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">More than 3 Documents</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded flex items-center gap-1">
                  <Quote className="w-3 h-3" />
                  Custom Quote
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Verify authenticity, legal compliance, and get certified verification reports.
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-700">
              <FileText className="h-5 w-5" />
              Document Preparation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Single Document</span>
                <span className="font-bold text-emerald-700">3% + ₦20,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Up to 3 Documents</span>
                <span className="font-bold text-emerald-700">3% + ₦50,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">More than 3 Documents</span>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded flex items-center gap-1">
                  <Quote className="w-3 h-3" />
                  Custom Quote
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Professional drafting of tenancy agreements, deeds, contracts, and more. Pricing is 3% of document value plus base fee.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            Why Choose Our Legal Services?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold mb-2 text-blue-700">Transparent Pricing</h4>
              <p className="text-sm text-muted-foreground">
                Fixed rates for single and multiple documents. Custom quotes for bulk requests with no hidden fees.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-emerald-700">Fast Turnaround</h4>
              <p className="text-sm text-muted-foreground">
                Quick processing times - from 24 hours for urgent requests to 72 hours for standard services.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-purple-700">Expert Legal Team</h4>
              <p className="text-sm text-muted-foreground">
                Licensed lawyers and legal experts ensuring compliance and professional quality.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserLegalServices;