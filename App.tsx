import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Heart, 
  Milk, 
  Activity, 
  Wheat, 
  Package, 
  ArrowRightLeft, 
  Users,
  Menu,
  X,
  Building2,
  LogOut,
  FileText,
  DollarSign,
  Download,
  Home,
  Scale,
  Baby,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  Stethoscope,
  Search
} from 'lucide-react';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import AnimalRegistry from './components/AnimalRegistry';
import AnimalDetail from './components/AnimalDetail';
import BreedingManagement from './components/BreedingManagement';
import MilkProduction from './components/MilkProduction';
import HealthManagement from './components/HealthManagement';
import FeedingNutrition from './components/FeedingNutrition';
import InventoryManagement from './components/InventoryManagement';
import AnimalMovements from './components/AnimalMovements';
import GrowthTracking from './components/GrowthTracking';
import PregnancyMortalityTracking from './components/PregnancyMortalityTracking';
import UserRoles from './components/UserRoles';
import FarmAdministration from './components/FarmAdministration';
import Reports from './components/Reports';
import FinancialManagement from './components/FinancialManagement';
import DataImportExport from './components/DataImportExport';
import UserProfile from './components/UserProfile';
import MessagingCenter from './components/MessagingCenter';
import Notifications from './components/Notifications';
import MyAccountForm from './components/MyAccountForm';
import MyCalendar from './components/MyCalendar';
import ConfigureDashboard from './components/ConfigureDashboard';
import ChangePassword from './components/ChangePassword';
import LogoutConfirmation from './components/LogoutConfirmation';
import Footer from './components/Footer';
import GlobalSearch from './components/GlobalSearch';
import ProgramFeedManagement from './components/ProgramFeedManagement';
import { Button } from './components/ui/button';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

type View = 
  | 'landing'
  | 'dashboard' 
  | 'registry' 
  | 'breeding' 
  | 'milk' 
  | 'health' 
  | 'feeding'
  | 'program-feed-mgmt'
  | 'inventory' 
  | 'movements' 
  | 'users'
  | 'farm-admin'
  | 'reports'
  | 'financial'
  | 'import-export'
  | 'growth-tracking'
  | 'pregnancy-mortality'
  | 'animal-detail';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Menu group expansion state
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['animal-mgmt', 'breeding', 'performance', 'health']);
  
  // User profile state with role
  const [userProfile, setUserProfile] = useState({
    name: 'John Kamau',
    email: 'j.kamau@kalro.org',
    role: 'Farm Manager', // Options: 'Farm Manager', 'Finance Officer', 'Veterinary Officer', 'Farm Assistant'
    initials: 'JK'
  });
  
  // Profile modals state
  const [showMyAccount, setShowMyAccount] = useState(false);
  const [showMyCalendar, setShowMyCalendar] = useState(false);
  const [showConfigureDashboard, setShowConfigureDashboard] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setCurrentView('dashboard');
  };

  const handleGetStarted = () => {
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentView('dashboard');
    toast.success('Logged out successfully', {
      description: 'You have been securely logged out of the system.'
    });
  };

  // Global search keyboard shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowGlobalSearch(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchNavigate = (view: string, data?: any) => {
    setCurrentView(view as View);
    if (view === 'animal-detail' && data?.animalId) {
      setSelectedAnimalId(data.animalId);
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const handleViewAnimal = (animalId: string) => {
    setSelectedAnimalId(animalId);
    setCurrentView('animal-detail');
  };

  const handleBackToRegistry = () => {
    setCurrentView('registry');
    setSelectedAnimalId(null);
  };

  // Check if user has access to financial module (only Finance Officers and Farm Managers)
  const hasFinancialAccess = userProfile.role === 'Finance Officer' || userProfile.role === 'Farm Manager';

  // Toggle menu group expansion
  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  // Grouped menu structure
  const menuStructure = [
    { id: 'landing' as View, label: 'Home', icon: Home, type: 'single' as const },
    { id: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard, type: 'single' as const },
    { id: 'farm-admin' as View, label: 'Farm Administration', icon: Building2, type: 'single' as const },
    {
      id: 'animal-mgmt',
      label: 'Animal Management',
      icon: ClipboardList,
      type: 'group' as const,
      items: [
        { id: 'registry' as View, label: 'Animal Registry', icon: ClipboardList },
        { id: 'movements' as View, label: 'Movements', icon: ArrowRightLeft },
      ]
    },
    {
      id: 'breeding',
      label: 'Breeding & Reproduction',
      icon: Heart,
      type: 'group' as const,
      items: [
        { id: 'breeding' as View, label: 'Breeding Management', icon: Heart },
        { id: 'pregnancy-mortality' as View, label: 'Pregnancy & Mortality', icon: Baby },
      ]
    },
    {
      id: 'performance',
      label: 'Performance Tracking',
      icon: TrendingUp,
      type: 'group' as const,
      items: [
        { id: 'growth-tracking' as View, label: 'Growth Tracking', icon: Scale },
        { id: 'milk' as View, label: 'Milk Production', icon: Milk },
      ]
    },
    {
      id: 'health',
      label: 'Health & Nutrition',
      icon: Stethoscope,
      type: 'group' as const,
      items: [
        { id: 'health' as View, label: 'Health Management', icon: Activity },
        { id: 'feeding' as View, label: 'Feeding & Nutrition', icon: Wheat },
        { id: 'program-feed-mgmt' as View, label: 'Program Feed Management', icon: TrendingUp },
      ]
    },
    { id: 'inventory' as View, label: 'Inventory', icon: Package, type: 'single' as const },
    ...(hasFinancialAccess ? [{ id: 'financial' as View, label: 'Financial Management', icon: DollarSign, type: 'single' as const }] : []),
    { id: 'reports' as View, label: 'Reports', icon: FileText, type: 'single' as const },
    { id: 'import-export' as View, label: 'Import/Export', icon: Download, type: 'single' as const },
    { id: 'users' as View, label: 'Users & Roles', icon: Users, type: 'single' as const },
  ];

  // Helper function to get label from menu structure
  const getMenuLabel = (viewId: View): string => {
    // Check single items
    const singleItem = menuStructure.find(item => item.type === 'single' && item.id === viewId);
    if (singleItem && singleItem.type === 'single') return singleItem.label;
    
    // Check group items
    for (const item of menuStructure) {
      if (item.type === 'group') {
        const subItem = item.items.find(sub => sub.id === viewId);
        if (subItem) return subItem.label;
      }
    }
    
    return 'Dashboard';
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="flex h-screen bg-stone-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } transition-all duration-300 flex flex-col shadow-lg relative`}
        style={{ backgroundColor: '#00a652', overflow: 'visible' }}
      >
        {/* Logo and Title */}
        <div className={`p-6 border-b ${!sidebarOpen ? 'px-4' : ''}`} style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className={`flex items-center ${sidebarOpen ? 'gap-3' : 'justify-center'}`}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#006b37' }}>
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-white">KALRO Naivasha</h1>
                <p className="text-white/70 text-xs">Livestock Management</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 overflow-y-auto overflow-x-visible">
          <ul className="space-y-1">
            {menuStructure.map((item) => {
              if (item.type === 'single') {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setCurrentView(item.id as View)}
                      className={`w-full flex items-center ${sidebarOpen ? 'gap-3 px-4' : 'justify-center px-2'} py-3 rounded-lg transition-all duration-200 text-white group relative`}
                      style={{
                        backgroundColor: isActive ? '#006b37' : 'transparent',
                        opacity: isActive ? 1 : 0.85
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'rgba(0, 107, 55, 0.5)';
                          e.currentTarget.style.opacity = '1';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.opacity = '0.85';
                        }
                      }}
                      title={!sidebarOpen ? item.label : ''}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      {sidebarOpen && <span className="text-sm">{item.label}</span>}
                      
                      {/* Tooltip for minimized sidebar */}
                      {!sidebarOpen && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-stone-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                          {item.label}
                        </div>
                      )}
                    </button>
                  </li>
                );
              } else {
                // Group item with sub-menu
                const Icon = item.icon;
                const isExpanded = expandedGroups.includes(item.id);
                const hasActiveChild = item.items.some(subItem => currentView === subItem.id);
                
                return (
                  <li key={item.id}>
                    {sidebarOpen ? (
                      <div>
                        <button
                          onClick={() => toggleGroup(item.id)}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-white hover:bg-opacity-50"
                          style={{
                            backgroundColor: hasActiveChild ? 'rgba(0, 107, 55, 0.3)' : 'transparent',
                            opacity: 0.85
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(0, 107, 55, 0.5)';
                            e.currentTarget.style.opacity = '1';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = hasActiveChild ? 'rgba(0, 107, 55, 0.3)' : 'transparent';
                            e.currentTarget.style.opacity = '0.85';
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="h-5 w-5 flex-shrink-0" />
                            <span className="text-sm">{item.label}</span>
                          </div>
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                        
                        {isExpanded && (
                          <ul className="mt-1 ml-4 space-y-1">
                            {item.items.map((subItem) => {
                              const SubIcon = subItem.icon;
                              const isActive = currentView === subItem.id;
                              return (
                                <li key={subItem.id}>
                                  <button
                                    onClick={() => setCurrentView(subItem.id)}
                                    className="w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 text-white text-sm"
                                    style={{
                                      backgroundColor: isActive ? '#006b37' : 'transparent',
                                      opacity: isActive ? 1 : 0.75
                                    }}
                                    onMouseEnter={(e) => {
                                      if (!isActive) {
                                        e.currentTarget.style.backgroundColor = 'rgba(0, 107, 55, 0.5)';
                                        e.currentTarget.style.opacity = '1';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (!isActive) {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                        e.currentTarget.style.opacity = '0.75';
                                      }
                                    }}
                                  >
                                    <SubIcon className="h-4 w-4 flex-shrink-0" />
                                    <span>{subItem.label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <div 
                        className="relative"
                        onMouseEnter={(e) => {
                          const button = e.currentTarget.querySelector('button') as HTMLElement;
                          const submenu = e.currentTarget.querySelector('.submenu-flyout') as HTMLElement;
                          if (submenu && button && submenu.style) {
                            const rect = button.getBoundingClientRect();
                            submenu.style.top = `${rect.top}px`;
                            submenu.style.display = 'block';
                            setTimeout(() => {
                              if (submenu && submenu.style) {
                                submenu.style.opacity = '1';
                              }
                            }, 10);
                          }
                        }}
                        onMouseLeave={(e) => {
                          const submenu = e.currentTarget.querySelector('.submenu-flyout') as HTMLElement;
                          if (submenu) {
                            submenu.style.opacity = '0';
                            setTimeout(() => {
                              if (submenu && submenu.style && submenu.style.opacity === '0') {
                                submenu.style.display = 'none';
                              }
                            }, 200);
                          }
                        }}
                      >
                        <button
                          className="w-full flex items-center justify-center px-2 py-3 rounded-lg transition-all duration-200 text-white"
                          style={{
                            backgroundColor: hasActiveChild ? 'rgba(0, 107, 55, 0.5)' : 'transparent',
                            opacity: hasActiveChild ? 1 : 0.85
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(0, 107, 55, 0.5)';
                            e.currentTarget.style.opacity = '1';
                          }}
                          onMouseLeave={(e) => {
                            if (!hasActiveChild) {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.opacity = '0.85';
                            }
                          }}
                          title={item.label}
                        >
                          <Icon className="h-5 w-5 flex-shrink-0" />
                        </button>
                        
                        {/* Flyout submenu for minimized sidebar */}
                        <div 
                          className="submenu-flyout fixed rounded-lg shadow-2xl min-w-[220px] border border-white/20"
                          style={{
                            display: 'none',
                            opacity: '0',
                            transition: 'opacity 200ms ease-in-out',
                            backgroundColor: '#1c1917',
                            left: '88px',
                            zIndex: 9999,
                            boxShadow: '0 10px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)'
                          }}
                          onMouseEnter={(e) => {
                            const element = e.currentTarget as HTMLElement;
                            if (element && element.style) {
                              element.style.opacity = '1';
                              element.style.display = 'block';
                            }
                          }}
                          onMouseLeave={(e) => {
                            const element = e.currentTarget as HTMLElement;
                            if (element && element.style) {
                              element.style.opacity = '0';
                              setTimeout(() => {
                                if (element && element.style && element.style.opacity === '0') {
                                  element.style.display = 'none';
                                }
                              }, 200);
                            }
                          }}
                        >
                          {/* Arrow pointing to sidebar */}
                          <div 
                            className="absolute right-full top-4 w-0 h-0"
                            style={{
                              borderTop: '6px solid transparent',
                              borderBottom: '6px solid transparent',
                              borderRight: '6px solid rgba(28, 25, 23, 0.95)',
                            }}
                          />
                          
                          <div className="p-2 space-y-1">
                            <div className="px-3 py-2 text-xs text-white/80 border-b border-white/10 mb-1">
                              {item.label}
                            </div>
                            {item.items.map((subItem) => {
                              const SubIcon = subItem.icon;
                              const isActive = currentView === subItem.id;
                              return (
                                <button
                                  key={subItem.id}
                                  onClick={() => setCurrentView(subItem.id)}
                                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-white text-sm transition-all duration-150"
                                  style={{
                                    backgroundColor: isActive ? '#00a652' : 'transparent'
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!isActive) {
                                      e.currentTarget.style.backgroundColor = 'rgba(0, 166, 82, 0.2)';
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!isActive) {
                                      e.currentTarget.style.backgroundColor = 'transparent';
                                    }
                                  }}
                                >
                                  <SubIcon className="h-4 w-4 flex-shrink-0" />
                                  <span className="whitespace-nowrap">{subItem.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              }
            })}
          </ul>
        </nav>

        {/* Footer - Platform Info */}
        {sidebarOpen && (
          <div className="p-4 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
            <div className="text-white/80 text-xs space-y-1">
              <p className="font-medium">KALRO DRI LMS Platform</p>
              <p className="text-white/60">
                Support: <a href="mailto:support@kalrodri.org" className="hover:text-white transition-colors">support@kalrodri.org</a>
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-stone-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-stone-600 hover:text-stone-900"
              >
                {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              <div>
                <h2 className="text-stone-900">
                  {currentView === 'animal-detail' && selectedAnimalId
                    ? 'Animal Details'
                    : getMenuLabel(currentView)}
                </h2>
                <p className="text-stone-500 text-xs">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Global Search Button */}
              <Button
                variant="outline"
                onClick={() => setShowGlobalSearch(true)}
                className="gap-2 text-stone-600 hover:text-stone-900"
              >
                <Search className="h-4 w-4" />
                <span className="hidden lg:inline">Search</span>
                <kbd className="hidden lg:inline px-2 py-1 text-xs bg-stone-100 border border-stone-300 rounded">
                  {navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} K
                </kbd>
              </Button>
              <Notifications />
              <MessagingCenter />
              <UserProfile
                userName={userProfile.name}
                userRole={userProfile.role}
                userInitials={userProfile.initials}
                onLogout={() => setShowLogoutConfirm(true)}
                onViewAccount={() => setShowMyAccount(true)}
                onViewCalendar={() => setShowMyCalendar(true)}
                onConfigureDashboard={() => setShowConfigureDashboard(true)}
                onChangePassword={() => setShowChangePassword(true)}
                onViewMessages={() => toast.info('Opening Messages...', {
                  description: 'The messaging center is available in the top navigation.'
                })}
              />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto flex flex-col">
          <div className="flex-1">
            {currentView === 'landing' && <LandingPage onGetStarted={handleGetStarted} userName={userProfile.name} />}
            {currentView === 'dashboard' && <Dashboard onViewAnimal={handleViewAnimal} />}
            {currentView === 'registry' && <AnimalRegistry onViewAnimal={handleViewAnimal} />}
            {currentView === 'breeding' && <BreedingManagement onViewAnimal={handleViewAnimal} />}
            {currentView === 'pregnancy-mortality' && <PregnancyMortalityTracking onViewAnimal={handleViewAnimal} />}
            {currentView === 'growth-tracking' && <GrowthTracking onViewAnimal={handleViewAnimal} />}
            {currentView === 'milk' && <MilkProduction onViewAnimal={handleViewAnimal} />}
            {currentView === 'health' && <HealthManagement onViewAnimal={handleViewAnimal} />}
            {currentView === 'feeding' && <FeedingNutrition onViewAnimal={handleViewAnimal} />}
            {currentView === 'program-feed-mgmt' && <ProgramFeedManagement />}
            {currentView === 'inventory' && <InventoryManagement />}
            {currentView === 'movements' && <AnimalMovements onViewAnimal={handleViewAnimal} />}
            {currentView === 'reports' && <Reports />}
            {currentView === 'financial' && hasFinancialAccess && <FinancialManagement />}
            {currentView === 'import-export' && <DataImportExport />}
            {currentView === 'farm-admin' && <FarmAdministration />}
            {currentView === 'users' && <UserRoles />}
            {currentView === 'animal-detail' && selectedAnimalId && (
              <AnimalDetail 
                animalId={selectedAnimalId} 
                onBack={handleBackToRegistry}
              />
            )}
          </div>
          {/* Footer only shows on landing/home page */}
          {currentView === 'landing' && <Footer />}
        </main>
      </div>
    </div>

    {/* Profile Management Modals */}
    <MyAccountForm
      isOpen={showMyAccount}
      onClose={() => setShowMyAccount(false)}
      userName={userProfile.name}
      userEmail={userProfile.email}
      userRole={userProfile.role}
      userInitials={userProfile.initials}
    />

    <MyCalendar
      isOpen={showMyCalendar}
      onClose={() => setShowMyCalendar(false)}
    />

    <ConfigureDashboard
      isOpen={showConfigureDashboard}
      onClose={() => setShowConfigureDashboard(false)}
    />

    <ChangePassword
      isOpen={showChangePassword}
      onClose={() => setShowChangePassword(false)}
    />

    <LogoutConfirmation
      isOpen={showLogoutConfirm}
      onClose={() => setShowLogoutConfirm(false)}
      onConfirm={handleLogout}
    />

    {/* Global Search */}
    <GlobalSearch
      isOpen={showGlobalSearch}
      onClose={() => setShowGlobalSearch(false)}
      onNavigate={handleSearchNavigate}
    />
    </>
  );
}
