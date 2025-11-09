import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Plus, ArrowRightLeft, TrendingDown, User } from 'lucide-react';
import { animals, movements, type Farm } from '../lib/data';
import DockableForm from './DockableForm';
import { AnimalSelector } from './AnimalSelector';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner';

interface AnimalMovementsProps {
  onViewAnimal: (animalId: string) => void;
}

export default function AnimalMovements({ onViewAnimal }: AnimalMovementsProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [selectedExitAnimalId, setSelectedExitAnimalId] = useState('');
  const [toFarm, setToFarm] = useState('');
  const [transferDate, setTransferDate] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [transferRecordedBy, setTransferRecordedBy] = useState('');
  
  // Exit form state
  const [exitType, setExitType] = useState('');
  const [exitDate, setExitDate] = useState('');
  const [exitReason, setExitReason] = useState('');
  const [exitRecordedBy, setExitRecordedBy] = useState('');
  const [isExternalTransfer, setIsExternalTransfer] = useState(false);
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newOwnerFarm, setNewOwnerFarm] = useState('');
  const [newOwnerContact, setNewOwnerContact] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [newOwnerAddress, setNewOwnerAddress] = useState('');

  const transfers = movements.filter(m => m.type === 'Transfer' && !m.isExternalTransfer);
  const exits = movements.filter(m => m.type !== 'Transfer' || m.isExternalTransfer);

  const recentMovements = movements
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'Transfer': 'bg-blue-100 text-blue-800 border-blue-200',
      'Sale': 'bg-green-100 text-green-800 border-green-200',
      'Death': 'bg-red-100 text-red-800 border-red-200',
      'Cull': 'bg-amber-100 text-amber-800 border-amber-200',
    };
    return colors[type] || 'bg-stone-100 text-stone-800 border-stone-200';
  };

  // Get the selected animal's current farm
  const getSelectedAnimalFarm = (animalId: string): Farm | undefined => {
    const animal = animals.find(a => a.id === animalId);
    return animal?.farm;
  };

  const handleTransferSubmit = () => {
    if (!selectedAnimalId || !toFarm || !transferDate || !transferRecordedBy) {
      toast.error('Missing required fields', {
        description: 'Please fill in all required fields.'
      });
      return;
    }

    const animal = animals.find(a => a.id === selectedAnimalId);
    if (!animal) {
      toast.error('Animal not found');
      return;
    }

    // Here you would save the transfer to your backend
    toast.success('Transfer recorded successfully', {
      description: `${animal.tagNumber} transferred from ${animal.farm} to ${toFarm}`
    });

    // Reset form
    setSelectedAnimalId('');
    setToFarm('');
    setTransferDate('');
    setTransferReason('');
    setTransferRecordedBy('');
  };

  const handleExitSubmit = () => {
    if (!selectedExitAnimalId || !exitType || !exitDate || !exitRecordedBy) {
      toast.error('Missing required fields', {
        description: 'Please fill in all required fields.'
      });
      return;
    }

    if (isExternalTransfer && (!newOwnerName || !newOwnerContact)) {
      toast.error('Missing owner details', {
        description: 'Please provide new owner name and contact information.'
      });
      return;
    }

    const animal = animals.find(a => a.id === selectedExitAnimalId);
    if (!animal) {
      toast.error('Animal not found');
      return;
    }

    // Here you would save the exit to your backend and mark animal as exited
    const exitMessage = isExternalTransfer 
      ? `${animal.tagNumber} sold to ${newOwnerName}`
      : `${animal.tagNumber} exit recorded as ${exitType}`;
    
    toast.success('Exit recorded successfully', {
      description: exitMessage
    });

    // Reset form
    setSelectedExitAnimalId('');
    setExitType('');
    setExitDate('');
    setExitReason('');
    setExitRecordedBy('');
    setIsExternalTransfer(false);
    setNewOwnerName('');
    setNewOwnerFarm('');
    setNewOwnerContact('');
    setNewOwnerEmail('');
    setNewOwnerAddress('');
  };

  const selectedAnimalFarm = getSelectedAnimalFarm(selectedAnimalId);
  const selectedExitAnimalFarm = getSelectedAnimalFarm(selectedExitAnimalId);

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Animal Movements & Transfers</h1>
          <p className="text-stone-600">Track animal movements between farms and exits</p>
        </div>
        <div className="flex gap-2">
          <DockableForm
            trigger={
              <Button variant="outline" className="border-green-700 text-green-700 hover:bg-green-50">
                <ArrowRightLeft className="h-4 w-4 mr-2" />
                Record Transfer
              </Button>
            }
            title="Record Animal Transfer"
            description="Record the transfer of an animal between KALRO farms."
            defaultWidth={700}
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button 
                  className="bg-green-700 hover:bg-green-800"
                  onClick={handleTransferSubmit}
                >
                  Record Transfer
                </Button>
              </div>
            }
          >
            <div className="space-y-4">
                <AnimalSelector
                  id="animal"
                  label="Select Animal(s)"
                  value={selectedAnimalId}
                  onChange={setSelectedAnimalId}
                  placeholder="Search by tag number, name, or breed..."
                  showSpeciesFilter={true}
                />
                
                {selectedAnimalId && selectedAnimalFarm && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                      <strong>Current Location:</strong> {selectedAnimalFarm} Farm
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fromFarm">From Farm</Label>
                    <Input 
                      id="fromFarm" 
                      value={selectedAnimalFarm || 'Select an animal first'} 
                      disabled
                      className="bg-stone-100"
                    />
                    <p className="text-xs text-stone-500">Auto-filled from animal's current location</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toFarm">To Farm *</Label>
                    <Select value={toFarm} onValueChange={setToFarm}>
                      <SelectTrigger id="toFarm">
                        <SelectValue placeholder="Select destination farm" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Main">Main</SelectItem>
                        <SelectItem value="Top">Top</SelectItem>
                        <SelectItem value="Lower">Lower</SelectItem>
                        <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Transfer Date *</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Transfer</Label>
                  <Textarea 
                    id="reason" 
                    placeholder="e.g., Farm capacity management, program reassignment"
                    value={transferReason}
                    onChange={(e) => setTransferReason(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recordedBy">Recorded By *</Label>
                  <Input 
                    id="recordedBy" 
                    placeholder="Your name"
                    value={transferRecordedBy}
                    onChange={(e) => setTransferRecordedBy(e.target.value)}
                  />
                </div>
              </div>
          </DockableForm>

          <DockableForm
            trigger={
              <Button className="bg-green-700 hover:bg-green-800">
                <Plus className="h-4 w-4 mr-2" />
                Record Exit
              </Button>
            }
            title="Record Animal Exit"
            description="Record when an animal exits the system via sale, death, or culling."
            defaultWidth={700}
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button 
                  className="bg-red-700 hover:bg-red-800"
                  onClick={handleExitSubmit}
                >
                  Record Exit
                </Button>
              </div>
            }
          >
            <div className="space-y-4">
                <AnimalSelector
                  id="exitAnimal"
                  label="Select Animal"
                  value={selectedExitAnimalId}
                  onChange={setSelectedExitAnimalId}
                  placeholder="Search by tag number, name, or breed..."
                  showSpeciesFilter={true}
                />

                {selectedExitAnimalId && selectedExitAnimalFarm && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                      <strong>Current Location:</strong> {selectedExitAnimalFarm} Farm
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="exitType">Exit Type *</Label>
                    <Select value={exitType} onValueChange={setExitType}>
                      <SelectTrigger id="exitType">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sale">Sale</SelectItem>
                        <SelectItem value="Death">Death</SelectItem>
                        <SelectItem value="Cull">Culling</SelectItem>
                        <SelectItem value="Transfer">Transfer (External)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exitDate">Date *</Label>
                    <Input 
                      id="exitDate" 
                      type="date" 
                      value={exitDate}
                      onChange={(e) => setExitDate(e.target.value)}
                    />
                  </div>
                </div>

                {/* External Transfer Option */}
                <div className="flex items-center space-x-2 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <Checkbox 
                    id="externalTransfer" 
                    checked={isExternalTransfer}
                    onCheckedChange={(checked) => setIsExternalTransfer(checked as boolean)}
                  />
                  <div className="flex-1">
                    <Label 
                      htmlFor="externalTransfer" 
                      className="cursor-pointer"
                    >
                      Transfer to external owner (outside KALRO farms)
                    </Label>
                    <p className="text-xs text-stone-600 mt-1">
                      Check this if the animal is being sold or transferred to a new owner outside KALRO
                    </p>
                  </div>
                </div>

                {/* External Owner Details - Show when checkbox is checked */}
                {isExternalTransfer && (
                  <div className="border border-amber-300 bg-amber-50/50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-2 text-amber-900 pb-2 border-b border-amber-200">
                      <User className="h-4 w-4" />
                      <span className="font-medium">New Owner Details</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="newOwnerName" className="text-sm">Owner Name *</Label>
                        <Input 
                          id="newOwnerName" 
                          placeholder="Full name"
                          value={newOwnerName}
                          onChange={(e) => setNewOwnerName(e.target.value)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="newOwnerFarm" className="text-sm">Farm/Organization</Label>
                        <Input 
                          id="newOwnerFarm" 
                          placeholder="e.g., Green Valley Farm"
                          value={newOwnerFarm}
                          onChange={(e) => setNewOwnerFarm(e.target.value)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="newOwnerContact" className="text-sm">Phone Number *</Label>
                        <Input 
                          id="newOwnerContact" 
                          placeholder="+254 700 000 000"
                          value={newOwnerContact}
                          onChange={(e) => setNewOwnerContact(e.target.value)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="newOwnerEmail" className="text-sm">Email Address</Label>
                        <Input 
                          id="newOwnerEmail" 
                          type="email"
                          placeholder="owner@example.com"
                          value={newOwnerEmail}
                          onChange={(e) => setNewOwnerEmail(e.target.value)}
                          className="h-9"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="newOwnerAddress" className="text-sm">Physical Address</Label>
                      <Textarea 
                        id="newOwnerAddress" 
                        placeholder="Location/address of the new owner"
                        value={newOwnerAddress}
                        onChange={(e) => setNewOwnerAddress(e.target.value)}
                        rows={2}
                        className="resize-none"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="exitReason">Reason/Notes *</Label>
                  <Textarea 
                    id="exitReason" 
                    placeholder="Provide details about the exit"
                    value={exitReason}
                    onChange={(e) => setExitReason(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exitRecordedBy">Recorded By *</Label>
                  <Input 
                    id="exitRecordedBy" 
                    placeholder="Your name"
                    value={exitRecordedBy}
                    onChange={(e) => setExitRecordedBy(e.target.value)}
                  />
                </div>
              </div>
          </DockableForm>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-stone-600">Internal Transfers</CardTitle>
            <ArrowRightLeft className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-900 mb-1">{transfers.length}</div>
            <p className="text-stone-500">Between KALRO farms</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-stone-600">Total Exits</CardTitle>
            <TrendingDown className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-900 mb-1">{exits.length}</div>
            <p className="text-stone-500">Sales, deaths, culls</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-stone-600">External Transfers</CardTitle>
            <User className="h-5 w-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-900 mb-1">
              {movements.filter(m => m.isExternalTransfer).length}
            </div>
            <p className="text-stone-500">To external owners</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-stone-600">Active Animals</CardTitle>
            <ArrowRightLeft className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-900 mb-1">
              {animals.filter(a => a.isActive !== false).length}
            </div>
            <p className="text-stone-500">Currently on farms</p>
          </CardContent>
        </Card>
      </div>

      {/* Farm Distribution */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Current Farm Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(['Main', 'Top', 'Lower', 'Ol Magogo'] as Farm[]).map(farm => {
              const count = animals.filter(a => a.farm === farm && a.isActive !== false).length;
              return (
                <div key={farm} className="border border-stone-200 rounded-lg p-4 text-center">
                  <div className="text-stone-600 mb-2">{farm} Farm</div>
                  <div className="text-green-900">{count} Animals</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Movement History */}
      <Card>
        <CardHeader>
          <CardTitle>Movement History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Tag Number</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>From Farm</TableHead>
                <TableHead>To/Destination</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Recorded By</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((movement) => {
                  const animal = animals.find(a => a.id === movement.animalId);
                  if (!animal) return null;
                  return (
                    <TableRow key={movement.id}>
                      <TableCell>{new Date(movement.date).toLocaleDateString()}</TableCell>
                      <TableCell>{animal.tagNumber}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getTypeColor(movement.type)}>
                          {movement.type}
                          {movement.isExternalTransfer && ' (External)'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-stone-100">
                          {movement.fromFarm}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {movement.isExternalTransfer && movement.newOwnerName ? (
                          <div className="text-sm">
                            <div className="font-medium text-amber-900">{movement.newOwnerName}</div>
                            {movement.newOwnerFarm && (
                              <div className="text-stone-500">{movement.newOwnerFarm}</div>
                            )}
                          </div>
                        ) : movement.toFarm ? (
                          <Badge variant="outline" className="bg-stone-100">
                            {movement.toFarm}
                          </Badge>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{movement.reason || '-'}</TableCell>
                      <TableCell>{movement.recordedBy}</TableCell>
                      <TableCell>
                        <Button
                          variant="link"
                          className="text-green-700 p-0"
                          onClick={() => onViewAnimal(animal.id)}
                        >
                          View Animal
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              }
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
