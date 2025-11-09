import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Checkbox } from './ui/checkbox';
import { Plus, Users, Shield, UserCheck, UsersRound } from 'lucide-react';
import DockableForm from './DockableForm';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  farm?: string;
  groups: string[];
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

interface Role {
  name: string;
  description: string;
  permissions: string[];
  color: string;
}

interface UserGroup {
  id: string;
  name: string;
  description: string;
  members: string[];
  permissions: string[];
  farms: string[];
  status: 'Active' | 'Inactive';
}

export default function UserRoles() {
  const [users] = useState<User[]>([
    {
      id: '1',
      name: 'Dr. Sarah Njeri',
      email: 'sarah.njeri@kalro.go.ke',
      role: 'Veterinary Officer',
      groups: ['Veterinary Team', 'Health Management'],
      status: 'Active',
      lastLogin: '2024-10-28',
    },
    {
      id: '2',
      name: 'John Kamau',
      email: 'john.kamau@kalro.go.ke',
      role: 'Farm Manager',
      farm: 'Main',
      groups: ['Farm Managers', 'Main Farm Team'],
      status: 'Active',
      lastLogin: '2024-10-28',
    },
    {
      id: '3',
      name: 'Dr. Peter Omondi',
      email: 'peter.omondi@kalro.go.ke',
      role: 'Breeding Officer',
      groups: ['Breeding Team', 'NSS Program'],
      status: 'Active',
      lastLogin: '2024-10-27',
    },
    {
      id: '4',
      name: 'Jane Muthoni',
      email: 'jane.muthoni@kalro.go.ke',
      role: 'Data Entry Clerk',
      farm: 'Main',
      groups: ['Data Entry Team', 'Main Farm Team'],
      status: 'Active',
      lastLogin: '2024-10-28',
    },
    {
      id: '5',
      name: 'Moses Kipchoge',
      email: 'moses.kipchoge@kalro.go.ke',
      role: 'Farm Assistant',
      farm: 'Lower',
      groups: ['Farm Assistants', 'Lower Farm Team'],
      status: 'Active',
      lastLogin: '2024-10-26',
    },
    {
      id: '6',
      name: 'Mary Wanjiru',
      email: 'mary.wanjiru@kalro.go.ke',
      role: 'Administrator',
      groups: ['Administrators', 'System Management'],
      status: 'Active',
      lastLogin: '2024-10-28',
    },
    {
      id: '7',
      name: 'David Otieno',
      email: 'david.otieno@kalro.go.ke',
      role: 'Farm Manager',
      farm: 'Top',
      groups: ['Farm Managers', 'Top Farm Team'],
      status: 'Active',
      lastLogin: '2024-10-27',
    },
    {
      id: '8',
      name: 'Grace Akinyi',
      email: 'grace.akinyi@kalro.go.ke',
      role: 'Data Entry Clerk',
      farm: 'Lower',
      groups: ['Data Entry Team', 'Lower Farm Team', 'SRRP Program'],
      status: 'Active',
      lastLogin: '2024-10-28',
    },
  ]);

  const [userGroups] = useState<UserGroup[]>([
    {
      id: '1',
      name: 'Administrators',
      description: 'System administrators with full access',
      members: ['Mary Wanjiru'],
      permissions: ['All Modules', 'User Management', 'System Settings', 'Reports', 'Farm Administration'],
      farms: ['All'],
      status: 'Active',
    },
    {
      id: '2',
      name: 'Farm Managers',
      description: 'Managers responsible for farm operations',
      members: ['John Kamau', 'David Otieno'],
      permissions: ['Animal Registry', 'Feeding', 'Inventory', 'Movements', 'Reports'],
      farms: ['Assigned'],
      status: 'Active',
    },
    {
      id: '3',
      name: 'Veterinary Team',
      description: 'Veterinarians and health officers',
      members: ['Dr. Sarah Njeri'],
      permissions: ['Animal Registry', 'Health Management', 'Reports'],
      farms: ['All'],
      status: 'Active',
    },
    {
      id: '4',
      name: 'Breeding Team',
      description: 'Breeding and reproduction specialists',
      members: ['Dr. Peter Omondi'],
      permissions: ['Animal Registry', 'Breeding Management', 'Reports'],
      farms: ['All'],
      status: 'Active',
    },
    {
      id: '5',
      name: 'Data Entry Team',
      description: 'Daily data recording personnel',
      members: ['Jane Muthoni', 'Grace Akinyi'],
      permissions: ['Milk Production', 'Feeding Records', 'Weight Records'],
      farms: ['Assigned'],
      status: 'Active',
    },
    {
      id: '6',
      name: 'Main Farm Team',
      description: 'All staff assigned to Main Farm',
      members: ['John Kamau', 'Jane Muthoni'],
      permissions: ['View Animal Registry', 'Record Daily Activities'],
      farms: ['Main'],
      status: 'Active',
    },
    {
      id: '7',
      name: 'NSS Program',
      description: 'National Sahiwal Stud program team',
      members: ['Dr. Peter Omondi'],
      permissions: ['Animal Registry', 'Breeding Management', 'Reports'],
      farms: ['Main', 'Top', 'Ol Magogo'],
      status: 'Active',
    },
    {
      id: '8',
      name: 'SRRP Program',
      description: 'Small Ruminant Research Program team',
      members: ['Grace Akinyi'],
      permissions: ['Animal Registry', 'Feeding Records', 'Health Management'],
      farms: ['Lower', 'Ol Magogo'],
      status: 'Active',
    },
  ]);

  const roles: Role[] = [
    {
      name: 'Administrator',
      description: 'Full system access and user management',
      permissions: ['All Modules', 'User Management', 'System Settings', 'Reports'],
      color: 'bg-purple-100 text-purple-800 border-purple-200',
    },
    {
      name: 'Veterinary Officer',
      description: 'Health and medical records management',
      permissions: ['Animal Registry', 'Health Management', 'Reports'],
      color: 'bg-red-100 text-red-800 border-red-200',
    },
    {
      name: 'Breeding Officer',
      description: 'Breeding and reproduction management',
      permissions: ['Animal Registry', 'Breeding Management', 'Reports'],
      color: 'bg-pink-100 text-pink-800 border-pink-200',
    },
    {
      name: 'Farm Manager',
      description: 'Manage specific farm operations',
      permissions: ['Animal Registry', 'Feeding', 'Inventory', 'Movements', 'Reports'],
      color: 'bg-green-100 text-green-800 border-green-200',
    },
    {
      name: 'Data Entry Clerk',
      description: 'Daily data recording and entry',
      permissions: ['Milk Production', 'Feeding Records', 'Weight Records'],
      color: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      name: 'Farm Assistant',
      description: 'Basic farm operations and viewing',
      permissions: ['View Animal Registry', 'Record Daily Activities'],
      color: 'bg-stone-100 text-stone-800 border-stone-200',
    },
  ];

  const getRoleColor = (roleName: string) => {
    const role = roles.find(r => r.name === roleName);
    return role?.color || 'bg-stone-100 text-stone-800 border-stone-200';
  };

  const getStatusColor = (status: string) => {
    return status === 'Active' 
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-stone-100 text-stone-800 border-stone-200';
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">User Roles & Access Control</h1>
          <p className="text-stone-600">Manage users, groups, and permissions</p>
        </div>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="bg-stone-100 p-1">
          <TabsTrigger value="users" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Users className="h-4 w-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="groups" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <UsersRound className="h-4 w-4 mr-2" />
            User Groups
          </TabsTrigger>
          <TabsTrigger value="roles" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Shield className="h-4 w-4 mr-2" />
            Roles & Permissions
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-green-900">System Users</h2>
              <p className="text-stone-600 mt-1">Manage individual user accounts</p>
            </div>
            <DockableForm
              trigger={
                <Button className="bg-green-700 hover:bg-green-800">
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              }
              title="Add New User"
              description="Create a new user account with role and group assignments."
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="bg-green-700 hover:bg-green-800">Create User</Button>
                </div>
              }
            >
              <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input id="fullName" placeholder="e.g., John Doe" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" placeholder="user@kalro.go.ke" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <Select>
                        <SelectTrigger id="role">
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((role) => (
                            <SelectItem key={role.name} value={role.name}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farm">Assigned Farm (Optional)</Label>
                      <Select>
                        <SelectTrigger id="farm">
                          <SelectValue placeholder="Select farm" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Farms</SelectItem>
                          <SelectItem value="Main">Main</SelectItem>
                          <SelectItem value="Top">Top</SelectItem>
                          <SelectItem value="Lower">Lower</SelectItem>
                          <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>User Groups (Optional)</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {userGroups.slice(0, 6).map((group) => (
                        <div key={group.id} className="flex items-center space-x-2">
                          <Checkbox id={`group-${group.id}`} />
                          <label htmlFor={`group-${group.id}`} className="text-sm text-stone-700">
                            {group.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Initial Password</Label>
                    <Input id="password" type="password" placeholder="Create a password" />
                  </div>
                </div>
            </DockableForm>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-stone-600">Total Users</CardTitle>
                <Users className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-green-900 mb-1">{users.length}</div>
                <p className="text-stone-500">System users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-stone-600">Active Users</CardTitle>
                <UserCheck className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-green-900 mb-1">
                  {users.filter(u => u.status === 'Active').length}
                </div>
                <p className="text-stone-500">Currently active</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-stone-600">User Groups</CardTitle>
                <UsersRound className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-green-900 mb-1">{userGroups.length}</div>
                <p className="text-stone-500">Configured groups</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-stone-600">Roles Defined</CardTitle>
                <Shield className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-green-900 mb-1">{roles.length}</div>
                <p className="text-stone-500">Permission levels</p>
              </CardContent>
            </Card>
          </div>

          {/* Users Table */}
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Groups</TableHead>
                    <TableHead>Farm</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="text-stone-900">{user.name}</TableCell>
                      <TableCell className="text-stone-600">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getRoleColor(user.role)}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.groups.slice(0, 2).map((group) => (
                            <Badge key={group} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {group}
                            </Badge>
                          ))}
                          {user.groups.length > 2 && (
                            <Badge variant="outline" className="bg-stone-100 text-stone-600">
                              +{user.groups.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.farm ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            {user.farm}
                          </Badge>
                        ) : (
                          <span className="text-stone-500 text-sm">All</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(user.status)}>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-stone-600">{new Date(user.lastLogin).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="link" className="text-green-700 p-0">
                            Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Groups Tab */}
        <TabsContent value="groups" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-green-900">User Groups</h2>
              <p className="text-stone-600 mt-1">Organize users into groups with shared permissions</p>
            </div>
            <DockableForm
              trigger={
                <Button className="bg-green-700 hover:bg-green-800">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Group
                </Button>
              }
              title="Create User Group"
              description="Create a new user group with specific permissions."
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="bg-green-700 hover:bg-green-800">Create Group</Button>
                </div>
              }
            >
              <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="groupName">Group Name</Label>
                    <Input id="groupName" placeholder="e.g., Poultry Team" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="groupDescription">Description</Label>
                    <Input id="groupDescription" placeholder="Brief description of the group" />
                  </div>
                  <div className="space-y-2">
                    <Label>Permissions</Label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-stone-200 rounded p-3">
                      {['Animal Registry', 'Health Management', 'Breeding Management', 'Milk Production', 
                        'Feeding Records', 'Inventory', 'Movements', 'Reports', 'User Management'].map((perm) => (
                        <div key={perm} className="flex items-center space-x-2">
                          <Checkbox id={`perm-${perm}`} />
                          <label htmlFor={`perm-${perm}`} className="text-sm text-stone-700">
                            {perm}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="groupFarms">Farm Access</Label>
                    <Select>
                      <SelectTrigger id="groupFarms">
                        <SelectValue placeholder="Select farms" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Farms</SelectItem>
                        <SelectItem value="Main">Main</SelectItem>
                        <SelectItem value="Top">Top</SelectItem>
                        <SelectItem value="Lower">Lower</SelectItem>
                        <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
            </DockableForm>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {userGroups.map((group) => (
              <Card key={group.id} className="border-2">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <CardTitle className="mb-2">{group.name}</CardTitle>
                      <p className="text-stone-600">{group.description}</p>
                    </div>
                    <Badge variant="outline" className={getStatusColor(group.status)}>
                      {group.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-4 w-4 text-stone-500" />
                      <span className="text-stone-700">Members ({group.members.length}):</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {group.members.map((member) => (
                        <Badge key={member} variant="outline" className="bg-stone-50 text-stone-700">
                          {member}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-stone-200">
                    <div className="mb-2">
                      <span className="text-stone-700 font-medium">Permissions:</span>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {group.permissions.slice(0, 3).map((perm) => (
                          <Badge key={perm} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            {perm}
                          </Badge>
                        ))}
                        {group.permissions.length > 3 && (
                          <Badge variant="outline" className="bg-stone-100 text-stone-600">
                            +{group.permissions.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="mt-2">
                      <span className="text-stone-700 font-medium">Farms:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {group.farms.map((farm) => (
                          <Badge key={farm} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            {farm}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
                    <Button variant="link" className="text-green-700 p-0">
                      Edit Group
                    </Button>
                    <Button variant="link" className="text-stone-600 p-0">
                      Manage Members
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Roles & Permissions Tab */}
        <TabsContent value="roles" className="space-y-6">
          <div>
            <h2 className="text-green-900">Roles & Permissions</h2>
            <p className="text-stone-600 mt-1">System roles and their associated permissions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roles.map((role) => (
              <Card key={role.name} className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className={role.color}>
                      {role.name}
                    </Badge>
                    <Shield className="h-5 w-5 text-stone-400" />
                  </div>
                  <p className="text-stone-600">{role.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <h4 className="text-stone-900 mb-2">Permissions:</h4>
                    {role.permissions.map((permission, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
                        <span className="text-stone-600">{permission}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-stone-200">
                    <div className="text-stone-600">
                      {users.filter(u => u.role === role.name).length} user(s)
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
