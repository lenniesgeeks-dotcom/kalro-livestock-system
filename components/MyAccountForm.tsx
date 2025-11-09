import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Building2, 
  Camera, 
  Bell,
  Shield,
  Globe,
  Clock,
  CheckCircle2
} from 'lucide-react';
import DockableForm from './DockableForm';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { toast } from 'sonner';

interface MyAccountFormProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  userRole: string;
  userInitials: string;
}

export default function MyAccountForm({ 
  isOpen, 
  onClose, 
  userName, 
  userEmail, 
  userRole,
  userInitials 
}: MyAccountFormProps) {
  // Personal Information
  const [firstName, setFirstName] = useState(userName.split(' ')[0] || '');
  const [lastName, setLastName] = useState(userName.split(' ')[1] || '');
  const [email, setEmail] = useState(userEmail);
  const [phone, setPhone] = useState('+254 700 123 456');
  const [bio, setBio] = useState('Livestock research specialist with focus on cattle and dairy management.');
  
  // Work Information
  const [role, setRole] = useState(userRole);
  const [department, setDepartment] = useState('Livestock Research');
  const [location, setLocation] = useState('KALRO Naivasha - Main Farm');
  const [employeeId, setEmployeeId] = useState('KALRO-2024-0015');
  const [startDate, setStartDate] = useState('2020-01-15');
  
  // Preferences
  const [language, setLanguage] = useState('english');
  const [timezone, setTimezone] = useState('eat');
  const [dateFormat, setDateFormat] = useState('dd/mm/yyyy');
  const [theme, setTheme] = useState('light');
  
  // Notifications
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  
  // Security
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('30');

  const handleSave = () => {
    toast.success('Profile Updated Successfully!', {
      description: 'Your account information has been saved.',
      icon: <CheckCircle2 className="h-5 w-5" />
    });
    onClose();
  };

  const handlePhotoChange = () => {
    toast.info('Photo Upload', {
      description: 'Photo upload functionality will be available soon.'
    });
  };

  if (!isOpen) return null;

  return (
    <DockableForm
      trigger={null}
      isOpen={isOpen}
      onClose={onClose}
      title="My Account"
      description="Manage your personal information, preferences, and security settings"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            className="text-white hover:opacity-90" 
            style={{ backgroundColor: '#00a652' }}
            onClick={handleSave}
          >
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      }
    >
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="work">Work Info</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6 mt-6">
          {/* Profile Picture */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>Profile Picture</CardTitle>
              <CardDescription>Update your profile photo visible to other users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24 border-4" style={{ borderColor: '#00a652' }}>
                  <AvatarImage src="" />
                  <AvatarFallback className="text-white text-2xl" style={{ backgroundColor: '#00a652' }}>
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handlePhotoChange}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Change Photo
                  </Button>
                  <p className="text-xs text-stone-500">JPG, PNG or GIF (max. 2MB)</p>
                  <p className="text-xs text-stone-400">Recommended: 400x400 pixels</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>Personal Information</CardTitle>
              <CardDescription>Your basic personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">
                    <User className="inline h-4 w-4 mr-2" />
                    First Name
                  </Label>
                  <Input 
                    id="firstName" 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input 
                    id="lastName" 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">
                  <Mail className="inline h-4 w-4 mr-2" />
                  Email Address
                </Label>
                <Input 
                  id="email" 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">
                  <Phone className="inline h-4 w-4 mr-2" />
                  Phone Number
                </Label>
                <Input 
                  id="phone" 
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio / About Me</Label>
                <Textarea 
                  id="bio" 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself"
                  rows={4}
                />
                <p className="text-xs text-stone-400">{bio.length}/500 characters</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Work Information Tab */}
        <TabsContent value="work" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>Employment Details</CardTitle>
              <CardDescription>Your role and work location information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeId">Employee ID</Label>
                  <Input 
                    id="employeeId" 
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    disabled
                    className="bg-stone-50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input 
                    id="startDate" 
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">
                  <Briefcase className="inline h-4 w-4 mr-2" />
                  Job Role
                </Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Farm Manager">Farm Manager</SelectItem>
                    <SelectItem value="Veterinarian">Veterinarian</SelectItem>
                    <SelectItem value="Research Officer">Research Officer</SelectItem>
                    <SelectItem value="Animal Keeper">Animal Keeper</SelectItem>
                    <SelectItem value="AI Technician">AI Technician</SelectItem>
                    <SelectItem value="Data Officer">Data Officer</SelectItem>
                    <SelectItem value="Administrator">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">
                  <Building2 className="inline h-4 w-4 mr-2" />
                  Department
                </Label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger id="department">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Livestock Research">Livestock Research</SelectItem>
                    <SelectItem value="Animal Breeding">Animal Breeding</SelectItem>
                    <SelectItem value="Veterinary Services">Veterinary Services</SelectItem>
                    <SelectItem value="Dairy Production">Dairy Production</SelectItem>
                    <SelectItem value="Administration">Administration</SelectItem>
                    <SelectItem value="Field Operations">Field Operations</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">
                  <MapPin className="inline h-4 w-4 mr-2" />
                  Primary Work Location
                </Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger id="location">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KALRO Naivasha - Main Farm">Main Farm</SelectItem>
                    <SelectItem value="KALRO Naivasha - Top Farm">Top Farm</SelectItem>
                    <SelectItem value="KALRO Naivasha - Lower Farm">Lower Farm</SelectItem>
                    <SelectItem value="KALRO Naivasha - Ol Magogo">Ol Magogo</SelectItem>
                    <SelectItem value="KALRO Naivasha - Admin Office">Admin Office</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>Access Programs</CardTitle>
              <CardDescription>Research programs and farms you have access to</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                  <p className="text-sm text-stone-900">NSS Program</p>
                  <p className="text-xs text-stone-500 mt-1">National Sheep Stud</p>
                </div>
                <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                  <p className="text-sm text-stone-900">DCRS Program</p>
                  <p className="text-xs text-stone-500 mt-1">Dairy Cattle Research</p>
                </div>
                <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                  <p className="text-sm text-stone-900">SRRP Program</p>
                  <p className="text-xs text-stone-500 mt-1">Small Ruminant Research</p>
                </div>
                <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                  <p className="text-sm text-stone-900">All Farms</p>
                  <p className="text-xs text-stone-500 mt-1">Full Access</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                <Globe className="inline h-4 w-4 mr-2" />
                Regional Settings
              </CardTitle>
              <CardDescription>Customize your language and regional preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="swahili">Swahili</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">
                  <Clock className="inline h-4 w-4 mr-2" />
                  Timezone
                </Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eat">East Africa Time (EAT) - UTC+3</SelectItem>
                    <SelectItem value="utc">Coordinated Universal Time (UTC)</SelectItem>
                    <SelectItem value="cat">Central Africa Time (CAT) - UTC+2</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateFormat">Date Format</Label>
                <Select value={dateFormat} onValueChange={setDateFormat}>
                  <SelectTrigger id="dateFormat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dd/mm/yyyy">DD/MM/YYYY (28/10/2025)</SelectItem>
                    <SelectItem value="mm/dd/yyyy">MM/DD/YYYY (10/28/2025)</SelectItem>
                    <SelectItem value="yyyy-mm-dd">YYYY-MM-DD (2025-10-28)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="theme">Theme</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger id="theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light Mode</SelectItem>
                    <SelectItem value="dark">Dark Mode</SelectItem>
                    <SelectItem value="auto">Auto (System)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                <Bell className="inline h-4 w-4 mr-2" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Choose how you want to receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-xs text-stone-500">Receive notifications via email</p>
                </div>
                <Switch 
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Push Notifications</Label>
                  <p className="text-xs text-stone-500">Browser and mobile push notifications</p>
                </div>
                <Switch 
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>SMS Notifications</Label>
                  <p className="text-xs text-stone-500">Critical alerts via SMS</p>
                </div>
                <Switch 
                  checked={smsNotifications}
                  onCheckedChange={setSmsNotifications}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Weekly Digest</Label>
                  <p className="text-xs text-stone-500">Summary email every Monday</p>
                </div>
                <Switch 
                  checked={weeklyDigest}
                  onCheckedChange={setWeeklyDigest}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                <Shield className="inline h-4 w-4 mr-2" />
                Security Settings
              </CardTitle>
              <CardDescription>Manage your account security preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Two-Factor Authentication</Label>
                  <p className="text-xs text-stone-500">Add an extra layer of security</p>
                </div>
                <Switch 
                  checked={twoFactorAuth}
                  onCheckedChange={setTwoFactorAuth}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
                  <SelectTrigger id="sessionTimeout">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-stone-500">Automatically log out after inactivity</p>
              </div>

              <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
                <p className="text-sm text-amber-900">Last login: Today at 09:15 AM (Nairobi, Kenya)</p>
                <p className="text-xs text-amber-700 mt-1">From: Chrome on Windows • IP: 197.232.xxx.xxx</p>
              </div>

              <Button variant="outline" className="w-full">
                View Login History
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm" style={{ color: '#006b37' }}>Active Sessions</CardTitle>
              <CardDescription>Manage where you're currently logged in</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-stone-900">Current Session</p>
                    <p className="text-xs text-stone-500 mt-1">Chrome • Windows • Nairobi</p>
                  </div>
                  <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded">Active</span>
                </div>
              </div>
              
              <Button variant="outline" className="w-full text-red-600 hover:bg-red-50">
                Log Out All Other Sessions
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DockableForm>
  );
}
