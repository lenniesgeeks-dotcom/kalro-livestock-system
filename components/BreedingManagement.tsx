import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Plus, Calendar, Clock } from 'lucide-react';
import { animals, breedingEvents, pregnancyChecks, users, semenInventory, type BreedingMethod, type Species } from '../lib/data';
import DockableForm from './DockableForm';
import ExportData from './ExportData';
import { AnimalSelector } from './AnimalSelector';
import { Alert, AlertDescription } from './ui/alert';
import { ScrollArea } from './ui/scroll-area';

interface BreedingManagementProps {
  onViewAnimal: (animalId: string) => void;
}

export default function BreedingManagement({ onViewAnimal }: BreedingManagementProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<Species | "All">("Cattle");
  const [heatObservationDate, setHeatObservationDate] = useState('');
  const [heatObservationTime, setHeatObservationTime] = useState('');
  const [expectedServiceTime, setExpectedServiceTime] = useState('');
  const [breedingMethod, setBreedingMethod] = useState<BreedingMethod>('AI');
  const [selectedSire, setSelectedSire] = useState('');
  const [selectedTechnician, setSelectedTechnician] = useState('u3'); // Default to John Kamau
  const [breedingDate, setBreedingDate] = useState('');
  const [expectedPDDate, setExpectedPDDate] = useState('');
  const [expectedHeatDate, setExpectedHeatDate] = useState('');

  const femaleAnimals = animals.filter(a => a.sex === 'Female');
  
  // Get selected animal for species-specific filtering
  const selectedAnimal = animals.find(a => a.id === selectedAnimalId);
  
  // Get live male animals approved as sires (bulls, bucks, rams) - filtered by species
  // Only used for Natural breeding
  const liveSires = animals.filter(a => 
    a.sex === 'Male' && 
    ['Bull', 'Buck', 'Ram', 'Rooster'].includes(a.status) &&
    (!selectedAnimal || a.species === selectedAnimal.species)
  );
  
  // Filter semen inventory by selected animal's species
  // Only used for AI (Artificial Insemination)
  const filteredSemenInventory = selectedAnimal 
    ? semenInventory.filter(s => s.species === selectedAnimal.species)
    : semenInventory;
  
  // Calculate expected service time based on species and heat observation time
  useEffect(() => {
    if (!heatObservationDate || !heatObservationTime || !selectedAnimalId) {
      setExpectedServiceTime('');
      return;
    }
    
    const selectedAnimal = animals.find(a => a.id === selectedAnimalId);
    if (!selectedAnimal) return;
    
    // Heat to service intervals by species (in hours)
    const serviceIntervals: Record<Species, number> = {
      'Cattle': 12, // Serve 12 hours after heat observation (AM-PM rule)
      'Goat': 12,   // Serve 12 hours after heat observation
      'Sheep': 12,  // Serve 12 hours after heat observation
      'Poultry': 0, // Immediate (not applicable for poultry breeding)
    };
    
    const intervalHours = serviceIntervals[selectedAnimal.species];
    const observationDateTime = new Date(`${heatObservationDate}T${heatObservationTime}`);
    const serviceDateTime = new Date(observationDateTime.getTime() + intervalHours * 60 * 60 * 1000);
    
    // Format as datetime-local input value
    const year = serviceDateTime.getFullYear();
    const month = String(serviceDateTime.getMonth() + 1).padStart(2, '0');
    const day = String(serviceDateTime.getDate()).padStart(2, '0');
    const hours = String(serviceDateTime.getHours()).padStart(2, '0');
    const minutes = String(serviceDateTime.getMinutes()).padStart(2, '0');
    
    setExpectedServiceTime(`${year}-${month}-${day}T${hours}:${minutes}`);
  }, [heatObservationDate, heatObservationTime, selectedAnimalId]);

  // Calculate expected heat observation date (21 days after breeding)
  useEffect(() => {
    if (!breedingDate) {
      setExpectedHeatDate('');
      return;
    }
    
    const breedingDateTime = new Date(breedingDate);
    const heatCheckDate = new Date(breedingDateTime.getTime() + 21 * 24 * 60 * 60 * 1000);
    
    // Format as date input value
    const year = heatCheckDate.getFullYear();
    const month = String(heatCheckDate.getMonth() + 1).padStart(2, '0');
    const day = String(heatCheckDate.getDate()).padStart(2, '0');
    
    setExpectedHeatDate(`${year}-${month}-${day}`);
  }, [breedingDate]);

  // Calculate expected PD (Pregnancy Diagnosis) check date (60 days after breeding)
  useEffect(() => {
    if (!breedingDate) {
      setExpectedPDDate('');
      return;
    }
    
    const breedingDateTime = new Date(breedingDate);
    const pdCheckDate = new Date(breedingDateTime.getTime() + 60 * 24 * 60 * 60 * 1000);
    
    // Format as date input value
    const year = pdCheckDate.getFullYear();
    const month = String(pdCheckDate.getMonth() + 1).padStart(2, '0');
    const day = String(pdCheckDate.getDate()).padStart(2, '0');
    
    setExpectedPDDate(`${year}-${month}-${day}`);
  }, [breedingDate]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Pregnant': 'bg-purple-100 text-purple-800 border-purple-200',
      'Open': 'bg-green-100 text-green-800 border-green-200',
      'Exposed': 'bg-amber-100 text-amber-800 border-amber-200',
    };
    return colors[status] || 'bg-stone-100 text-stone-800 border-stone-200';
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const days = Math.floor((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Breeding Management</h1>
          <p className="text-stone-600">Manage breeding events and pregnancy tracking</p>
        </div>
        <div className="flex gap-2">
          <ExportData moduleName="Breeding Records" filename="breeding_management" data={breedingEvents} />
          <DockableForm
            trigger={
              <Button className="bg-green-700 hover:bg-green-800">
                <Plus className="h-4 w-4 mr-2" />
              Record Breeding Event
            </Button>
          }
          title="Record Breeding Event"
          description="Record a new breeding event including method, sire, and technician information."
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline">Cancel</Button>
              <Button className="bg-green-700 hover:bg-green-800">Record Breeding</Button>
            </div>
          }
        >
          <ScrollArea className="h-[calc(100vh-280px)] pr-4">
            <div className="grid grid-cols-1 gap-4">
              <AnimalSelector
                id="animal"
                label="Select Animal"
                value={selectedAnimalId}
                onChange={setSelectedAnimalId}
                placeholder="Search by tag number, name, or breed..."
                speciesFilter={speciesFilter}
                onSpeciesFilterChange={setSpeciesFilter}
                showSpeciesFilter={true}
                filterPredicate={(animal) => animal.sex === 'Female'}
              />
              
              {/* Heat Observation Section */}
              <div className="border border-stone-200 rounded-lg p-4 bg-blue-50/30">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <Label className="text-blue-900">Heat Observation</Label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="heatObservationDate">Heat Observation Date</Label>
                    <Input 
                      id="heatObservationDate" 
                      type="date" 
                      value={heatObservationDate}
                      onChange={(e) => setHeatObservationDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heatObservationTime">Heat Observation Time</Label>
                    <Input 
                      id="heatObservationTime" 
                      type="time" 
                      value={heatObservationTime}
                      onChange={(e) => setHeatObservationTime(e.target.value)}
                    />
                  </div>
                </div>
                {expectedServiceTime && (
                  <Alert className="mt-3 bg-green-50 border-green-200">
                    <Calendar className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <strong>Recommended Service Time:</strong>{' '}
                      {new Date(expectedServiceTime).toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                      <span className="text-xs block mt-1">
                        (12 hours after heat observation - AM/PM rule)
                      </span>
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="breedingDate">Actual Breeding/Service Date</Label>
                  <Input 
                    id="breedingDate" 
                    type="date" 
                    value={breedingDate}
                    onChange={(e) => setBreedingDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="breedingTime">Breeding/Service Time</Label>
                  <Input id="breedingTime" type="time" />
                </div>
              </div>
              
              {/* Expected Dates Section */}
              {(expectedHeatDate || expectedPDDate) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {expectedHeatDate && (
                    <div className="space-y-2">
                      <Label htmlFor="expectedHeat" className="text-amber-700">Expected Heat Observation</Label>
                      <Input 
                        id="expectedHeat" 
                        type="date" 
                        value={expectedHeatDate}
                        readOnly
                        className="bg-amber-50 border-amber-200 text-amber-900 cursor-not-allowed"
                      />
                      <p className="text-xs text-amber-600">21 days after service</p>
                    </div>
                  )}
                  {expectedPDDate && (
                    <div className="space-y-2">
                      <Label htmlFor="expectedPD" className="text-purple-700">Expected PD Check Date</Label>
                      <Input 
                        id="expectedPD" 
                        type="date" 
                        value={expectedPDDate}
                        readOnly
                        className="bg-purple-50 border-purple-200 text-purple-900 cursor-not-allowed"
                      />
                      <p className="text-xs text-purple-600">60 days after service</p>
                    </div>
                  )}
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="method">Breeding Method</Label>
                <Select value={breedingMethod} onValueChange={(value) => setBreedingMethod(value as BreedingMethod)}>
                  <SelectTrigger id="method">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AI">Artificial Insemination (AI)</SelectItem>
                    <SelectItem value="Natural">Natural Breeding</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="sire">
                  {breedingMethod === 'AI' ? 'Semen Selection' : 'Live Sire Selection'}
                </Label>
                <Select value={selectedSire} onValueChange={setSelectedSire}>
                  <SelectTrigger id="sire">
                    <SelectValue placeholder={breedingMethod === 'AI' ? 'Select from semen inventory' : 'Select live sire from farm'} />
                  </SelectTrigger>
                  <SelectContent>
                    {breedingMethod === 'AI' ? (
                      /* Artificial Insemination - Show only semen inventory */
                      <>
                        {filteredSemenInventory.length > 0 ? (
                          filteredSemenInventory.map((semen) => (
                            <SelectItem key={semen.id} value={`semen-${semen.id}`}>
                              {semen.bullName} - {semen.bullBreed} ({semen.strawsAvailable} straws available)
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-semen-available" disabled className="text-stone-400 italic">
                            No semen available for {selectedAnimal?.species || 'selected species'}
                          </SelectItem>
                        )}
                      </>
                    ) : (
                      /* Natural Breeding - Show only live sires */
                      <>
                        {liveSires.length > 0 ? (
                          liveSires.map((sire) => (
                            <SelectItem key={sire.id} value={`live-${sire.id}`}>
                              {sire.tagNumber} - {sire.name || sire.breed} ({sire.species})
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-sires-available" disabled className="text-stone-400 italic">
                            No live sires available for {selectedAnimal?.species || 'selected species'}
                          </SelectItem>
                        )}
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="technician">Technician/Inseminator</Label>
                <Select value={selectedTechnician} onValueChange={setSelectedTechnician}>
                  <SelectTrigger id="technician">
                    <SelectValue placeholder="Select technician" />
                  </SelectTrigger>
                  <SelectContent>
                    {users
                      .filter(u => ['Veterinarian', 'Technician', 'Farm Manager'].includes(u.role))
                      .map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name} - {user.role}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Additional observations, heat signs, behavioral notes, etc." rows={3} />
              </div>
            </div>
          </ScrollArea>
          </DockableForm>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-stone-600">Pregnant Animals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-green-900">
              {pregnancyChecks.filter(p => p.result === 'Pregnant').length}
            </div>
            <p className="text-stone-500">Currently pregnant</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-stone-600">Open Animals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-green-900">
              {femaleAnimals.filter(a => a.reproductiveStatus === 'Open' || !a.reproductiveStatus).length}
            </div>
            <p className="text-stone-500">Available for breeding</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-stone-600">Due This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-green-900">
              {pregnancyChecks.filter(p => {
                if (!p.expectedDueDate) return false;
                const dueDate = new Date(p.expectedDueDate);
                return dueDate.getMonth() === new Date().getMonth();
              }).length}
            </div>
            <p className="text-stone-500">Expected calvings</p>
          </CardContent>
        </Card>
      </div>

      {/* Pregnancy Tracker */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Pregnancy Tracker</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tag Number</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Farm</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expected Due Date</TableHead>
                <TableHead>Days Until Due</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pregnancyChecks
                .filter(p => p.result === 'Pregnant')
                .map((check) => {
                  const animal = animals.find(a => a.id === check.animalId);
                  if (!animal) return null;
                  const daysUntilDue = check.expectedDueDate ? getDaysUntilDue(check.expectedDueDate) : null;
                  return (
                    <TableRow key={check.id}>
                      <TableCell>{animal.tagNumber}</TableCell>
                      <TableCell>{animal.name || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-stone-100">{animal.farm}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor('Pregnant')}>
                          Pregnant
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {check.expectedDueDate ? new Date(check.expectedDueDate).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        {daysUntilDue !== null && (
                          <span className={daysUntilDue <= 30 ? 'text-amber-600' : 'text-stone-600'}>
                            {daysUntilDue} days
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="link"
                          className="text-green-700 p-0"
                          onClick={() => onViewAnimal(animal.id)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent Breeding Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Breeding Events</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Tag Number</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Sire</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {breedingEvents.map((event) => {
                const animal = animals.find(a => a.id === event.animalId);
                const pregnancy = pregnancyChecks.find(p => p.breedingEventId === event.id);
                if (!animal) return null;
                return (
                  <TableRow key={event.id}>
                    <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                    <TableCell>{animal.tagNumber}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{event.method}</Badge>
                    </TableCell>
                    <TableCell>{event.sireName || '-'}</TableCell>
                    <TableCell>{event.technicianName}</TableCell>
                    <TableCell>
                      {pregnancy ? (
                        <Badge variant="outline" className={getStatusColor(pregnancy.result)}>
                          {pregnancy.result}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-stone-100 text-stone-600">
                          Pending Check
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="link"
                        className="text-green-700 p-0"
                        onClick={() => onViewAnimal(animal.id)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
