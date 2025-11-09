import { useState } from 'react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  LayoutGrid, 
  Eye, 
  EyeOff, 
  RefreshCw,
  Bell,
  Palette,
  Monitor
} from 'lucide-react';
import DockableForm from './DockableForm';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

interface ConfigureDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ConfigureDashboard({ isOpen, onClose }: ConfigureDashboardProps) {
  const [widgets, setWidgets] = useState({
    totalAnimals: true,
    birthsThisMonth: true,
    milkProduction: true,
    activeWithdrawals: true,
    upcomingDueDates: true,
    recentActivities: true,
    healthAlerts: true,
    feedInventory: false,
    weatherWidget: false,
    quickActions: true
  });

  const [preferences, setPreferences] = useState({
    refreshInterval: '5',
    defaultView: 'all',
    showNotifications: true,
    autoRefresh: true,
    compactMode: false,
    darkMode: false
  });

  const handleWidgetToggle = (widget: keyof typeof widgets) => {
    setWidgets(prev => ({ ...prev, [widget]: !prev[widget] }));
  };

  const handlePreferenceChange = (key: keyof typeof preferences, value: any) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    console.log('Saving dashboard configuration:', { widgets, preferences });
    onClose();
  };

  const handleReset = () => {
    setWidgets({
      totalAnimals: true,
      birthsThisMonth: true,
      milkProduction: true,
      activeWithdrawals: true,
      upcomingDueDates: true,
      recentActivities: true,
      healthAlerts: true,
      feedInventory: false,
      weatherWidget: false,
      quickActions: true
    });
    setPreferences({
      refreshInterval: '5',
      defaultView: 'all',
      showNotifications: true,
      autoRefresh: true,
      compactMode: false,
      darkMode: false
    });
  };

  if (!isOpen) return null;

  return (
    <DockableForm
      trigger={null}
      isOpen={isOpen}
      onClose={onClose}
      title="Configure Dashboard"
      description="Customize your dashboard layout and preferences"
      footer={
        <div className="flex justify-between items-center w-full">
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset to Default
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button 
              className="text-white hover:opacity-90" 
              style={{ backgroundColor: '#00a652' }}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        </div>
      }
    >
      <ScrollArea className="h-[600px]">
        <div className="space-y-6 pr-4">
          {/* Widget Visibility */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#006b37' }}>
                <LayoutGrid className="h-4 w-4" />
                Dashboard Widgets
              </CardTitle>
              <CardDescription>
                Choose which widgets to display on your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(widgets).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {value ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-stone-400" />
                    )}
                    <Label htmlFor={key} className="cursor-pointer">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Label>
                  </div>
                  <Switch
                    id={key}
                    checked={value}
                    onCheckedChange={() => handleWidgetToggle(key as keyof typeof widgets)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Separator />

          {/* Display Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#006b37' }}>
                <Monitor className="h-4 w-4" />
                Display Preferences
              </CardTitle>
              <CardDescription>
                Customize how your dashboard looks and behaves
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="defaultView">Default View</Label>
                <Select 
                  value={preferences.defaultView}
                  onValueChange={(value) => handlePreferenceChange('defaultView', value)}
                >
                  <SelectTrigger id="defaultView">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Species</SelectItem>
                    <SelectItem value="cattle">Cattle Only</SelectItem>
                    <SelectItem value="goat">Goats Only</SelectItem>
                    <SelectItem value="sheep">Sheep Only</SelectItem>
                    <SelectItem value="poultry">Poultry Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="refreshInterval">Auto Refresh Interval</Label>
                <Select 
                  value={preferences.refreshInterval}
                  onValueChange={(value) => handlePreferenceChange('refreshInterval', value)}
                >
                  <SelectTrigger id="refreshInterval">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 minute</SelectItem>
                    <SelectItem value="5">5 minutes</SelectItem>
                    <SelectItem value="10">10 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="0">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="autoRefresh">Auto Refresh</Label>
                  <p className="text-xs text-stone-500">Automatically update dashboard data</p>
                </div>
                <Switch
                  id="autoRefresh"
                  checked={preferences.autoRefresh}
                  onCheckedChange={(checked) => handlePreferenceChange('autoRefresh', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="compactMode">Compact Mode</Label>
                  <p className="text-xs text-stone-500">Show more widgets in less space</p>
                </div>
                <Switch
                  id="compactMode"
                  checked={preferences.compactMode}
                  onCheckedChange={(checked) => handlePreferenceChange('compactMode', checked)}
                />
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#006b37' }}>
                <Bell className="h-4 w-4" />
                Notification Settings
              </CardTitle>
              <CardDescription>
                Control what notifications you receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="showNotifications">Dashboard Notifications</Label>
                  <p className="text-xs text-stone-500">Show alerts and updates on dashboard</p>
                </div>
                <Switch
                  id="showNotifications"
                  checked={preferences.showNotifications}
                  onCheckedChange={(checked) => handlePreferenceChange('showNotifications', checked)}
                />
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#006b37' }}>
                <Palette className="h-4 w-4" />
                Appearance
              </CardTitle>
              <CardDescription>
                Customize the visual appearance of your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="darkMode">Dark Mode</Label>
                  <p className="text-xs text-stone-500">Use dark theme for dashboard</p>
                </div>
                <Switch
                  id="darkMode"
                  checked={preferences.darkMode}
                  onCheckedChange={(checked) => handlePreferenceChange('darkMode', checked)}
                />
              </div>

              <div className="p-4 rounded-lg bg-stone-100">
                <p className="text-sm text-stone-600">
                  <strong>Note:</strong> Some appearance settings may require a page refresh to take full effect.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </DockableForm>
  );
}
