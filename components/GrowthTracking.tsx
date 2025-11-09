import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Plus, TrendingUp, Scale, Calendar, AlertCircle } from 'lucide-react';
import DockableForm from './DockableForm';
import ExportData from './ExportData';
import { Textarea } from './ui/textarea';
import { AnimalSelector } from './AnimalSelector';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { animals, type Species } from '../lib/data';

interface GrowthRecord {
  id: string;
  animalId: string;
  animalName: string;
  tagNumber: string;
  date: string;
  stage: string;
  weight: number;
  measurementSource: 'Scale' | 'Tape' | 'Visual Estimate';
  height?: number;
  heartGirth?: number;
  bodyConditionScore?: number;
  notes?: string;
  recordedBy: string;
}

export default function GrowthTracking() {
  const [selectedAnimal, setSelectedAnimal] = useState<string>('');
  const [selectedGrowthAnimal, setSelectedGrowthAnimal] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [measurementSource, setMeasurementSource] = useState<string>('');
  const [speciesFilter, setSpeciesFilter] = useState<Species | "All">("All");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Mock data for growth records
  const growthRecords: GrowthRecord[] = [
    {
      id: 'GR-001',
      animalId: 'A001',
      animalName: 'Bella',
      tagNumber: 'NSS-24-001',
      date: '2024-01-01',
      stage: 'Birth',
      weight: 35,
      measurementSource: 'Scale',
      bodyConditionScore: 3,
      recordedBy: 'John Kamau',
    },
    {
      id: 'GR-002',
      animalId: 'A001',
      animalName: 'Bella',
      tagNumber: 'NSS-24-001',
      date: '2024-03-15',
      stage: 'Weaning',
      weight: 85,
      measurementSource: 'Scale',
      height: 95,
      bodyConditionScore: 4,
      notes: 'Healthy weaning, good growth rate',
      recordedBy: 'John Kamau',
    },
    {
      id: 'GR-003',
      animalId: 'A001',
      animalName: 'Bella',
      tagNumber: 'NSS-24-001',
      date: '2024-06-01',
      stage: 'Monthly (6 months)',
      weight: 145,
      measurementSource: 'Scale',
      height: 110,
      bodyConditionScore: 4,
      recordedBy: 'John Kamau',
    },
    {
      id: 'GR-004',
      animalId: 'A002',
      animalName: 'Daisy',
      tagNumber: 'NSS-23-045',
      date: '2024-01-10',
      stage: 'Service',
      weight: 380,
      measurementSource: 'Tape',
      height: 128,
      bodyConditionScore: 3.5,
      notes: 'Ready for breeding',
      recordedBy: 'Peter Omondi',
    },
    {
      id: 'GR-005',
      animalId: 'A002',
      animalName: 'Daisy',
      tagNumber: 'NSS-23-045',
      date: '2024-10-15',
      stage: 'Pre-Calving',
      weight: 520,
      measurementSource: 'Scale',
      height: 132,
      bodyConditionScore: 4,
      notes: 'Due in 2 weeks',
      recordedBy: 'John Kamau',
    },
  ];

  // Growth chart data
  const getGrowthChartData = (animalId: string) => {
    return growthRecords
      .filter(r => r.animalId === animalId)
      .map(r => ({
        date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: r.weight,
        stage: r.stage,
      }));
  };

  const growthStages = [
    'Birth',
    'Weaning',
    'Monthly (3 months)',
    'Monthly (6 months)',
    'Monthly (9 months)',
    'Monthly (12 months)',
    'Service',
    'Pre-Calving',
    'Post-Calving',
    'Pre-Kidding',
    'Post-Kidding',
    'Yearling',
    'Adult',
  ];

  // Validation function
  const validateWeightRecord = (animalId: string, stage: string, date: string): string[] => {
    const errors: string[] = [];
    
    if (!animalId || !stage || !date) {
      errors.push('Please fill in all required fields');
      return errors;
    }

    // Get all records for this animal
    const animalRecords = growthRecords.filter(r => r.animalId === animalId);
    
    // Check if animal already has a Birth weight record
    if (stage === 'Birth') {
      const hasBirthRecord = animalRecords.some(r => r.stage === 'Birth');
      if (hasBirthRecord) {
        errors.push('Birth weight can only be recorded once per animal');
      }
    }
    
    // Check if animal already has a Weaning weight record
    if (stage === 'Weaning') {
      const hasWeaningRecord = animalRecords.some(r => r.stage === 'Weaning');
      if (hasWeaningRecord) {
        errors.push('Weaning weight can only be recorded once per animal');
      }
    }
    
    // Check if weight already recorded on this date
    const recordOnDate = animalRecords.some(r => r.date === date);
    if (recordOnDate) {
      errors.push(`Weight already recorded for this animal on ${new Date(date).toLocaleDateString()}`);
    }
    
    return errors;
  };

  // Effect to validate when selections change
  useEffect(() => {
    if (selectedGrowthAnimal && selectedStage && selectedDate) {
      const errors = validateWeightRecord(selectedGrowthAnimal, selectedStage, selectedDate);
      setValidationErrors(errors);
    } else {
      setValidationErrors([]);
    }
  }, [selectedGrowthAnimal, selectedStage, selectedDate]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-stone-900 mb-2">Growth Tracking</h1>
          <p className="text-stone-500">
            Monitor weight gain, body measurements, and development stages across all animals
          </p>
        </div>
        <div className="flex gap-2">
          <DockableForm
            trigger={
              <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                <Plus className="h-4 w-4 mr-2" />
                Record Weight
              </Button>
            }
            title="Record Growth Measurement"
            description="Add weight and body measurements for an animal"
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
              {/* Information Alert */}
              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800 text-sm">
                  <strong>Weight Recording Rules:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    <li>Birth weight can only be recorded once per animal</li>
                    <li>Weaning weight can only be recorded once per animal</li>
                    <li>Cannot record weight for the same animal on the same date</li>
                    <li>Only active animals (not dead or exited) can be weighed</li>
                  </ul>
                </AlertDescription>
              </Alert>

              <AnimalSelector
                id="selectAnimal"
                label="Select Animal (Active Only)"
                value={selectedGrowthAnimal}
                onChange={setSelectedGrowthAnimal}
                placeholder="Search by tag number, name, or breed..."
                speciesFilter={speciesFilter}
                onSpeciesFilterChange={setSpeciesFilter}
                showSpeciesFilter={true}
                filterPredicate={(animal) => animal.isActive !== false}
              />

              {/* Validation Errors Alert */}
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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="measurementDate">Measurement Date *</Label>
                  <Input 
                    id="measurementDate" 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="growthStage">Growth Stage *</Label>
                  <Select value={selectedStage} onValueChange={setSelectedStage}>
                    <SelectTrigger id="growthStage">
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                      {growthStages.map((stage) => (
                        <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="measurementSource">Source of Measurement *</Label>
                <Select value={measurementSource} onValueChange={setMeasurementSource}>
                  <SelectTrigger id="measurementSource">
                    <SelectValue placeholder="Select measurement method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Scale">Scale (Digital/Mechanical)</SelectItem>
                    <SelectItem value="Tape">Tape Measure (Heart Girth)</SelectItem>
                    <SelectItem value="Visual Estimate">Visual Estimate</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-stone-500">How the weight was measured</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input id="weight" type="number" step="0.1" placeholder="e.g., 350.5" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height at Withers (cm)</Label>
                  <Input id="height" type="number" step="0.1" placeholder="Optional" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bcs">Body Condition Score (1-5)</Label>
                  <Select>
                    <SelectTrigger id="bcs">
                      <SelectValue placeholder="Select BCS" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Very Thin</SelectItem>
                      <SelectItem value="1.5">1.5</SelectItem>
                      <SelectItem value="2">2 - Thin</SelectItem>
                      <SelectItem value="2.5">2.5</SelectItem>
                      <SelectItem value="3">3 - Average</SelectItem>
                      <SelectItem value="3.5">3.5</SelectItem>
                      <SelectItem value="4">4 - Good</SelectItem>
                      <SelectItem value="4.5">4.5</SelectItem>
                      <SelectItem value="5">5 - Obese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heartGirth">Heart Girth (cm)</Label>
                  <Input id="heartGirth" type="number" step="0.1" placeholder="Optional" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes & Observations</Label>
                <Textarea id="notes" placeholder="Any notable observations about growth or development" rows={3} />
              </div>
              </div>
            </ScrollArea>
          </DockableForm>
          <ExportData moduleName="Growth Tracking Records" filename="growth_tracking" />
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Total Records
              <Scale className="h-4 w-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              {growthRecords.length}
            </div>
            <p className="text-xs text-stone-500">Across all animals</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Animals Tracked
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              {new Set(growthRecords.map(r => r.animalId)).size}
            </div>
            <p className="text-xs text-stone-500">Active monitoring</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Avg Birth Weight
              <Scale className="h-4 w-4 text-purple-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              35 kg
            </div>
            <p className="text-xs text-stone-500">Last 3 months</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Pending Weighing
              <Calendar className="h-4 w-4 text-orange-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              12
            </div>
            <p className="text-xs text-stone-500">Due this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="records" className="space-y-4">
        <TabsList>
          <TabsTrigger value="records">Growth Records</TabsTrigger>
          <TabsTrigger value="charts">Growth Charts</TabsTrigger>
          <TabsTrigger value="analysis">Growth Analysis</TabsTrigger>
        </TabsList>

        {/* Records Tab */}
        <TabsContent value="records" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Growth Records</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Animal</TableHead>
                    <TableHead>Tag Number</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Weight (kg)</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Height (cm)</TableHead>
                    <TableHead>BCS</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Recorded By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {growthRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                      <TableCell className="font-medium">{record.animalName}</TableCell>
                      <TableCell>{record.tagNumber}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.stage}</Badge>
                      </TableCell>
                      <TableCell>{record.weight}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {record.measurementSource}
                        </Badge>
                      </TableCell>
                      <TableCell>{record.height || '-'}</TableCell>
                      <TableCell>{record.bodyConditionScore || '-'}</TableCell>
                      <TableCell className="max-w-xs truncate">{record.notes || '-'}</TableCell>
                      <TableCell className="text-sm text-stone-500">{record.recordedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Charts Tab */}
        <TabsContent value="charts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Animal Growth Chart</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="w-64">
                <Label>Select Animal</Label>
                <Select value={selectedAnimal} onValueChange={setSelectedAnimal}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an animal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A001">NSS-24-001 - Bella</SelectItem>
                    <SelectItem value="A002">NSS-23-045 - Daisy</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedAnimal && (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getGrowthChartData(selectedAnimal)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft' }} />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#00a652" 
                        strokeWidth={2}
                        dot={{ fill: '#00a652', r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Average Daily Gain (ADG)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-sm text-stone-600">Birth to Weaning</span>
                    <span className="font-medium text-stone-900">0.68 kg/day</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm text-stone-600">Weaning to 6 months</span>
                    <span className="font-medium text-stone-900">0.75 kg/day</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="text-sm text-stone-600">6 to 12 months</span>
                    <span className="font-medium text-stone-900">0.85 kg/day</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Body Condition Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-stone-600">Below Average (1-2.5)</span>
                    <Badge variant="secondary">8%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-stone-600">Average (3-3.5)</span>
                    <Badge variant="default">65%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-stone-600">Good (4-5)</span>
                    <Badge variant="default">27%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
