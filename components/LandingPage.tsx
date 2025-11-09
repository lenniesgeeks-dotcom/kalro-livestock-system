import { 
  Database, 
  Shield, 
  BarChart3, 
  Users, 
  Heart, 
  Milk, 
  Activity, 
  Wheat,
  FileText,
  TrendingUp,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface LandingPageProps {
  onGetStarted: () => void;
  userName: string;
}

export default function LandingPage({ onGetStarted, userName }: LandingPageProps) {
  const features = [
    {
      icon: Database,
      title: 'Animal Registry',
      description: 'Complete livestock tracking across farms',
    },
    {
      icon: Heart,
      title: 'Breeding & Reproduction',
      description: 'Genetics and herd improvement',
    },
    {
      icon: TrendingUp,
      title: 'Performance Tracking',
      description: 'Growth and production metrics',
    },
    {
      icon: Activity,
      title: 'Health & Nutrition',
      description: 'Medical records and feeding management',
    },
    {
      icon: BarChart3,
      title: 'Financial Management',
      description: 'Integrated financial tracking',
    },
    {
      icon: FileText,
      title: 'Reports & Analytics',
      description: 'Comprehensive data insights',
    },
  ];

  const benefits = [
    'Multi-farm: Main, Top, Lower & Ol Magogo',
    'Multi-program: NSS, DCRS, SRRP, Sheep Section',
    'Multi-species: Cattle, Goats, Sheep & Poultry',
    'Role-based access control',
    'Data import/export capabilities',
    'Real-time notifications',
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-50 to-stone-50 rounded-lg p-6 mb-6 border border-stone-200">
        <div className="max-w-4xl">
          <h1 className="text-stone-900 mb-2">
            Welcome, {userName}!
          </h1>
          <p className="text-stone-600 mb-4">
            KALRO DRI Livestock Management System - Your one-stop solution for managing multi-farm research operations across Naivasha's livestock programs.
          </p>
          <Button 
            className="text-white hover:opacity-90"
            style={{ backgroundColor: '#00a652' }}
            onClick={onGetStarted}
          >
            Go to Dashboard
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Key Features and Benefits in 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.title} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00a652' }}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-sm">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-stone-600 text-xs">{feature.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* System Benefits and Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              System Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-2 text-xs text-stone-600">
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: '#00a652' }} />
                  {benefit}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-green-600" />
              System Highlights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <Database className="h-6 w-6 mx-auto mb-1 text-green-600" />
                <p className="text-xs text-stone-900">Centralized Data</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <Shield className="h-6 w-6 mx-auto mb-1 text-blue-600" />
                <p className="text-xs text-stone-900">Secure Access</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <BarChart3 className="h-6 w-6 mx-auto mb-1 text-purple-600" />
                <p className="text-xs text-stone-900">Analytics</p>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <FileText className="h-6 w-6 mx-auto mb-1 text-orange-600" />
                <p className="text-xs text-stone-900">Reports</p>
              </div>
            </div>
            <div className="p-3 bg-stone-50 rounded-lg">
              <p className="text-xs text-stone-600">
                <strong>Role-Based Access:</strong> Farm Managers, Veterinary Officers, Finance Officers, and Farm Assistants each have tailored permissions.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
