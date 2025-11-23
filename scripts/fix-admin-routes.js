// Helper script to convert admin routes to use AdminLayout
// This demonstrates the pattern - run replacements manually

const routePattern = `<AdminProtectedRoute allowedRoles={["super_admin"]}>
  <AdminLayout>
    <COMPONENT_NAME />
  </AdminLayout>
</AdminProtectedRoute>`;

const adminRoutes = [
  { path: "/admin/disputes", component: "DisputeManagementPanel" },
  { path: "/admin/logistics", component: "AdminLogistics" },
  { path: "/admin/logistics-kyc", component: "LogisticsKycTierReview" },
  { path: "/admin/agents", component: "AdminAgents" },
  { path: "/admin/roles", component: "AdminRoles" },
  { path: "/admin/properties", component: "AdminProperties" },
  { path: "/admin/properties/rent", component: "AdminPropertiesRent" },
  { path: "/admin/properties/sale", component: "AdminPropertiesSale" },
  { path: "/admin/properties/rent-to-own", component: "AdminPropertiesRentToOwn" },
  { path: "/admin/properties/pay-to-own", component: "AdminPropertiesPayToOwn" },
  { path: "/admin/properties/service", component: "AdminPropertiesService" },
  { path: "/admin/properties/pending", component: "AdminPropertiesPending" },
  { path: "/admin/properties/status", component: "AdminPropertiesStatus" },
  { path: "/admin/properties/flagged", component: "AdminPropertiesFlagged" },
  { path: "/admin/properties/duplicates", component: "AdminDuplicateProperties" },
  { path: "/admin/escrow", component: "AdminEscrow" },
  { path: "/admin/wallets", component: "AdminWallets" },
  { path: "/admin/commissions", component: "AdminCommissionSettings" },
  { path: "/admin/refunds", component: "AdminRefunds" },
  { path: "/admin/reports/finance", component: "AdminReportsFinance" },
  { path: "/admin/subscriptions/agents", component: "AdminSubscriptionsAgents" },
  { path: "/admin/subscriptions/developers", component: "AdminSubscriptionsDevelopers" },
  { path: "/admin/subscriptions/active", component: "AdminSubscriptionsActive" },
  { path: "/admin/pricing", component: "AdminPricing" },
  { path: "/admin/support/tickets", component: "AdminSupportTickets" },
  { path: "/admin/disputes/escalated", component: "AdminDisputesEscalated" },
  { path: "/admin/support/oversight", component: "AdminSupportOversight" },
  { path: "/admin/services/utilities", component: "AdminServicesUtilities" },
  { path: "/admin/services/insurance", component: "AdminServicesInsurance" },
  { path: "/admin/services/home", component: "AdminServicesHome" },
  { path: "/admin/services/logistics", component: "AdminServicesLogistics" },
  { path: "/admin/loyalty/points", component: "AdminLoyaltyPoints" },
  { path: "/admin/loyalty/cashback", component: "AdminLoyaltyCashback" },
  { path: "/admin/referrals", component: "AdminReferrals" },
  { path: "/admin/affiliates", component: "AdminAffiliates" },
  { path: "/admin/reports/revenue", component: "AdminReportsRevenue" },
  { path: "/admin/analytics/users", component: "AdminAnalyticsUsers" },
  { path: "/admin/audit/trail", component: "AdminAuditTrail" },
  { path: "/admin/audit/activity", component: "AdminAuditActivity" },
  { path: "/admin/audit/compliance", component: "AdminAuditCompliance" },
  { path: "/admin/profile", component: "AdminProfile" },
  { path: "/admin/notifications", component: "AdminNotifications" },
  { path: "/admin/messages", component: "AdminMessages" },
  { path: "/admin/email-settings", component: "AdminEmailSettings" }
];

// Generate the correct route structure
adminRoutes.forEach(route => {
  console.log(`
<Route path="${route.path}" element={
  <AdminProtectedRoute allowedRoles={["super_admin"]}>
    <AdminLayout>
      <${route.component} />
    </AdminLayout>
  </AdminProtectedRoute>
} />
  `.trim());
});
