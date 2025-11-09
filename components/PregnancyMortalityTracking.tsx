import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Plus, Heart, AlertTriangle, Baby, Repeat, Skull, Calendar } from 'lucide-react';
import DockableForm from './DockableForm';
import ExportData from './ExportData';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { AnimalSelector } from './AnimalSelector';
import { ScrollArea } from './ui/scroll-area';
import { animals, breedingEvents, semenInventory, type Species } from '../lib/data';

interface PregnancyRecord {
  id: string;
  animalId: string;
  animalName: string;
  tagNumber: string;
  breedingDate: string;
  confirmationDate: string;
  expectedDueDate: string;
  actualBirthDate?: string;
  pregnancyStatus: 'Confirmed' | 'Expected' | 'Delivered' | 'Repeat' | 'Failed';
  method: 'Natural' | 'AI';
  bullSire: string;
  notes?: string;
}

interface MortalityRecord {
  id: string;
  animalId: string;
  animalName: string;
  tagNumber: string;
  dateOfDeath: string;
  age: string;
  cause: string;
  category: 'Disease' | 'Accident' | 'Predation' | 'Unknown' | 'Euthanasia' | 'Natural';
  location: string;
  postMortem: boolean;
  reportedBy: string;
  notes?: string;
}

export default function PregnancyMortalityTracking() {
  // State for animal selection and species filtering
  const [selectedPregnancyAnimalId, setSelectedPregnancyAnimalId] = useState('');
  
  // State for auto-populated breeding data
  const [breedingDate, setBreedingDate] = useState('');
  const [breedingMethod, setBreedingMethod] = useState('');
  const [bullSire, setBullSire] = useState('');
  const [confirmationDate, setConfirmationDate] = useState('');
  const [pregnancyStatus, setPregnancyStatus] = useState('');
  const [pregnancySpeciesFilter, setPregnancySpeciesFilter] = useState<Species | "All">("Cattle");
  const [selectedBirthAnimalId, setSelectedBirthAnimalId] = useState('');
  const [birthSpeciesFilter, setBirthSpeciesFilter] = useState<Species | "All">("Cattle");
  const [selectedMortalityAnimalId, setSelectedMortalityAnimalId] = useState('');
  const [mortalitySpeciesFilter, setMortalitySpeciesFilter] = useState<Species | "All">("All");

  // Get list of served animals (animals with breeding events)
  const servedAnimalIds = new Set(breedingEvents.map(event => event.animalId));
  
  // Auto-populate breeding data when animal is selected
  useEffect(() => {
    if (!selectedPregnancyAnimalId) {
      // Clear fields when no animal selected
      setBreedingDate('');
      setBreedingMethod('');
      setBullSire('');
      return;
    }
    
    // Find the most recent breeding event for the selected animal
    const animalBreedingEvents = breedingEvents
      .filter(event => event.animalId === selectedPregnancyAnimalId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (animalBreedingEvents.length > 0) {
      const latestBreeding = animalBreedingEvents[0];
      setBreedingDate(latestBreeding.date);
      setBreedingMethod(latestBreeding.method);
      
      // Get bull/sire information
      if (latestBreeding.method === 'AI' && latestBreeding.semenId) {
        const semen = semenInventory.find(s => s.id === latestBreeding.semenId);
        if (semen) {
          setBullSire(`${semen.bullName} - ${semen.bullBreed} (AI)`);
        }
      } else if (latestBreeding.sireId) {
        const sire = animals.find(a => a.id === latestBreeding.sireId);
        if (sire) {
          setBullSire(`${sire.tagNumber} - ${sire.name || sire.breed} (Natural)`);
        }
      }
    }
  }, [selectedPregnancyAnimalId]);
  
  // Mock pregnancy data
  const pregnancyRecords: PregnancyRecord[] = [
    {
      id: 'PR-001',
      animalId: 'A002',
      animalName: 'Daisy',
      tagNumber: 'NSS-23-045',
      breedingDate: '2024-01-10',
      confirmationDate: '2024-02-20',
      expectedDueDate: '2024-10-20',
      pregnancyStatus: 'Confirmed',
      method: 'AI',
      bullSire: 'Elite Bull #123',
    },
    {
      id: 'PR-002',
      animalId: 'A005',
      animalName: 'Rosie',
      tagNumber: 'DCRS-23-089',
      breedingDate: '2023-12-15',
      confirmationDate: '2024-01-25',
      expectedDueDate: '2024-09-25',
      actualBirthDate: '2024-09-20',
      pregnancyStatus: 'Delivered',
      method: 'Natural',
      bullSire: 'Champion - NSS-22-001',
    },
    {
      id: 'PR-003',
      animalId: 'A007',
      animalName: 'Luna',
      tagNumber: 'NSS-24-012',
      breedingDate: '2024-02-05',
      confirmationDate: '2024-03-15',
      expectedDueDate: '2024-11-15',
      pregnancyStatus: 'Repeat',
      method: 'AI',
      bullSire: 'Elite Bull #156',
      notes: 'Failed to conceive, scheduled for repeat breeding',
    },
  ];

  // Mock mortality data
  const mortalityRecords: MortalityRecord[] = [
    {
      id: 'MR-001',
      animalId: 'A045',
      animalName: 'Buttercup',
      tagNumber: 'DCRS-23-156',
      dateOfDeath: '2024-01-15',
      age: '2 years 3 months',
      cause: 'Pneumonia',
      category: 'Disease',
      location: 'Main Farm - Barn 2',
      postMortem: true,
      reportedBy: 'Dr. Sarah Njeri',
      notes: 'Severe respiratory distress, treated but did not respond',
    },
    {
      id: 'MR-002',
      animalId: 'A089',
      animalName: 'Calf #89',
      tagNumber: 'NSS-24-089',
      dateOfDeath: '2024-03-10',
      age: '5 days',
      cause: 'Neonatal complications',
      category: 'Disease',
      location: 'Top Farm - Calf Pen',
      postMortem: false,
      reportedBy: 'Moses Kipchoge',
      notes: 'Weak at birth, failed to thrive',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-stone-900 mb-2">Pregnancy & Mortality Tracking</h1>
        <p className="text-stone-500">
          Monitor pregnancies, calving/kidding events, repeat breeders, and mortality records
        </p>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Alert className="bg-orange-50 border-orange-200">
          <Calendar className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>3 animals</strong> are due for calving/kidding in the next 2 weeks
          </AlertDescription>
        </Alert>
        <Alert className="bg-red-50 border-red-200">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>2 repeat breeders</strong> require veterinary attention
          </AlertDescription>
        </Alert>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="pregnancy" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pregnancy">Pregnancy Tracking</TabsTrigger>
          <TabsTrigger value="calving">Calving/Kidding</TabsTrigger>
          <TabsTrigger value="repeats">Repeat Breeders</TabsTrigger>
          <TabsTrigger value="mortality">Mortality Records</TabsTrigger>
        </TabsList>

        {/* Pregnancy Tracking Tab */}
        <TabsContent value="pregnancy" className="space-y-4">
          <div className="flex justify-end gap-2">
            <DockableForm
              trigger={
                <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Pregnancy
                </Button>
              }
              title="Record Pregnancy"
              description="Confirm or record pregnancy for an animal"
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                    Save Record
                  </Button>
                </div>
              }
            >
              <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                <div className="space-y-4">
                <AnimalSelector
                  id="pregAnimal"
                  label="Select Animal (Served Only)"
                  value={selectedPregnancyAnimalId}
                  onChange={setSelectedPregnancyAnimalId}
                  placeholder="Search by tag number, name, or breed..."
                  speciesFilter={pregnancySpeciesFilter}
                  onSpeciesFilterChange={setPregnancySpeciesFilter}
                  showSpeciesFilter={true}
                  filterPredicate={(animal) => animal.sex === 'Female' && servedAnimalIds.has(animal.id)}
                />

                {/* Auto-populated breeding information */}
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-800 text-sm">
                    <strong>Note:</strong> Breeding data is automatically populated from the most recent breeding event for the selected animal.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="breedingDate" className="text-stone-600">Breeding/Service Date (Auto-populated)</Label>
                  <Input 
                    id="breedingDate" 
                    type="date" 
                    value={breedingDate}
                    readOnly
                    className="bg-stone-50 border-stone-200 text-stone-700 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pregMethod" className="text-stone-600">Breeding Method (Auto-populated)</Label>
                  <Input 
                    id="pregMethod" 
                    value={breedingMethod === 'AI' ? 'Artificial Insemination (AI)' : breedingMethod === 'Natural' ? 'Natural Breeding' : ''}
                    readOnly
                    placeholder="Select animal to view breeding method"
                    className="bg-stone-50 border-stone-200 text-stone-700 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sire" className="text-stone-600">Bull/Sire (Auto-populated)</Label>
                  <Input 
                    id="sire" 
                    value={bullSire}
                    readOnly
                    placeholder="Select animal to view bull/sire information"
                    className="bg-stone-50 border-stone-200 text-stone-700 cursor-not-allowed"
                  />
                </div>

                {/* Editable fields */}
                <div className="border-t border-stone-200 pt-4 mt-4">
                  <h4 className="text-sm font-medium text-stone-700 mb-3">Update Pregnancy Information</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="confirmDate" className="text-green-700">Confirmation Date *</Label>
                      <Input 
                        id="confirmDate" 
                        type="date"
                        value={confirmationDate}
                        onChange={(e) => setConfirmationDate(e.target.value)}
                        className="border-green-300 focus:border-green-500"
                      />
                      <p className="text-xs text-stone-500">Date when pregnancy was confirmed</p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="status" className="text-green-700">Pregnancy Status *</Label>
                      <Select value={pregnancyStatus} onValueChange={setPregnancyStatus}>
                        <SelectTrigger id="status" className="border-green-300 focus:border-green-500">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Confirmed +ve">Confirmed +ve</SelectItem>
                          <SelectItem value="Not Conceived -ve">Not Conceived -ve</SelectItem>
                          <SelectItem value="Expected (Not confirmed)">Expected (Not confirmed)</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-stone-500">Current pregnancy status</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pregNotes">Notes</Label>
                  <Textarea id="pregNotes" placeholder="Pregnancy observations, PD method used, veterinarian notes, etc." rows={3} />
                </div>
                </div>
              </ScrollArea>
            </DockableForm>
            <ExportData moduleName="Pregnancy Records" filename="pregnancy_tracking" />
          </div>

          {/* Pregnancy KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Active Pregnancies
                  <Heart className="h-4 w-4 text-pink-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">
                  {pregnancyRecords.filter(p => p.pregnancyStatus === 'Confirmed').length}
                </div>
                <p className="text-xs text-stone-500">Confirmed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Due This Month
                  <Calendar className="h-4 w-4 text-orange-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">3</div>
                <p className="text-xs text-stone-500">Expected calvings</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Successful Deliveries
                  <Baby className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">
                  {pregnancyRecords.filter(p => p.pregnancyStatus === 'Delivered').length}
                </div>
                <p className="text-xs text-stone-500">This year</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Conception Rate
                  <Heart className="h-4 w-4 text-green-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">78%</div>
                <p className="text-xs text-stone-500">Last 6 months</p>
              </CardContent>
            </Card>
          </div>

          {/* Pregnancy Records Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Pregnancy Records</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Animal</TableHead>
                    <TableHead>Tag Number</TableHead>
                    <TableHead>Breeding Date</TableHead>
                    <TableHead>Confirmed</TableHead>
                    <TableHead>Expected Due</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Bull/Sire</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pregnancyRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.animalName}</TableCell>
                      <TableCell>{record.tagNumber}</TableCell>
                      <TableCell>{new Date(record.breedingDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(record.confirmationDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(record.expectedDueDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.method}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{record.bullSire}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            record.pregnancyStatus === 'Confirmed' ? 'default' :
                            record.pregnancyStatus === 'Delivered' ? 'default' :
                            record.pregnancyStatus === 'Repeat' ? 'secondary' :
                            'outline'
                          }
                        >
                          {record.pregnancyStatus}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calving/Kidding Tab */}
        <TabsContent value="calving" className="space-y-4">
          <div className="flex justify-end">
            <DockableForm
              trigger={
                <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Birth
                </Button>
              }
              title="Record Calving/Kidding Event"
              description="Record birth details and update pregnancy status"
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                    Save Event
                  </Button>
                </div>
              }
            >
              <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                <div className="space-y-4">
                <AnimalSelector
                  id="birthAnimal"
                  label="Dam (Mother) - Pregnant Animals Only"
                  value={selectedBirthAnimalId}
                  onChange={setSelectedBirthAnimalId}
                  placeholder="Search pregnant animals by tag, name, or breed..."
                  speciesFilter={birthSpeciesFilter}
                  onSpeciesFilterChange={setBirthSpeciesFilter}
                  showSpeciesFilter={true}
                  filterPredicate={(animal) => animal.sex === 'Female' && animal.reproductiveStatus === 'Pregnant'}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Birth Date</Label>
                    <Input id="birthDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="birthTime">Birth Time</Label>
                    <Input id="birthTime" type="time" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="offspringSex">Offspring Sex</Label>
                    <Select>
                      <SelectTrigger id="offspringSex">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="birthWeight">Birth Weight (kg)</Label>
                    <Input id="birthWeight" type="number" step="0.1" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="birthType">Birth Type</Label>
                  <Select>
                    <SelectTrigger id="birthType">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="Assisted">Assisted</SelectItem>
                      <SelectItem value="Cesarean">Cesarean</SelectItem>
                      <SelectItem value="Twins">Twins</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="offspringHealth">Offspring Health Status</Label>
                  <Select>
                    <SelectTrigger id="offspringHealth">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Healthy">Healthy</SelectItem>
                      <SelectItem value="Weak">Weak</SelectItem>
                      <SelectItem value="Stillborn">Stillborn</SelectItem>
                      <SelectItem value="Requires Attention">Requires Attention</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="birthNotes">Birth Notes</Label>
                  <Textarea id="birthNotes" placeholder="Delivery details, complications, etc." rows={3} />
                </div>
                </div>
              </ScrollArea>
            </DockableForm>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Calving/Kidding Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-stone-500">
                <Baby className="h-12 w-12 mx-auto mb-3 text-stone-300" />
                <p>Recent birth events will appear here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Repeat Breeders Tab */}
        <TabsContent value="repeats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Repeat className="h-5 w-5 text-orange-600" />
                Repeat Breeders Requiring Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Animal</TableHead>
                    <TableHead>Tag Number</TableHead>
                    <TableHead>Breeding Attempts</TableHead>
                    <TableHead>Last Breeding</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action Required</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pregnancyRecords
                    .filter(r => r.pregnancyStatus === 'Repeat')
                    .map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{record.animalName}</TableCell>
                        <TableCell>{record.tagNumber}</TableCell>
                        <TableCell>2</TableCell>
                        <TableCell>{new Date(record.breedingDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">Repeat Breeder</Badge>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">
                            Schedule Vet Check
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Mortality Tab */}
        <TabsContent value="mortality" className="space-y-4">
          <div className="flex justify-end gap-2">
            <DockableForm
              trigger={
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Record Mortality
                </Button>
              }
              title="Record Animal Mortality"
              description="Document animal death and cause"
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                    Save Record
                  </Button>
                </div>
              }
            >
              <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                <div className="space-y-4">
                <AnimalSelector
                  id="deadAnimal"
                  label="Select Animal"
                  value={selectedMortalityAnimalId}
                  onChange={setSelectedMortalityAnimalId}
                  placeholder="Search by tag number, name, or breed..."
                  speciesFilter={mortalitySpeciesFilter}
                  onSpeciesFilterChange={setMortalitySpeciesFilter}
                  showSpeciesFilter={true}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="deathDate">Date of Death</Label>
                    <Input id="deathDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deathTime">Time of Death</Label>
                    <Input id="deathTime" type="time" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="causeCategory">Cause Category</Label>
                  <Select>
                    <SelectTrigger id="causeCategory">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Disease">Disease</SelectItem>
                      <SelectItem value="Accident">Accident</SelectItem>
                      <SelectItem value="Predation">Predation</SelectItem>
                      <SelectItem value="Euthanasia">Euthanasia</SelectItem>
                      <SelectItem value="Natural">Natural Causes</SelectItem>
                      <SelectItem value="Unknown">Unknown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specificCause">Specific Cause/Disease</Label>
                  <Input id="specificCause" placeholder="e.g., Pneumonia, Injury" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deathLocation">Location of Death</Label>
                  <Input id="deathLocation" placeholder="e.g., Main Farm - Barn 2" />
                </div>

                <div className="space-y-2">
                  <Label>Post-Mortem Examination</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Was post-mortem conducted?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Yes - Conducted</SelectItem>
                      <SelectItem value="no">No</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deathNotes">Notes & Findings</Label>
                  <Textarea id="deathNotes" placeholder="Circumstances, symptoms, post-mortem findings" rows={4} />
                </div>
                </div>
              </ScrollArea>
            </DockableForm>
            <ExportData moduleName="Mortality Records" filename="mortality_records" />
          </div>

          {/* Mortality KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Total Mortalities
                  <Skull className="h-4 w-4 text-red-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">{mortalityRecords.length}</div>
                <p className="text-xs text-stone-500">This year</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Mortality Rate
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">1.8%</div>
                <p className="text-xs text-stone-500">Annual rate</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Main Cause
                  <AlertTriangle className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">Disease</div>
                <p className="text-xs text-stone-500">65% of cases</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Calf Mortality
                  <Baby className="h-4 w-4 text-purple-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-stone-900">3.2%</div>
                <p className="text-xs text-stone-500">Under 3 months</p>
              </CardContent>
            </Card>
          </div>

          {/* Mortality Records Table */}
          <Card>
            <CardHeader>
              <CardTitle>Mortality Records</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Animal</TableHead>
                    <TableHead>Tag Number</TableHead>
                    <TableHead>Date of Death</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Cause</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Post-Mortem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mortalityRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.animalName}</TableCell>
                      <TableCell>{record.tagNumber}</TableCell>
                      <TableCell>{new Date(record.dateOfDeath).toLocaleDateString()}</TableCell>
                      <TableCell>{record.age}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{record.category}</Badge>
                      </TableCell>
                      <TableCell>{record.cause}</TableCell>
                      <TableCell className="text-sm">{record.location}</TableCell>
                      <TableCell>
                        <Badge variant={record.postMortem ? 'default' : 'outline'}>
                          {record.postMortem ? 'Yes' : 'No'}
                        </Badge>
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
