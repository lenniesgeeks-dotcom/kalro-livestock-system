import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Plus, 
  AlertCircle, 
  Activity, 
  Syringe,
  Pill,
  Shield,
  FileText,
  Package,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { animals, healthRecords, medicalInventory, inventoryTransactions } from '../lib/data';
import DockableForm from './DockableForm';
import { AnimalSelector } from './AnimalSelector';

interface HealthManagementProps {
  onViewAnimal: (animalId: string) => void;
}

export default function HealthManagement({ onViewAnimal }: HealthManagementProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState('');
  const [activeTab, setActiveTab] = useState('records');

  // Calculate health metrics
  const activeWithdrawals = healthRecords.filter(h => {
    if (!h.withdrawalPeriod) return false;
    const withdrawalEnd = new Date(h.date);
    withdrawalEnd.setDate(withdrawalEnd.getDate() + h.withdrawalPeriod);
    return withdrawalEnd > new Date();
  });

  const recentTreatments = healthRecords.filter(h => {
    const recordDate = new Date(h.date);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return recordDate >= thirtyDaysAgo;
  });

  const vaccinationsDue = animals.filter(a => {
    // Mock logic: animals need vaccination every 6 months
    const lastVaccination = healthRecords
      .filter(h => h.animalId === a.id && h.type === 'Vaccination')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    
    if (!lastVaccination) return true;
    
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return new Date(lastVaccination.date) < sixMonthsAgo;
  });

  // Medical inventory status
  const lowStockMedicines = medicalInventory.filter(m => m.currentStock <= m.reorderLevel);
  const expiringMedicines = medicalInventory.filter(m => {
    if (!m.expiryDate) return false;
    const expiryDate = new Date(m.expiryDate);
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
    return expiryDate <= threeMonthsFromNow;
  });

  // Medical usage in last 30 days
  const medicalUsage = inventoryTransactions.filter(t => 
    t.category === 'Medicine' && 
    t.type === 'Usage' &&
    new Date(t.date) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'Treatment': 'bg-red-100 text-red-800 border-red-200',
      'Vaccination': 'bg-blue-100 text-blue-800 border-blue-200',
      'Deworming': 'bg-green-100 text-green-800 border-green-200',
      'Checkup': 'bg-stone-100 text-stone-800 border-stone-200',
    };
    return colors[type] || 'bg-stone-100 text-stone-800 border-stone-200';
  };

  const getAvailableMedicine = (medicineId: string) => {
    const medicine = medicalInventory.find(m => m.id === medicineId);
    return medicine;
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Health Management</h1>
          <p className="text-stone-600">Track treatments, vaccinations, and health records with real-time inventory</p>
        </div>
        <DockableForm
          trigger={
            <Button className="bg-green-700 hover:bg-green-800">
              <Plus className="h-4 w-4 mr-2" />
              Record Health Event
            </Button>
          }
          title="Record Health Event"
          description="Record a health event including treatments, vaccinations, or checkups with automatic inventory deduction."
          defaultWidth={700}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline">Cancel</Button>
              <Button className="bg-green-700 hover:bg-green-800">Save Record</Button>
            </div>
          }
        >
          <div className="space-y-4">
            <AnimalSelector
              id="animal"
              label="Select Animal"
              value={selectedAnimalId}
              onChange={setSelectedAnimalId}
              placeholder="Search by tag number, name, or breed..."
              showSpeciesFilter={true}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" defaultValue="2024-11-08" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="treatment">Treatment</SelectItem>
                    <SelectItem value="vaccination">Vaccination</SelectItem>
                    <SelectItem value="deworming">Deworming</SelectItem>
                    <SelectItem value="checkup">Checkup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">Condition/Diagnosis</Label>
              <Input id="condition" placeholder="e.g., Mastitis, FMD Vaccination" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="medication">
                Medication
                <span className="text-xs text-stone-500 ml-2">(From Medical Inventory)</span>
              </Label>
              <Select value={selectedMedicine} onValueChange={setSelectedMedicine}>
                <SelectTrigger id="medication">
                  <SelectValue placeholder="Select medication from inventory" />
                </SelectTrigger>
                <SelectContent>
                  {medicalInventory.map((med) => {
                    const isLowStock = med.currentStock <= med.reorderLevel;
                    const isVeryLowStock = med.currentStock <= med.reorderLevel / 2;
                    
                    return (
                      <SelectItem 
                        key={med.id} 
                        value={med.id}
                        disabled={med.currentStock === 0}
                      >
                        <div className="flex items-center justify-between w-full gap-4">
                          <span>{med.name}</span>
                          <div className="flex items-center gap-2">
                            {med.currentStock === 0 ? (
                              <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 text-xs">
                                Out of Stock
                              </Badge>
                            ) : isVeryLowStock ? (
                              <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 text-xs">
                                Critical: {med.currentStock} {med.unit}
                              </Badge>
                            ) : isLowStock ? (
                              <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
                                Low: {med.currentStock} {med.unit}
                              </Badge>
                            ) : (
                              <span className="text-xs text-green-600">
                                ✓ {med.currentStock} {med.unit}
                              </span>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-xs text-stone-500">
                💡 Only medicines with available stock can be selected
              </p>
            </div>

            {selectedMedicine && (
              <Alert className="border-blue-200 bg-blue-50">
                <Package className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  {(() => {
                    const med = medicalInventory.find(m => m.id === selectedMedicine);
                    if (!med) return null;
                    return (
                      <div className="space-y-1">
                        <div><strong>Available:</strong> {med.currentStock} {med.unit}</div>
                        <div><strong>Unit Cost:</strong> KES {med.unitCost}</div>
                        {med.withdrawalPeriod && (
                          <div><strong>Withdrawal Period:</strong> {med.withdrawalPeriod} days</div>
                        )}
                        {med.expiryDate && (
                          <div><strong>Expires:</strong> {med.expiryDate}</div>
                        )}
                      </div>
                    );
                  })()}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dosage">Dosage</Label>
                <Input id="dosage" placeholder="e.g., 10ml" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="withdrawal">Withdrawal Period (days)</Label>
                <Input id="withdrawal" type="number" placeholder="0" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vet">Administered By</Label>
              <Select>
                <SelectTrigger id="vet">
                  <SelectValue placeholder="Select veterinarian/technician" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dr-sarah">Dr. Sarah Njeri</SelectItem>
                  <SelectItem value="dr-peter">Dr. Peter Omondi</SelectItem>
                  <SelectItem value="moses">Moses Kipchoge</SelectItem>
                  <SelectItem value="john">John Kamau</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" placeholder="Additional notes or observations..." />
            </div>
          </div>
        </DockableForm>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Recent Treatments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-red-600 mb-1">{recentTreatments.length}</div>
            <p className="text-sm text-stone-500">Last 30 days</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Active Withdrawals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-amber-600 mb-1">{activeWithdrawals.length}</div>
            <p className="text-sm text-stone-500">Animals with restrictions</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Vaccinations Due
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600 mb-1">{vaccinationsDue.length}</div>
            <p className="text-sm text-stone-500">Require vaccination</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Pill className="h-4 w-4" />
              Medical Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-green-700 mb-1">{medicalInventory.length}</div>
            <p className="text-sm text-stone-500">
              {lowStockMedicines.length} low stock
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(activeWithdrawals.length > 0 || vaccinationsDue.length > 0 || lowStockMedicines.length > 0) && (
        <div className="space-y-3 mb-6">
          {activeWithdrawals.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>{activeWithdrawals.length}</strong> animals have active withdrawal periods. Ensure milk/meat is not used commercially.
              </AlertDescription>
            </Alert>
          )}
          {vaccinationsDue.length > 0 && (
            <Alert className="border-blue-200 bg-blue-50">
              <Shield className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>{vaccinationsDue.length}</strong> animals require vaccination. Schedule appointments soon.
              </AlertDescription>
            </Alert>
          )}
          {lowStockMedicines.length > 0 && (
            <Alert className="border-red-200 bg-red-50">
              <Package className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>{lowStockMedicines.length}</strong> medicines are low in stock. Review inventory and reorder.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="records" className="gap-2">
            <FileText className="h-4 w-4" />
            Records
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="gap-2">
            <AlertCircle className="h-4 w-4" />
            Withdrawals
          </TabsTrigger>
          <TabsTrigger value="vaccinations" className="gap-2">
            <Shield className="h-4 w-4" />
            Vaccinations
          </TabsTrigger>
          <TabsTrigger value="inventory" className="gap-2">
            <Package className="h-4 w-4" />
            Medical Stock
          </TabsTrigger>
          <TabsTrigger value="usage" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Usage Stats
          </TabsTrigger>
        </TabsList>

        {/* Health Records Tab */}
        <TabsContent value="records" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Health Records</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Animal</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Administered By</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {healthRecords.map((record) => {
                    const animal = animals.find(a => a.id === record.animalId);
                    const isWithdrawn = record.withdrawalPeriod ? (() => {
                      const withdrawalEnd = new Date(record.date);
                      withdrawalEnd.setDate(withdrawalEnd.getDate() + record.withdrawalPeriod);
                      return withdrawalEnd > new Date();
                    })() : false;

                    return (
                      <TableRow key={record.id}>
                        <TableCell>{record.date}</TableCell>
                        <TableCell>
                          <button
                            onClick={() => onViewAnimal(record.animalId)}
                            className="text-green-700 hover:underline"
                          >
                            {animal?.tagNumber}
                          </button>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getTypeColor(record.type)}>
                            {record.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{record.condition}</TableCell>
                        <TableCell>{record.medication}</TableCell>
                        <TableCell>{record.dosage}</TableCell>
                        <TableCell className="text-sm text-stone-600">{record.administeredBy}</TableCell>
                        <TableCell>
                          {isWithdrawn ? (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                              Withdrawn
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                              Cleared
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Active Withdrawals Tab */}
        <TabsContent value="withdrawals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Withdrawal Periods</CardTitle>
            </CardHeader>
            <CardContent>
              {activeWithdrawals.length === 0 ? (
                <div className="text-center py-8 text-stone-500">
                  <Shield className="h-12 w-12 mx-auto mb-3 text-green-600" />
                  <p>No active withdrawal periods</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Animal</TableHead>
                      <TableHead>Treatment Date</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>Withdrawal Period</TableHead>
                      <TableHead>Clearance Date</TableHead>
                      <TableHead>Days Remaining</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeWithdrawals.map((record) => {
                      const animal = animals.find(a => a.id === record.animalId);
                      const withdrawalEnd = new Date(record.date);
                      withdrawalEnd.setDate(withdrawalEnd.getDate() + (record.withdrawalPeriod || 0));
                      const daysRemaining = Math.ceil((withdrawalEnd.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

                      return (
                        <TableRow key={record.id}>
                          <TableCell>
                            <button
                              onClick={() => onViewAnimal(record.animalId)}
                              className="text-green-700 hover:underline"
                            >
                              {animal?.tagNumber}
                            </button>
                          </TableCell>
                          <TableCell>{record.date}</TableCell>
                          <TableCell>{record.medication}</TableCell>
                          <TableCell>{record.withdrawalPeriod} days</TableCell>
                          <TableCell>{withdrawalEnd.toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                              {daysRemaining} days
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vaccinations Due Tab */}
        <TabsContent value="vaccinations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vaccinations Due</CardTitle>
            </CardHeader>
            <CardContent>
              {vaccinationsDue.length === 0 ? (
                <div className="text-center py-8 text-stone-500">
                  <Calendar className="h-12 w-12 mx-auto mb-3 text-green-600" />
                  <p>All animals are up to date with vaccinations</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tag Number</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Species</TableHead>
                      <TableHead>Farm</TableHead>
                      <TableHead>Program</TableHead>
                      <TableHead>Last Vaccination</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vaccinationsDue.map((animal) => {
                      const lastVaccination = healthRecords
                        .filter(h => h.animalId === animal.id && h.type === 'Vaccination')
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

                      return (
                        <TableRow key={animal.id}>
                          <TableCell>
                            <button
                              onClick={() => onViewAnimal(animal.id)}
                              className="text-green-700 hover:underline"
                            >
                              {animal.tagNumber}
                            </button>
                          </TableCell>
                          <TableCell>{animal.name || '-'}</TableCell>
                          <TableCell>{animal.species}</TableCell>
                          <TableCell>{animal.farm}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{animal.program}</Badge>
                          </TableCell>
                          <TableCell>{lastVaccination?.date || 'Never'}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">
                              Schedule
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Medical Inventory Tab */}
        <TabsContent value="inventory" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Medical Inventory Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Available Stock</TableHead>
                    <TableHead>Reorder Level</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {medicalInventory.map((med) => {
                    const isLowStock = med.currentStock <= med.reorderLevel;
                    const isExpiring = med.expiryDate && new Date(med.expiryDate) <= new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

                    return (
                      <TableRow key={med.id}>
                        <TableCell>
                          <div>
                            <div>{med.name}</div>
                            {med.batchNumber && (
                              <div className="text-xs text-stone-500">Batch: {med.batchNumber}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{med.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className={isLowStock ? 'text-red-600' : 'text-green-700'}>
                            {med.currentStock} {med.unit}
                          </span>
                        </TableCell>
                        <TableCell>{med.reorderLevel} {med.unit}</TableCell>
                        <TableCell>KES {med.unitCost}</TableCell>
                        <TableCell>
                          <span className={isExpiring ? 'text-red-600' : ''}>
                            {med.expiryDate || 'N/A'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {isLowStock ? (
                            <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                              Low Stock
                            </Badge>
                          ) : isExpiring ? (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                              Expiring Soon
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                              Available
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Statistics Tab */}
        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Medical Usage (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {medicalUsage.length === 0 ? (
                <div className="text-center py-8 text-stone-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-3 text-stone-400" />
                  <p>No medical usage recorded in the last 30 days</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>Quantity Used</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Used For</TableHead>
                      <TableHead>Recorded By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {medicalUsage.map((usage) => (
                      <TableRow key={usage.id}>
                        <TableCell>{usage.date}</TableCell>
                        <TableCell>{usage.itemName}</TableCell>
                        <TableCell>
                          <span className="text-red-600">
                            {usage.quantity} {usage.unit}
                          </span>
                        </TableCell>
                        <TableCell>KES {Math.abs(usage.totalAmount)}</TableCell>
                        <TableCell className="text-sm text-stone-600">
                          {usage.reference ? `Health Record #${usage.reference}` : 'General use'}
                        </TableCell>
                        <TableCell className="text-sm text-stone-600">{usage.recordedBy}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Used Medications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {medicalUsage
                    .reduce((acc: any[], curr) => {
                      const existing = acc.find(item => item.itemId === curr.itemId);
                      if (existing) {
                        existing.totalUsed += Math.abs(curr.quantity);
                        existing.totalCost += Math.abs(curr.totalAmount);
                      } else {
                        acc.push({
                          itemId: curr.itemId,
                          itemName: curr.itemName,
                          unit: curr.unit,
                          totalUsed: Math.abs(curr.quantity),
                          totalCost: Math.abs(curr.totalAmount),
                        });
                      }
                      return acc;
                    }, [])
                    .sort((a, b) => b.totalUsed - a.totalUsed)
                    .slice(0, 5)
                    .map((item, index) => (
                      <div key={item.itemId} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-green-100 text-green-700 rounded-full">
                            {index + 1}
                          </div>
                          <div>
                            <div className="text-sm">{item.itemName}</div>
                            <div className="text-xs text-stone-500">
                              {item.totalUsed} {item.unit} used
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-green-700">
                          KES {item.totalCost.toLocaleString()}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usage Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <span className="text-stone-600">Total Medications Used</span>
                  <span className="text-green-700">{medicalUsage.length} items</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <span className="text-stone-600">Total Cost</span>
                  <span className="text-green-700">
                    KES {medicalUsage.reduce((sum, u) => sum + Math.abs(u.totalAmount), 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <span className="text-stone-600">Average Cost per Use</span>
                  <span className="text-green-700">
                    KES {medicalUsage.length > 0 
                      ? Math.round(medicalUsage.reduce((sum, u) => sum + Math.abs(u.totalAmount), 0) / medicalUsage.length)
                      : 0}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
