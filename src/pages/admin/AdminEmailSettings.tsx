import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminSMTPSettings } from "@/components/AdminSMTPSettings";
import { AdminEmailDeliveryLogs } from "@/components/AdminEmailDeliveryLogs";
import { AdminOTPSettings } from "@/components/AdminOTPSettings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Settings, FileText, Activity, Shield } from "lucide-react";

export default function AdminEmailSettings() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          <Mail className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Email & Security Management</h1>
          <p className="text-muted-foreground">
            Configure SMTP, OTP security, and monitor email delivery
          </p>
        </div>
      </div>

      <Tabs defaultValue="settings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            SMTP Settings
          </TabsTrigger>
          <TabsTrigger value="otp" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            OTP Security
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Delivery Logs
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-6">
          <AdminSMTPSettings />
        </TabsContent>

        <TabsContent value="otp" className="space-y-6">
          <AdminOTPSettings />
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
          <AdminEmailDeliveryLogs />
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Email Templates Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Signup Verification</h3>
                    <p className="text-sm text-muted-foreground">Welcome email with verification link</p>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
                
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Password Reset</h3>
                    <p className="text-sm text-muted-foreground">Password reset instructions</p>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
                
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Transaction Confirmation</h3>
                    <p className="text-sm text-muted-foreground">Payment and transaction receipts</p>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
                
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">OTP Verification</h3>
                    <p className="text-sm text-muted-foreground">One-time password emails</p>
                  </div>
                  <Badge variant="secondary">Template Ready</Badge>
                </div>
                
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">General Notifications</h3>
                    <p className="text-sm text-muted-foreground">System notifications and alerts</p>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium text-sm mb-2">Template Features:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• eHomes branding with emerald green theme</li>
                  <li>• Responsive HTML design for all devices</li>
                  <li>• Variable substitution (user_name, verification_link etc.)</li>
                  <li>• Fallback text versions included</li>
                  <li>• Company logo and contact information</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}