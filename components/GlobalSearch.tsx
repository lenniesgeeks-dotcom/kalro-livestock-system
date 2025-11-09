import { useState, useEffect } from 'react';
import { 
  Search, 
  FileText, 
  ClipboardList, 
  Heart, 
  Activity, 
  DollarSign, 
  Milk,
  Scale,
  Package,
  Users,
  ArrowRight,
  X
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: any;
  data?: any;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (view: string, data?: any) => void;
}

export default function GlobalSearch({ isOpen, onClose, onNavigate }: GlobalSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Mock data - In production, this would come from a database/API
  const searchableData = [
    // Animals
    { id: 'A001', title: 'Friesian Cow - KLR-001', description: 'Female, Born: 2020-03-15, Dam: KLR-M45', category: 'Animals', icon: ClipboardList, view: 'registry' },
    { id: 'A002', title: 'Ayrshire Bull - KLR-002', description: 'Male, Born: 2019-11-20, Sire: KLR-B12', category: 'Animals', icon: ClipboardList, view: 'registry' },
    { id: 'A003', title: 'Jersey Heifer - KLR-003', description: 'Female, Born: 2021-05-08, Dam: KLR-J34', category: 'Animals', icon: ClipboardList, view: 'registry' },
    { id: 'A004', title: 'Guernsey Cow - KLR-004', description: 'Female, Born: 2018-07-22, In Milk', category: 'Animals', icon: ClipboardList, view: 'registry' },
    { id: 'A005', title: 'Sahiwal Cow - NSS-045', description: 'Female, Born: 2019-02-14, NSS Program', category: 'Animals', icon: ClipboardList, view: 'registry' },
    
    // Breeding Records
    { id: 'B001', title: 'AI Service - KLR-001', description: 'Date: 2024-10-15, Bull: KLR-B12, Status: Confirmed Pregnant', category: 'Breeding', icon: Heart, view: 'breeding' },
    { id: 'B002', title: 'Natural Breeding - KLR-003', description: 'Date: 2024-09-20, Bull: NSS-023', category: 'Breeding', icon: Heart, view: 'breeding' },
    { id: 'B003', title: 'Pregnancy Check - KLR-004', description: 'Date: 2024-10-01, Result: Positive, Expected: 2025-07-15', category: 'Breeding', icon: Heart, view: 'pregnancy-mortality' },
    
    // Health Records
    { id: 'H001', title: 'Vaccination - FMD', description: 'Herd Vaccination, Date: 2024-10-01, 45 animals', category: 'Health', icon: Activity, view: 'health' },
    { id: 'H002', title: 'Treatment - KLR-002', description: 'Mastitis Treatment, Date: 2024-10-20, Dr. Mwangi', category: 'Health', icon: Activity, view: 'health' },
    { id: 'H003', title: 'Deworming Schedule', description: 'Quarterly deworming, Next due: 2024-11-15', category: 'Health', icon: Activity, view: 'health' },
    
    // Milk Production
    { id: 'M001', title: 'Daily Production Report', description: 'October 28, 2024 - Total: 450L from 35 cows', category: 'Production', icon: Milk, view: 'milk' },
    { id: 'M002', title: 'Top Producer - KLR-001', description: 'October Average: 18.5L per day', category: 'Production', icon: Milk, view: 'milk' },
    
    // Growth/Weight Records
    { id: 'W001', title: 'Weight Record - KLR-003', description: 'Latest: 380 kg (2024-10-25), Gain: +25kg', category: 'Growth', icon: Scale, view: 'growth-tracking' },
    { id: 'W002', title: 'Growth Monitoring - Heifers', description: 'Group weigh-in scheduled: 2024-11-05', category: 'Growth', icon: Scale, view: 'growth-tracking' },
    
    // Financial Records
    { id: 'F001', title: 'Milk Sales - October 2024', description: 'Revenue: KES 189,000 from 4,500L', category: 'Financial', icon: DollarSign, view: 'financial' },
    { id: 'F002', title: 'Feed Purchase - Concentrates', description: 'Expense: KES 45,000, Supplier: Unga Feeds', category: 'Financial', icon: DollarSign, view: 'financial' },
    { id: 'F003', title: 'Veterinary Services', description: 'Monthly expense: KES 12,500', category: 'Financial', icon: DollarSign, view: 'financial' },
    
    // Inventory
    { id: 'I001', title: 'Concentrate Feed Stock', description: 'Current: 850 kg, Reorder level: 500 kg', category: 'Inventory', icon: Package, view: 'inventory' },
    { id: 'I002', title: 'Hay Bales', description: 'Stock: 120 bales, Location: Main Farm Store', category: 'Inventory', icon: Package, view: 'inventory' },
    
    // Reports
    { id: 'R001', title: 'Monthly Herd Report', description: 'October 2024 - Comprehensive herd statistics', category: 'Reports', icon: FileText, view: 'reports' },
    { id: 'R002', title: 'Breeding Performance Report', description: 'Q3 2024 - Conception rates and calving data', category: 'Reports', icon: FileText, view: 'reports' },
    
    // Users
    { id: 'U001', title: 'Dr. Sarah Mwangi', description: 'Veterinary Officer - Main Farm', category: 'Users', icon: Users, view: 'users' },
    { id: 'U002', title: 'John Kamau', description: 'Farm Manager - All Farms', category: 'Users', icon: Users, view: 'users' },
  ];

  // Search function
  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      setSelectedIndex(0);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = searchableData.filter(item => 
      item.title.toLowerCase().includes(query) || 
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );

    setResults(filtered);
    setSelectedIndex(0);
  }, [searchQuery]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (results[selectedIndex]) {
            handleSelectResult(results[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          handleClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  const handleSelectResult = (result: SearchResult) => {
    if (onNavigate && result.view) {
      onNavigate(result.view, result.data);
    }
    handleClose();
  };

  const handleClose = () => {
    setSearchQuery('');
    setResults([]);
    setSelectedIndex(0);
    onClose();
  };

  // Group results by category
  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.category]) {
      acc[result.category] = [];
    }
    acc[result.category].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0 gap-0">
        {/* Accessible title and description (visually hidden) */}
        <DialogTitle className="sr-only">Global Search</DialogTitle>
        <DialogDescription className="sr-only">
          Search across the entire system for animals, records, reports, and more.
        </DialogDescription>
        
        {/* Search Input */}
        <div className="flex items-center border-b border-stone-200 px-4 py-3">
          <Search className="h-5 w-5 text-stone-400 mr-3" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search animals, records, reports, and more..."
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="ml-2 p-1 hover:bg-stone-100 rounded"
            >
              <X className="h-4 w-4 text-stone-400" />
            </button>
          )}
        </div>

        {/* Results */}
        <ScrollArea className="max-h-[500px]">
          {searchQuery && results.length === 0 && (
            <div className="px-4 py-8 text-center">
              <Search className="h-12 w-12 text-stone-300 mx-auto mb-3" />
              <p className="text-stone-500">No results found for "{searchQuery}"</p>
              <p className="text-sm text-stone-400 mt-1">Try different keywords or check spelling</p>
            </div>
          )}

          {!searchQuery && (
            <div className="px-4 py-8 text-center">
              <Search className="h-12 w-12 text-stone-300 mx-auto mb-3" />
              <p className="text-stone-600">Search across the entire system</p>
              <p className="text-sm text-stone-400 mt-1">
                Find animals, breeding records, health data, financial records, and more
              </p>
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                <Badge variant="outline" className="text-xs">Try: "KLR-001"</Badge>
                <Badge variant="outline" className="text-xs">Try: "vaccination"</Badge>
                <Badge variant="outline" className="text-xs">Try: "milk sales"</Badge>
              </div>
            </div>
          )}

          {Object.keys(groupedResults).length > 0 && (
            <div className="py-2">
              {Object.entries(groupedResults).map(([category, items]) => (
                <div key={category} className="mb-4">
                  <div className="px-4 py-2 text-xs text-stone-500 uppercase tracking-wider">
                    {category}
                  </div>
                  {items.map((result, index) => {
                    const Icon = result.icon;
                    const globalIndex = results.indexOf(result);
                    const isSelected = globalIndex === selectedIndex;
                    
                    return (
                      <button
                        key={result.id}
                        onClick={() => handleSelectResult(result)}
                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                        className={`w-full px-4 py-3 flex items-start gap-3 hover:bg-stone-50 transition-colors ${
                          isSelected ? 'bg-stone-100' : ''
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-green-50 flex-shrink-0">
                          <Icon className="h-4 w-4 text-green-600" />
                        </div>
                        <div className="flex-1 text-left">
                          <div className="font-medium text-stone-900">{result.title}</div>
                          <div className="text-sm text-stone-500 mt-0.5">{result.description}</div>
                        </div>
                        <ArrowRight className={`h-4 w-4 text-stone-400 mt-2 flex-shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="border-t border-stone-200 px-4 py-2 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-stone-300 rounded text-xs">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border border-stone-300 rounded text-xs">↓</kbd>
              <span>Navigate</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-stone-300 rounded text-xs">Enter</kbd>
              <span>Select</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-stone-300 rounded text-xs">Esc</kbd>
              <span>Close</span>
            </div>
          </div>
          {results.length > 0 && (
            <div className="text-xs text-stone-500">
              {results.length} result{results.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
