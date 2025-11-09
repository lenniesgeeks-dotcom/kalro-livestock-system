import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plus, TrendingUp, Droplets, FileText, Download, AlertCircle, Calendar, Eye } from 'lucide-react';
import { animals, milkRecords, type Species, type Lactation } from '../lib/data';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import DockableForm from './DockableForm';
import { AnimalSelector } from './AnimalSelector';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { Textarea } from './ui/textarea';
import AnimalMilkRecords from './AnimalMilkRecords';

interface MilkProductionProps {
  onViewAnimal: (animalId: string) => void;
}

export default function MilkProduction({ onViewAnimal }: MilkProductionProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<Species>("Cattle");
  const [milkDate, setMilkDate] = useState(new Date().toISOString().split('T')[0]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [selectedCertAnimal, setSelectedCertAnimal] = useState('');
  const [selectedCertLactation, setSelectedCertLactation] = useState<string>('all');
  const [selectedCertSpecies, setSelectedCertSpecies] = useState<Species>("Cattle");
  const [showCertPreview, setShowCertPreview] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'word'>('pdf');
  const [viewingAnimalRecords, setViewingAnimalRecords] = useState<string | null>(null);
  
  // Mock lactation data
  const lactations: Lactation[] = [
    {
      id: 'L-001',
      animalId: '1',
      lactationNumber: 1,
      calvingDate: '2023-01-15',
      dryOffDate: '2023-11-15',
      totalDays: 305,
      totalMilk: 5800,
      peakYield: 25.5,
      averageYield: 19.0,
      status: 'Completed'
    },
    {
      id: 'L-002',
      animalId: '1',
      lactationNumber: 2,
      calvingDate: '2024-02-10',
      totalDays: 260,
      totalMilk: 5200,
      peakYield: 23.8,
      averageYield: 20.0,
      status: 'Active'
    },
  ];

  // Get selected animal details
  const selectedAnimal = animals.find(a => a.id === selectedAnimalId);
  
  // Calculate Days in Milk for selected animal
  const calculateDaysInMilk = (animalId: string): number => {
    const animal = animals.find(a => a.id === animalId);
    if (!animal?.lactationStartDate) return 0;
    
    const startDate = new Date(animal.lactationStartDate);
    const currentDate = new Date(milkDate);
    const diffTime = Math.abs(currentDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Validation for milk records
  useEffect(() => {
    const errors: string[] = [];
    
    if (selectedAnimalId && selectedAnimal) {
      // Check if animal is lactating
      if (selectedAnimal.reproductiveStatus !== 'Lactating') {
        errors.push(`${selectedAnimal.tagNumber} is not in lactation. Current status: ${selectedAnimal.reproductiveStatus || 'Unknown'}`);
      }
      
      // Check if animal is dried off
      if (selectedAnimal.dryOffDate) {
        const dryDate = new Date(selectedAnimal.dryOffDate);
        const recordDate = new Date(milkDate);
        if (recordDate >= dryDate) {
          errors.push(`${selectedAnimal.tagNumber} was dried off on ${new Date(selectedAnimal.dryOffDate).toLocaleDateString()}. Cannot add milk records.`);
        }
      }
      
      // Check for duplicate records on same date
      const existingRecord = milkRecords.find(r => 
        r.animalId === selectedAnimalId && r.date === milkDate
      );
      if (existingRecord) {
        errors.push(`Milk record already exists for ${selectedAnimal.tagNumber} on ${new Date(milkDate).toLocaleDateString()}`);
      }
    }
    
    setValidationErrors(errors);
  }, [selectedAnimalId, milkDate, selectedAnimal]);

  // Filter animals by species
  const filterBySpecies = (animalList: typeof animals) => {
    return animalList.filter(a => a.species === selectedSpecies);
  };

  // Get animals with milk records (have been in lactation)
  const animalsWithMilkRecords = animals.filter(animal => {
    return milkRecords.some(record => record.animalId === animal.id);
  });

  // Get available lactation numbers for selected certificate animal
  const getAvailableLactations = (animalId: string): number[] => {
    const animalRecords = milkRecords.filter(r => r.animalId === animalId);
    const lactationNumbers = [...new Set(animalRecords.map(r => r.lactationNumber))];
    return lactationNumbers.sort((a, b) => a - b);
  };

  const lactatingAnimals = filterBySpecies(animals.filter(a => 
    a.reproductiveStatus === 'Lactating' && 
    a.isActive !== false &&
    !a.dryOffDate
  ));

  // Get dry animals
  const dryAnimals = filterBySpecies(animals.filter(a => 
    a.reproductiveStatus === 'Dry' && 
    a.isActive !== false &&
    a.sex === 'Female'
  ));

  // Calculate totals for selected species
  const todaysMilk = milkRecords
    .filter(r => {
      const animal = animals.find(a => a.id === r.animalId);
      return r.date === '2024-10-28' && animal?.species === selectedSpecies;
    })
    .reduce((sum, r) => sum + r.totalYield, 0);

  const weeklyMilk = milkRecords
    .filter(r => {
      const animal = animals.find(a => a.id === r.animalId);
      const recordDate = new Date(r.date);
      const today = new Date('2024-10-28');
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return recordDate >= weekAgo && 
        recordDate <= today && 
        animal?.species === selectedSpecies;
    })
    .reduce((sum, r) => sum + r.totalYield, 0);

  const averageYield = lactatingAnimals.length > 0 ? todaysMilk / lactatingAnimals.length : 0;

  // Animal summary
  const animalMilkSummary = lactatingAnimals.map(animal => {
    const records = milkRecords.filter(r => r.animalId === animal.id);
    const totalYield = records.reduce((sum, r) => sum + r.totalYield, 0);
    const avgYield = records.length > 0 ? totalYield / records.length : 0;
    const lastRecord = records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    const daysInMilk = calculateDaysInMilk(animal.id);
    
    return {
      animal,
      totalYield,
      avgYield,
      lastYield: lastRecord?.totalYield || 0,
      recordCount: records.length,
      daysInMilk,
      lactationNumber: animal.currentLactationNumber || 0,
    };
  }).sort((a, b) => b.lastYield - a.lastYield);

  // Daily production chart
  const dailyProduction = milkRecords
    .filter(r => {
      const animal = animals.find(a => a.id === r.animalId);
      return animal?.species === selectedSpecies;
    })
    .reduce((acc, record) => {
      const existing = acc.find(r => r.date === record.date);
      if (existing) {
        existing.total += record.totalYield;
      } else {
        acc.push({ date: record.date, total: record.totalYield });
      }
      return acc;
    }, [] as Array<{ date: string; total: number }>)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(r => ({
      date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      total: r.total,
    }));

  // Generate lactation curve data for an animal
  const generateLactationCurve = (animalId: string, lactationNum?: number) => {
    const records = milkRecords
      .filter(r => r.animalId === animalId && (!lactationNum || r.lactationNumber === lactationNum))
      .sort((a, b) => a.daysInMilk - b.daysInMilk)
      .map(r => ({
        dim: r.daysInMilk,
        yield: r.totalYield,
        date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }));
    return records;
  };

  // Dry off animal function
  const handleDryOff = (animalId: string) => {
    const animal = animals.find(a => a.id === animalId);
    if (!animal) return;

    // In a real application, this would update the database
    console.log(`Drying off animal ${animal.tagNumber}`);
    alert(`Animal ${animal.tagNumber} has been dried off successfully.\n\nStatus updated to: Dry\nDry-off date: ${new Date().toLocaleDateString()}`);
  };

  // Check animals needing to be dried off (60 days before calving)
  const animalsToDryOff = lactatingAnimals.filter(animal => {
    if (!animal.expectedCalvingDate) return false;
    
    const calvingDate = new Date(animal.expectedCalvingDate);
    const today = new Date();
    const daysToCalving = Math.ceil((calvingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return daysToCalving <= 60 && daysToCalving >= 0;
  });

  // Generate certificate content
  const getCertificateContent = () => {
    if (!selectedCertAnimal) return null;

    const animal = animals.find(a => a.id === selectedCertAnimal);
    if (!animal) return null;

    const animalLactations = lactations.filter(l => l.animalId === selectedCertAnimal);
    const lactationsToInclude = selectedCertLactation === 'all' 
      ? animalLactations 
      : animalLactations.filter(l => l.lactationNumber === parseInt(selectedCertLactation));

    return {
      animal,
      lactations: lactationsToInclude,
    };
  };

  // Download Lactation Certificate
  const downloadCertificate = (format: 'pdf' | 'excel' | 'word') => {
    const certData = getCertificateContent();
    if (!certData) {
      alert('Please select an animal');
      return;
    }

    const { animal, lactations: lactationsToInclude } = certData;

    // Create certificate content
    let certificateContent = `
╔════════════════════════════════════════════════════════════════╗
║                    LACTATION CERTIFICATE                        ║
║                   KALRO NAIVASHA RESEARCH FARM                  ║
╚════════════════════════════════════════════════════════════════╝

ANIMAL INFORMATION
─────────────────────────────────────────────────────────────────
Tag Number:        ${animal.tagNumber}
Name:              ${animal.name || 'N/A'}
Species:           ${animal.species}
Breed:             ${animal.breed}
Farm:              ${animal.farm}
Program:           ${animal.program}
Total Parity:      ${animal.parity || 0}

LACTATION RECORDS
─────────────────────────────────────────────────────────────────
`;

    lactationsToInclude.forEach(lact => {
      const records = milkRecords.filter(r => 
        r.animalId === selectedCertAnimal && r.lactationNumber === lact.lactationNumber
      );
      
      certificateContent += `
LACTATION ${lact.lactationNumber}
  Calving Date:     ${new Date(lact.calvingDate).toLocaleDateString()}
  Status:           ${lact.status}
  Days in Lactation: ${lact.totalDays || 'Ongoing'}
  Total Milk:       ${lact.totalMilk?.toFixed(1) || 'N/A'} Liters
  Peak Yield:       ${lact.peakYield?.toFixed(1) || 'N/A'} L/day
  Average Yield:    ${lact.averageYield?.toFixed(1) || 'N/A'} L/day
  Records Count:    ${records.length}
${lact.dryOffDate ? `  Dry-off Date:     ${new Date(lact.dryOffDate).toLocaleDateString()}` : ''}

`;
    });

    certificateContent += `
─────────────────────────────────────────────────────────────────
Certificate Generated: ${new Date().toLocaleString()}
Generated By: KALRO Livestock Management System
─────────────────────────────────────────────────────────────────

This certificate is a true record of the lactation performance
for the above-mentioned animal as maintained in the KALRO 
Naivasha Livestock Management System.

═════════════════════════════════════════════════════════════════
`;

    // Determine file extension and MIME type based on format
    let mimeType: string;
    let fileExtension: string;
    
    if (format === 'pdf') {
      mimeType = 'application/pdf';
      fileExtension = 'pdf';
      // In a real application, you would use a library like jsPDF to create actual PDF
      alert('PDF generation requires a PDF library. For now, downloading as text file.\n\nIn production, this will generate a properly formatted PDF document.');
      mimeType = 'text/plain';
      fileExtension = 'txt';
    } else if (format === 'excel') {
      mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      fileExtension = 'xlsx';
      // In a real application, you would use a library like xlsx to create actual Excel file
      alert('Excel generation requires an Excel library. For now, downloading as text file.\n\nIn production, this will generate a properly formatted Excel spreadsheet.');
      mimeType = 'text/plain';
      fileExtension = 'txt';
    } else {
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      fileExtension = 'docx';
      // In a real application, you would use a library like docx to create actual Word file
      alert('Word generation requires a Word library. For now, downloading as text file.\n\nIn production, this will generate a properly formatted Word document.');
      mimeType = 'text/plain';
      fileExtension = 'txt';
    }

    const blob = new Blob([certificateContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lactation_Certificate_${animal.tagNumber}_${new Date().toISOString().split('T')[0]}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // If viewing individual animal records, show that component
  if (viewingAnimalRecords) {
    return (
      <AnimalMilkRecords 
        animalId={viewingAnimalRecords} 
        onBack={() => setViewingAnimalRecords(null)} 
      />
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-stone-900 mb-2">Milk Production Tracking</h1>
        <p className="text-stone-500">
          Monitor and manage milk production across cattle and goat herds
        </p>
      </div>

      {/* Alerts for animals needing dry-off */}
      {animalsToDryOff.length > 0 && (
        <Alert className="bg-orange-50 border-orange-200">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>{animalsToDryOff.length} animal(s)</strong> need to be dried off (60 days to calving):
            <ul className="list-disc list-inside mt-1">
              {animalsToDryOff.slice(0, 3).map(animal => (
                <li key={animal.id}>
                  {animal.tagNumber} - Expected calving: {animal.expectedCalvingDate ? new Date(animal.expectedCalvingDate).toLocaleDateString() : 'N/A'}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Tabs for Cattle and Goats */}
      <Tabs value={selectedSpecies} onValueChange={(value) => setSelectedSpecies(value as Species)} className="space-y-4">
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="Cattle">Cattle Milk Production</TabsTrigger>
            <TabsTrigger value="Goat">Goat Milk Production</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            {/* Record Milk Yield */}
            <DockableForm
              trigger={
                <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Milk Yield
                </Button>
              }
              title={`Record Milk Yield - ${selectedSpecies}`}
              description="Enter daily milk production for a lactating animal"
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button 
                    className="text-white hover:opacity-90" 
                    style={{ backgroundColor: '#00a652' }}
                    disabled={validationErrors.length > 0}
                  >
                    Save Record
                  </Button>
                </div>
              }
            >
              <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                <div className="space-y-4">
                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800 text-sm">
                      <strong>Note:</strong> Only animals in active lactation can have milk records added. 
                      The lactation number and days in milk are automatically calculated.
                    </AlertDescription>
                  </Alert>

                  <AnimalSelector
                    id="milkAnimal"
                    label={`Select ${selectedSpecies} (Lactating Only)`}
                    value={selectedAnimalId}
                    onChange={setSelectedAnimalId}
                    placeholder="Search by tag number, name, or breed..."
                    speciesFilter={selectedSpecies}
                    onSpeciesFilterChange={setSelectedSpecies}
                    showSpeciesFilter={false}
                    filterPredicate={(animal) => 
                      animal.reproductiveStatus === 'Lactating' && 
                      animal.isActive !== false &&
                      !animal.dryOffDate
                    }
                  />

                  {/* Validation Errors */}
                  {validationErrors.length > 0 && (
                    <Alert className="bg-red-50 border-red-200">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800">
                        <ul className="list-disc list-inside space-y-1">
                          {validationErrors.map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Auto-populated lactation info */}
                  {selectedAnimal && validationErrors.length === 0 && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-2">
                      <h4 className="font-medium text-green-900">Lactation Information</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-green-700">Lactation Number:</span>
                          <span className="ml-2 font-medium">{selectedAnimal.currentLactationNumber || 1}</span>
                        </div>
                        <div>
                          <span className="text-green-700">Days in Milk:</span>
                          <span className="ml-2 font-medium">{calculateDaysInMilk(selectedAnimalId)} days</span>
                        </div>
                        <div>
                          <span className="text-green-700">Parity:</span>
                          <span className="ml-2 font-medium">{selectedAnimal.parity || 0}</span>
                        </div>
                        <div>
                          <span className="text-green-700">Lactation Started:</span>
                          <span className="ml-2 font-medium">
                            {selectedAnimal.lactationStartDate 
                              ? new Date(selectedAnimal.lactationStartDate).toLocaleDateString()
                              : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="milkDate">Date *</Label>
                    <Input 
                      id="milkDate" 
                      type="date" 
                      value={milkDate}
                      onChange={(e) => setMilkDate(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="morning">Morning Yield (Liters) *</Label>
                      <Input id="morning" type="number" step="0.1" placeholder="0.0" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="evening">Evening Yield (Liters) *</Label>
                      <Input id="evening" type="number" step="0.1" placeholder="0.0" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="milkNotes">Notes (Optional)</Label>
                    <Textarea 
                      id="milkNotes" 
                      placeholder="Any observations about milk quality, animal health, etc."
                      rows={3}
                    />
                  </div>
                </div>
              </ScrollArea>
            </DockableForm>

            {/* Dry Off Animal */}
            <DockableForm
              trigger={
                <Button variant="outline">
                  <Calendar className="h-4 w-4 mr-2" />
                  Dry Off Animal
                </Button>
              }
              title="Dry Off Lactating Animal"
              description="End lactation for an animal (typically 60 days before calving)"
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                    Confirm Dry Off
                  </Button>
                </div>
              }
            >
              <div className="space-y-4">
                <Alert className="bg-orange-50 border-orange-200">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-800 text-sm">
                    <strong>Dry Off Period:</strong> Animals should be dried off 60 days before expected calving.
                    This allows the udder to rest and prepare for the next lactation.
                  </AlertDescription>
                </Alert>

                <AnimalSelector
                  id="dryOffAnimal"
                  label="Select Animal to Dry Off"
                  value={selectedAnimalId}
                  onChange={setSelectedAnimalId}
                  placeholder="Search lactating animals..."
                  speciesFilter={selectedSpecies}
                  onSpeciesFilterChange={setSelectedSpecies}
                  showSpeciesFilter={true}
                  filterPredicate={(animal) => 
                    animal.reproductiveStatus === 'Lactating' && 
                    animal.isActive !== false &&
                    !animal.dryOffDate
                  }
                />

                <div className="space-y-2">
                  <Label htmlFor="dryOffDate">Dry Off Date *</Label>
                  <Input id="dryOffDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedCalving">Expected Calving/Kidding Date</Label>
                  <Input id="expectedCalving" type="date" />
                  <p className="text-xs text-stone-500">Used to calculate optimal dry-off timing</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dryOffReason">Reason for Drying Off</Label>
                  <Select>
                    <SelectTrigger id="dryOffReason">
                      <SelectValue placeholder="Select reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Scheduled Dry Period (60 days)</SelectItem>
                      <SelectItem value="low_production">Low Milk Production</SelectItem>
                      <SelectItem value="health">Health Concerns</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dryOffNotes">Notes</Label>
                  <Textarea 
                    id="dryOffNotes" 
                    placeholder="Last milk yield, udder condition, treatment given, etc."
                    rows={3}
                  />
                </div>
              </div>
            </DockableForm>

            {/* Generate Certificate */}
            <DockableForm
              trigger={
                <Button variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Lactation Certificate
                </Button>
              }
              title="Generate Lactation Certificate"
              description="Create and download a lactation performance certificate"
              footer={
                <div className="flex justify-between items-center w-full">
                  <div className="flex gap-2">
                    <Button 
                      variant="outline"
                      onClick={() => setShowCertPreview(!showCertPreview)}
                      disabled={!selectedCertAnimal}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      {showCertPreview ? 'Hide Preview' : 'Show Preview'}
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline">Cancel</Button>
                    <Button 
                      className="text-white hover:opacity-90" 
                      style={{ backgroundColor: '#00a652' }}
                      onClick={() => downloadCertificate(exportFormat)}
                      disabled={!selectedCertAnimal}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download as {exportFormat.toUpperCase()}
                    </Button>
                  </div>
                </div>
              }
            >
              <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="certSpecies">Species</Label>
                    <Select value={selectedCertSpecies} onValueChange={(value) => {
                      setSelectedCertSpecies(value as Species);
                      setSelectedCertAnimal('');
                      setShowCertPreview(false);
                      setSelectedCertLactation('all');
                    }}>
                      <SelectTrigger id="certSpecies">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cattle">Cattle</SelectItem>
                        <SelectItem value="Goat">Goat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <AnimalSelector
                    id="certAnimal"
                    label={`Select ${selectedCertSpecies} (With Milk Records Only)`}
                    value={selectedCertAnimal}
                    onChange={(value) => {
                      setSelectedCertAnimal(value);
                      setShowCertPreview(false);
                      setSelectedCertLactation('all');
                    }}
                    placeholder="Search by tag number, name, or breed..."
                    speciesFilter={selectedCertSpecies}
                    onSpeciesFilterChange={setSelectedCertSpecies}
                    showSpeciesFilter={false}
                    filterPredicate={(animal) => {
                      // Only show animals with milk records and matching species
                      return animalsWithMilkRecords.some(a => a.id === animal.id) && 
                             animal.species === selectedCertSpecies;
                    }}
                  />

                  {selectedCertAnimal && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="certLactation">Lactation Selection</Label>
                        <Select value={selectedCertLactation} onValueChange={setSelectedCertLactation}>
                          <SelectTrigger id="certLactation">
                            <SelectValue placeholder="Select lactation" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Lactations</SelectItem>
                            {getAvailableLactations(selectedCertAnimal).map(lactNum => (
                              <SelectItem key={lactNum} value={lactNum.toString()}>
                                Lactation {lactNum}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-stone-500">
                          Only available lactations for this animal are shown
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="exportFormat">Export Format</Label>
                        <Select value={exportFormat} onValueChange={(value) => setExportFormat(value as any)}>
                          <SelectTrigger id="exportFormat">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pdf">PDF Document</SelectItem>
                            <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                            <SelectItem value="word">Word Document</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Certificate Preview */}
                      {showCertPreview && getCertificateContent() && (
                        <div className="border border-stone-200 rounded-lg p-4 bg-white">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-stone-900">Certificate Preview</h4>
                            <Badge variant="outline">Preview Mode</Badge>
                          </div>
                          <div className="bg-stone-50 p-4 rounded border border-stone-200 font-mono text-xs whitespace-pre-wrap max-h-96 overflow-y-auto">
{`╔════════════════════════════════════════════════════════════════╗
║                    LACTATION CERTIFICATE                        ║
║                   KALRO NAIVASHA RESEARCH FARM                  ║
╚════════════════════════════════════════════════════════════════╝

ANIMAL INFORMATION
─────────────────────────────────────────────────────────────────
Tag Number:        ${getCertificateContent()?.animal.tagNumber}
Name:              ${getCertificateContent()?.animal.name || 'N/A'}
Species:           ${getCertificateContent()?.animal.species}
Breed:             ${getCertificateContent()?.animal.breed}
Farm:              ${getCertificateContent()?.animal.farm}
Program:           ${getCertificateContent()?.animal.program}
Total Parity:      ${getCertificateContent()?.animal.parity || 0}

LACTATION RECORDS
─────────────────────────────────────────────────────────────────
${getCertificateContent()?.lactations.map(lact => {
  const records = milkRecords.filter(r => 
    r.animalId === selectedCertAnimal && r.lactationNumber === lact.lactationNumber
  );
  return `
LACTATION ${lact.lactationNumber}
  Calving Date:     ${new Date(lact.calvingDate).toLocaleDateString()}
  Status:           ${lact.status}
  Days in Lactation: ${lact.totalDays || 'Ongoing'}
  Total Milk:       ${lact.totalMilk?.toFixed(1) || 'N/A'} Liters
  Peak Yield:       ${lact.peakYield?.toFixed(1) || 'N/A'} L/day
  Average Yield:    ${lact.averageYield?.toFixed(1) || 'N/A'} L/day
  Records Count:    ${records.length}
${lact.dryOffDate ? `  Dry-off Date:     ${new Date(lact.dryOffDate).toLocaleDateString()}` : ''}
`;
}).join('\n')}

─────────────────────────────────────────────────────────────────
Certificate Generated: ${new Date().toLocaleString()}
Generated By: KALRO Livestock Management System
─────────────────────────────────────────────────────────────────

This certificate is a true record of the lactation performance
for the above-mentioned animal as maintained in the KALRO 
Naivasha Livestock Management System.

═════════════════════════════════════════════════════════════════`}
                          </div>
                          <p className="text-xs text-stone-500 mt-2">
                            This is a preview. Click "Download" to export in your selected format.
                          </p>
                        </div>
                      )}

                      {!showCertPreview && (
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <h4 className="font-medium text-blue-900 mb-2">Ready to Generate</h4>
                          <p className="text-sm text-blue-800">
                            Click "Show Preview" to preview the certificate before downloading,
                            or click "Download" to export directly in {exportFormat.toUpperCase()} format.
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {!selectedCertAnimal && (
                    <Alert className="bg-amber-50 border-amber-200">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-amber-800">
                        Please select an animal that has milk production records to generate a certificate.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </ScrollArea>
            </DockableForm>
          </div>
        </div>

        {/* Cattle Tab Content */}
        <TabsContent value="Cattle" className="space-y-4">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Today's Production
                  <Droplets className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{todaysMilk.toFixed(1)} L</div>
                <p className="text-xs text-stone-500">Cattle only</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Weekly Production
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{weeklyMilk.toFixed(1)} L</div>
                <p className="text-xs text-stone-500">Last 7 days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Average Yield
                  <Droplets className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{averageYield.toFixed(1)} L</div>
                <p className="text-xs text-stone-500">Per cow per day</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Lactating Cows
                  <Droplets className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{lactatingAnimals.length}</div>
                <p className="text-xs text-stone-500">In production</p>
              </CardContent>
            </Card>
          </div>

          {/* Dry Cows Summary */}
          {dryAnimals.length > 0 && (
            <Card className="bg-amber-50 border-amber-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Dry {selectedSpecies === 'Cattle' ? 'Cows' : 'Does'}</span>
                  <Badge variant="outline" className="bg-white">{dryAnimals.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dryAnimals.slice(0, 5).map(animal => (
                    <div key={animal.id} className="flex justify-between items-center text-sm">
                      <span className="font-medium">{animal.tagNumber}</span>
                      <span className="text-stone-600">{animal.name || 'N/A'}</span>
                      <span className="text-xs text-stone-500">
                        {animal.expectedCalvingDate 
                          ? `Expected: ${new Date(animal.expectedCalvingDate).toLocaleDateString()}`
                          : 'No calving date set'}
                      </span>
                    </div>
                  ))}
                  {dryAnimals.length > 5 && (
                    <p className="text-xs text-stone-500 mt-2">
                      +{dryAnimals.length - 5} more dry {selectedSpecies === 'Cattle' ? 'cows' : 'does'}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Daily Production Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Production Trend - {selectedSpecies}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dailyProduction}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="date" stroke="#78716c" />
                  <YAxis stroke="#78716c" label={{ value: 'Liters', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" fill="#3b82f6" name="Total Yield (L)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Production Summary Table */}
          <Card>
            <CardHeader>
              <CardTitle>Lactating Cows - Production Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Tag Number</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Lactation #</TableHead>
                    <TableHead>DIM</TableHead>
                    <TableHead>Last Yield</TableHead>
                    <TableHead>Avg Yield</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {animalMilkSummary.map((summary, index) => (
                    <TableRow key={summary.animal.id}>
                      <TableCell>
                        {index === 0 && <span className="text-amber-500">🥇</span>}
                        {index === 1 && <span className="text-stone-400">🥈</span>}
                        {index === 2 && <span className="text-amber-700">🥉</span>}
                        {index > 2 && <span className="text-stone-500">{index + 1}</span>}
                      </TableCell>
                      <TableCell>{summary.animal.tagNumber}</TableCell>
                      <TableCell>{summary.animal.name || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{summary.lactationNumber}</Badge>
                      </TableCell>
                      <TableCell>{summary.daysInMilk} days</TableCell>
                      <TableCell>{summary.lastYield.toFixed(1)} L</TableCell>
                      <TableCell>{summary.avgYield.toFixed(1)} L</TableCell>
                      <TableCell>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            variant="link"
                            className="text-blue-700 p-0 h-auto"
                            onClick={() => setViewingAnimalRecords(summary.animal.id)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View Records
                          </Button>
                          <Button
                            variant="link"
                            className="text-green-700 p-0 h-auto"
                            onClick={() => onViewAnimal(summary.animal.id)}
                          >
                            Details
                          </Button>
                          {summary.daysInMilk > 245 && (
                            <Button
                              variant="link"
                              className="text-orange-700 p-0 h-auto"
                              onClick={() => handleDryOff(summary.animal.id)}
                            >
                              Dry Off
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Goat Tab Content - Similar structure */}
        <TabsContent value="Goat" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Today's Production
                  <Droplets className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{todaysMilk.toFixed(1)} L</div>
                <p className="text-xs text-stone-500">Goats only</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Weekly Production
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{weeklyMilk.toFixed(1)} L</div>
                <p className="text-xs text-stone-500">Last 7 days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Average Yield
                  <Droplets className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{averageYield.toFixed(1)} L</div>
                <p className="text-xs text-stone-500">Per doe per day</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Lactating Does
                  <Droplets className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{lactatingAnimals.length}</div>
                <p className="text-xs text-stone-500">In production</p>
              </CardContent>
            </Card>
          </div>

          {/* Dry Does Summary */}
          {dryAnimals.length > 0 && (
            <Card className="bg-amber-50 border-amber-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Dry Does</span>
                  <Badge variant="outline" className="bg-white">{dryAnimals.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dryAnimals.slice(0, 5).map(animal => (
                    <div key={animal.id} className="flex justify-between items-center text-sm">
                      <span className="font-medium">{animal.tagNumber}</span>
                      <span className="text-stone-600">{animal.name || 'N/A'}</span>
                      <span className="text-xs text-stone-500">
                        {animal.expectedCalvingDate 
                          ? `Expected: ${new Date(animal.expectedCalvingDate).toLocaleDateString()}`
                          : 'No kidding date set'}
                      </span>
                    </div>
                  ))}
                  {dryAnimals.length > 5 && (
                    <p className="text-xs text-stone-500 mt-2">
                      +{dryAnimals.length - 5} more dry does
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Daily Production Trend - Goats</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dailyProduction}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="date" stroke="#78716c" />
                  <YAxis stroke="#78716c" label={{ value: 'Liters', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" fill="#3b82f6" name="Total Yield (L)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lactating Does - Production Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tag Number</TableHead>
                    <TableHead>Lactation #</TableHead>
                    <TableHead>DIM</TableHead>
                    <TableHead>Last Yield</TableHead>
                    <TableHead>Avg Yield</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {animalMilkSummary.map((summary) => (
                    <TableRow key={summary.animal.id}>
                      <TableCell>{summary.animal.tagNumber}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{summary.lactationNumber}</Badge>
                      </TableCell>
                      <TableCell>{summary.daysInMilk} days</TableCell>
                      <TableCell>{summary.lastYield.toFixed(1)} L</TableCell>
                      <TableCell>{summary.avgYield.toFixed(1)} L</TableCell>
                      <TableCell>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            variant="link"
                            className="text-blue-700 p-0 h-auto"
                            onClick={() => setViewingAnimalRecords(summary.animal.id)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View Records
                          </Button>
                          <Button
                            variant="link"
                            className="text-green-700 p-0 h-auto"
                            onClick={() => onViewAnimal(summary.animal.id)}
                          >
                            Details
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
      </Tabs>
    </div>
  );
}
