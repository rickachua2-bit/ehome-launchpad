import { Badge } from "@/components/ui/badge";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { Shield, Crown, Building, User, Store } from "lucide-react";

export const RoleBadge = () => {
  const { user } = useCustomAuth();

  if (!user) return null;

  const getRoleDisplay = () => {
    switch (user.role) {
      case 'agent':
        return {
          label: 'Agent Dashboard',
          icon: Shield,
          variant: 'default' as const,
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'developer':
        return {
          label: 'Developer Dashboard',
          icon: Crown,
          variant: 'default' as const,
          className: 'bg-purple-100 text-purple-800 border-purple-200'
        };
      case 'end_user':
      case 'user':
        return {
          label: 'User Dashboard',
          icon: User,
          variant: 'secondary' as const,
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'super_admin':
        return {
          label: 'Super Admin',
          icon: Crown,
          variant: 'destructive' as const,
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'admin':
        return {
          label: 'Admin',
          icon: Shield,
          variant: 'destructive' as const,
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'vendor':
        return {
          label: 'Vendor Dashboard',
          icon: Store,
          variant: 'default' as const,
          className: 'bg-orange-100 text-orange-800 border-orange-200'
        };
      default:
        return {
          label: user.role.charAt(0).toUpperCase() + user.role.slice(1),
          icon: User,
          variant: 'outline' as const,
          className: ''
        };
    }
  };

  const roleInfo = getRoleDisplay();
  const Icon = roleInfo.icon;

  return (
    <Badge variant={roleInfo.variant} className={`px-3 py-1 ${roleInfo.className}`}>
      <Icon className="w-3 h-3 mr-1" />
      {roleInfo.label}
    </Badge>
  );
};