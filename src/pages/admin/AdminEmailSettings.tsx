import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminEmailProviderSettings } from "@/components/AdminEmailProviderSettings";
import { AdminEmailDeliveryLogs } from "@/components/AdminEmailDeliveryLogs";
import AdminOTPSettingsManagement from "@/components/AdminOTPSettingsManagement";
import { AdminEmailTemplateManager } from "@/components/AdminEmailTemplateManager";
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
            Email Providers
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
          <AdminEmailProviderSettings />
        </TabsContent>

        <TabsContent value="otp" className="space-y-6">
          <AdminOTPSettingsManagement />
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
          <AdminEmailDeliveryLogs />
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <AdminEmailTemplateManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}