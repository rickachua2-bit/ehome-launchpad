import { useState, useEffect } from 'react';
import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';
import { usePermissions } from '@/hooks/usePermissions';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserPlus, Shield, ShieldAlert, Eye, Settings } from 'lucide-react';

interface Admin {
  id: string;
  user_id: string;
  email?: string;
  full_name: string;
  primary_role: string;
  is_verified: boolean;
  is_active: boolean;
  last_login_at: string;
  created_at: string;
}

export const AdminManagement = () => {
  const { user } = useAuthWithOTP();
  const { isSuperAdmin } = usePermissions();
  const { toast } = useToast();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [createLoading, setCreateLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    email: '',
    full_name: '',
    role: '',
    password: ''
  });

  const adminRoles = [
    { value: 'finance_admin', label: 'Finance Admin', description: 'Manages payments, escrow, wallets, commissions' },
    { value: 'property_admin', label: 'Property Admin', description: 'Manages properties, agents, developers, inspections' },
    { value: 'support_admin', label: 'Support Admin', description: 'Handles disputes, notifications, customer support' },
    { value: 'content_admin', label: 'Content Admin', description: 'Manages blog posts, FAQs, marketing content' },
    { value: 'sub_admin', label: 'Sub Admin', description: 'Limited administrative access' }
  ];

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-red-500 text-white';
      case 'finance_admin': return 'bg-green-500 text-white';
      case 'property_admin': return 'bg-blue-500 text-white';
      case 'support_admin': return 'bg-orange-500 text-white';
      case 'content_admin': return 'bg-purple-500 text-white';
      case 'sub_admin': return 'bg-gray-500 text-white';
      default: return 'bg-gray-400 text-white';
    }
  };

  const formatRoleName = (role: string) => {
    return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('primary_role', ['super_admin', 'sub_admin', 'finance_admin', 'property_admin', 'support_admin', 'content_admin'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAdmins(data || []);
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch admin users',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const createAdmin = async () => {
    if (!newAdmin.email || !newAdmin.full_name || !newAdmin.role || !newAdmin.password) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    setCreateLoading(true);
    try {
      // Create the user account
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: newAdmin.email,
        password: newAdmin.password,
        email_confirm: true,
        user_metadata: {
          full_name: newAdmin.full_name,
          role: newAdmin.role
        }
      });

      if (authError) throw authError;

      if (authData.user) {
        // Update the profile
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            full_name: newAdmin.full_name,
            primary_role: newAdmin.role as any,
            is_verified: true
          })
          .eq('user_id', authData.user.id);

        if (profileError) throw profileError;

        // Assign the role
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: authData.user.id,
            role: newAdmin.role as any,
            is_active: true
          });

        if (roleError) throw roleError;

        // Log the action
        await supabase.rpc('log_admin_action', {
          _admin_user_id: user?.id,
          _action_type: 'create_admin',
          _module_name: 'users',
          _target_id: authData.user.id,
          _target_type: 'user',
          _action_details: {
            admin_role: newAdmin.role,
            admin_email: newAdmin.email
          }
        });

        toast({
          title: 'Admin Created',
          description: `New ${formatRoleName(newAdmin.role)} created: ${newAdmin.email}`,
        });

        setNewAdmin({ email: '', full_name: '', role: '', password: '' });
        setShowCreateDialog(false);
        fetchAdmins();
      }
    } catch (error: any) {
      console.error('Error creating admin:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create admin user',
        variant: 'destructive'
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const toggleAdminStatus = async (adminId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('user_id', adminId);

      if (error) throw error;

      // Log the action
      await supabase.rpc('log_admin_action', {
        _admin_user_id: user?.id,
        _action_type: currentStatus ? 'suspend_admin' : 'activate_admin',
        _module_name: 'users',
        _target_id: adminId,
        _target_type: 'user'
      });

      toast({
        title: 'Status Updated',
        description: `Admin has been ${!currentStatus ? 'activated' : 'suspended'}`,
      });

      fetchAdmins();
    } catch (error) {
      console.error('Error updating admin status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update admin status',
        variant: 'destructive'
      });
    }
  };

  if (!isSuperAdmin) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center text-muted-foreground">
            <ShieldAlert className="w-8 h-8 mr-3" />
            <span>Access Denied: You do not have permission to manage administrators.</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Admin Management
              </CardTitle>
              <CardDescription>
                Create and manage administrator accounts with role-based permissions
              </CardDescription>
            </div>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Admin
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Administrator</DialogTitle>
                  <DialogDescription>
                    Create a new admin user with specific role permissions.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={newAdmin.email}
                      onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                      className="col-span-3"
                      placeholder="admin@ehomes.com"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="full_name" className="text-right">
                      Full Name
                    </Label>
                    <Input
                      id="full_name"
                      value={newAdmin.full_name}
                      onChange={(e) => setNewAdmin({ ...newAdmin, full_name: e.target.value })}
                      className="col-span-3"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="password" className="text-right">
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={newAdmin.password}
                      onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                      className="col-span-3"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="role" className="text-right">
                      Role
                    </Label>
                    <div className="col-span-3">
                      <Select value={newAdmin.role} onValueChange={(value) => setNewAdmin({ ...newAdmin, role: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select admin role" />
                        </SelectTrigger>
                        <SelectContent>
                          {adminRoles.map((role) => (
                            <SelectItem key={role.value} value={role.value}>
                              <div>
                                <div className="font-medium">{role.label}</div>
                                <div className="text-sm text-muted-foreground">{role.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={createAdmin}
                    disabled={createLoading}
                  >
                    {createLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Admin
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="ml-2">Loading administrators...</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                 {admins.map((admin) => (
                  <TableRow key={admin.user_id}>
                    <TableCell className="font-medium">{admin.full_name}</TableCell>
                    <TableCell>{admin.user_id.slice(0, 8)}... (Contact via platform)</TableCell>
                    <TableCell>
                      <Badge className={getRoleBadgeColor(admin.primary_role)}>
                        {formatRoleName(admin.primary_role)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={admin.is_active ? 'default' : 'destructive'}>
                        {admin.is_active ? 'Active' : 'Suspended'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {admin.last_login_at 
                        ? new Date(admin.last_login_at).toLocaleDateString()
                        : 'Never'
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleAdminStatus(admin.user_id, admin.is_active)}
                          disabled={admin.user_id === user?.id}
                        >
                          {admin.is_active ? 'Suspend' : 'Activate'}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};