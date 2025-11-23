import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Users, 
  Search, 
  Filter, 
  MoreHorizontal, 
  UserCheck, 
  UserX, 
  Shield,
  AlertTriangle,
  Loader2,
  Edit3,
  Trash2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCustomAuth } from "@/hooks/useCustomAuth";

interface User {
  id: string;
  user_id: string;
  full_name: string;
  phone?: string;
  primary_role: string;
  is_active: boolean;
  created_at: string;
  last_login_at?: string;
  is_verified: boolean;
}

interface UserStats {
  totalUsers: number;
  pendingVerification: number;
  suspended: number;
  activeToday: number;
}

interface AdminUserManagementProps {
  allowedRoles?: string[];
  title?: string;
  description?: string;
}

export function AdminUserManagement({ 
  allowedRoles, 
  title = "User Management",
  description = "Manage all users, verify accounts, and handle suspensions"
}: AdminUserManagementProps = {}) {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    pendingVerification: 0,
    suspended: 0,
    activeToday: 0
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    full_name: "",
    phone: "",
    role: ""
  });
  const { toast } = useToast();
  const { user } = useCustomAuth();

  // Fetch users from Supabase
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Query from 'users' table instead of 'profiles' since custom auth uses 'users'
      let query = supabase
        .from('users')
        .select('id, name, email, phone, role, is_verified, is_active, created_at, updated_at');
      
      // Apply role filter if provided
      if (allowedRoles && allowedRoles.length > 0) {
        query = query.in('role', allowedRoles);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      
      // Map users data to match User interface
      const usersData = (data || []).map(u => ({
        id: u.id,
        user_id: u.id,
        full_name: u.name || u.email,
        phone: u.phone,
        primary_role: u.role,
        is_active: u.is_active,
        is_verified: u.is_verified,
        created_at: u.created_at,
        last_login_at: undefined
      }));
      setUsers(usersData);
      
      // Calculate stats
      const totalUsers = usersData.length;
      const pendingVerification = usersData.filter(u => !u.is_verified).length;
      const suspended = usersData.filter(u => !u.is_active).length;
      const activeToday = usersData.filter(u => {
        if (!u.last_login_at) return false;
        const lastLogin = new Date(u.last_login_at);
        const today = new Date();
        return lastLogin.toDateString() === today.toDateString();
      }).length;
      
      setStats({
        totalUsers,
        pendingVerification,
        suspended,
        activeToday
      });
      
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter users when search term or filters change
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter !== "all") {
      filtered = filtered.filter(user => user.primary_role === roleFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(user => {
        if (statusFilter === "active") return user.is_active;
        if (statusFilter === "suspended") return !user.is_active;
        if (statusFilter === "pending") return !user.is_verified;
        return true;
      });
    }

    setFilteredUsers(filtered);
  }, [searchTerm, roleFilter, statusFilter, users]);

  const handleUserAction = async (userId: string, action: string, data?: any) => {
    try {
      const { data: result, error } = await supabase.functions.invoke('admin-user-actions', {
        body: {
          action,
          userId,
          adminUserId: user?.id,
          data,
          reason: `Admin ${action} action`
        }
      });

      if (error) throw error;

      if (result.success) {
        // Refresh user list to get latest data
        await fetchUsers();
        
        toast({
          title: "Success",
          description: result.message,
        });
      } else {
        throw new Error(result.error);
      }
      
    } catch (error) {
      console.error('Error updating user:', error);
      toast({
        title: "Error",
        description: `Failed to ${action} user. Please try again.`,
        variant: "destructive"
      });
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to permanently delete ${userName}? This action cannot be undone.`)) {
      return;
    }
    
    await handleUserAction(userId, 'delete');
  };

  const getStatusBadge = (user: User) => {
    if (!user.is_active) {
      return <Badge variant="destructive">Suspended</Badge>;
    }
    if (!user.is_verified) {
      return <Badge variant="secondary">Pending</Badge>;
    }
    return <Badge className="bg-success/10 text-success border-success/20">Active</Badge>;
  };

  const getRoleBadge = (role: string) => {
    const colors = {
      "agent": "bg-primary/10 text-primary border-primary/20",
      "developer": "bg-purple-100 text-purple-800 border-purple-200",
      "vendor": "bg-accent/10 text-accent border-accent/20",
      "end_user": "bg-muted text-muted-foreground border-muted-foreground/20",
      "user": "bg-muted text-muted-foreground border-muted-foreground/20",
      "logistics_provider": "bg-success/10 text-success border-success/20",
      "super_admin": "bg-destructive/10 text-destructive border-destructive/20",
      "admin": "bg-destructive/10 text-destructive border-destructive/20"
    };
    
    const displayNames = {
      "agent": "Agent",
      "developer": "Developer",
      "vendor": "Vendor", 
      "end_user": "Renter/Buyer",
      "user": "Renter/Buyer",
      "logistics_provider": "Logistics Provider",
      "super_admin": "Super Admin",
      "admin": "Admin"
    };
    
    return (
      <Badge variant="outline" className={colors[role as keyof typeof colors] || ""}>
        {displayNames[role as keyof typeof displayNames] || role}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.totalUsers.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Verification</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.pendingVerification}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Suspended</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.suspended}</p>
              </div>
              <UserX className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Today</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.activeToday}</p>
              </div>
              <UserCheck className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Management Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {title}
          </CardTitle>
          <CardDescription>
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="agent">Agents</SelectItem>
                <SelectItem value="developer">Developers</SelectItem>
                <SelectItem value="vendor">Vendors</SelectItem>
                <SelectItem value="end_user">Renters/Buyers</SelectItem>
                <SelectItem value="user">Renters/Buyers</SelectItem>
                <SelectItem value="logistics_provider">Logistics</SelectItem>
                <SelectItem value="admin">Admins</SelectItem>
                <SelectItem value="super_admin">Super Admins</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Users Table */}
          <div className="border rounded-lg">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Loading users...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No users found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.full_name || 'No name'}</div>
                            <div className="text-sm text-muted-foreground">{user.phone || 'No phone'}</div>
                          </div>
                        </TableCell>
                        <TableCell>{getRoleBadge(user.primary_role)}</TableCell>
                        <TableCell>{getStatusBadge(user)}</TableCell>
                        <TableCell className="text-sm">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {user.last_login_at ? new Date(user.last_login_at).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>
                          {user.is_verified ? (
                            <Badge className="bg-success/10 text-success border-success/20">
                              <Shield className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="outline">Unverified</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem 
                                onClick={() => {
                                  setEditingUser(user);
                                  setEditForm({
                                    full_name: user.full_name || "",
                                    phone: user.phone || "",
                                    role: user.primary_role
                                  });
                                }}
                              >
                                <Edit3 className="h-4 w-4 mr-2" />
                                Edit User
                              </DropdownMenuItem>
                              {!user.is_verified && (
                                <DropdownMenuItem onClick={() => handleUserAction(user.user_id, "verify")}>
                                  <Shield className="h-4 w-4 mr-2" />
                                  Verify Account
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              {user.is_active ? (
                                <DropdownMenuItem 
                                  onClick={() => handleUserAction(user.user_id, "suspend")}
                                  className="text-destructive"
                                >
                                  <UserX className="h-4 w-4 mr-2" />
                                  Suspend User
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleUserAction(user.user_id, "activate")}>
                                  <UserCheck className="h-4 w-4 mr-2" />
                                  Activate User
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem 
                                onClick={() => handleDeleteUser(user.user_id, user.full_name)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Full Name</label>
              <Input
                value={editForm.full_name}
                onChange={(e) => setEditForm(prev => ({ ...prev, full_name: e.target.value }))}
                placeholder="Enter full name"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Phone</label>
              <Input
                value={editForm.phone}
                onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Enter phone number"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Role</label>
              <Select 
                value={editForm.role} 
                onValueChange={(value) => setEditForm(prev => ({ ...prev, role: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="end_user">End User</SelectItem>
                  <SelectItem value="agent">Agent</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="logistics_provider">Logistics Provider</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (editingUser) {
                  handleUserAction(editingUser.user_id, 'edit', editForm);
                  setEditingUser(null);
                }
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}