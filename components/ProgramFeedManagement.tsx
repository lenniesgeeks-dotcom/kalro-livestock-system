import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { 
  Wheat, 
  Plus, 
  Users,
  TrendingUp,
  Package,
  AlertCircle,
  CheckCircle,
  Calendar,
  BarChart3,
  PieChart,
  Download
} from 'lucide-react';
import { 
  programFeedBalances,
  animalGroups,
  groupFeedConsumption,
  type Program,
  type AnimalGroup,
  type ProgramFeedBalance
} from '../lib/data';
import DockableForm from './DockableForm';

export default function ProgramFeedManagement() {
  const [selectedProgram, setSelectedProgram] = useState<Program>('NSS');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedFeedType, setSelectedFeedType] = useState('');
  const [activeTab, setActiveTab] = useState('balances');

  // Filter data by selected program
  const programGroups = animalGroups.filter(g => g.program === selectedProgram);
  const programBalances = programFeedBalances.filter(b => b.program === selectedProgram);
  const programConsumption = groupFeedConsumption.filter(c => c.program === selectedProgram);

  // Calculate metrics
  const totalAnimals = programGroups.reduce((sum, g) => sum + g.animalCount, 0);
  const totalAllocated = programBalances.reduce((sum, b) => sum + b.allocatedQuantity, 0);
  const totalConsumed = programBalances.reduce((sum, b) => sum + b.consumedQuantity, 0);
  const totalRemaining = programBalances.reduce((sum, b) => sum + b.remainingQuantity, 0);
  const consumptionRate = totalAllocated > 0 ? (totalConsumed / totalAllocated) * 100 : 0;

  // Feeds running low (less than 20% remaining)
  const lowFeeds = programBalances.filter(b => 
    b.allocatedQuantity > 0 && (b.remainingQuantity / b.allocatedQuantity) < 0.2
  );

  // Depleted feeds
  const depletedFeeds = programBalances.filter(b => b.remainingQuantity === 0);

  // Recent consumption (last 7 days)
  const recentConsumption = programConsumption.slice(0, 10);

  const getProgressColor = (balance: ProgramFeedBalance) => {
    const percentage = balance.allocatedQuantity > 0 
      ? (balance.remainingQuantity / balance.allocatedQuantity) * 100 
      : 0;
    
    if (percentage === 0) return 'bg-red-600';
    if (percentage < 20) return 'bg-amber-600';
    if (percentage < 50) return 'bg-blue-600';
    return 'bg-green-600';
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Program Feed Management</h1>
          <p className="text-stone-600">Manage allocated feeds and track consumption by animal groups</p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex items-center gap-2">
            <Label htmlFor="program-select" className="text-sm">Program:</Label>
            <Select value={selectedProgram} onValueChange={(val) => setSelectedProgram(val as Program)}>
              <SelectTrigger id="program-select" className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NSS">NSS</SelectItem>
                <SelectItem value="DCRS">DCRS</SelectItem>
                <SelectItem value="SRRP">SRRP</SelectItem>
                <SelectItem value="SHEEP">SHEEP</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DockableForm
            trigger={
              <Button className="bg-green-700 hover:bg-green-800">
                <Plus className="h-4 w-4 mr-2" />
                Record Consumption
              </Button>
            }
            title="Record Group Feed Consumption"
            description={`Record feed consumption for ${selectedProgram} program animal groups`}
            defaultWidth={700}
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button className="bg-green-700 hover:bg-green-800">Save Consumption</Button>
              </div>
            }
          >
            <div className="space-y-4">
              <Alert className="border-blue-200 bg-blue-50">
                <Package className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800 text-sm">
                  Recording consumption will automatically deduct from your program's feed balance and update inventory.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cons-date">Consumption Date</Label>
                  <Input id="cons-date" type="date" defaultValue="2024-11-08" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cons-program">Program</Label>
                  <Input id="cons-program" value={selectedProgram} readOnly className="bg-stone-50" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="animal-group">
                  Animal Group
                  <span className="text-xs text-stone-500 ml-2">({programGroups.length} groups available)</span>
                </Label>
                <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                  <SelectTrigger id="animal-group">
                    <SelectValue placeholder="Select animal group" />
                  </SelectTrigger>
                  <SelectContent>
                    {programGroups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        <div className="flex items-center justify-between w-full gap-4">
                          <span>{group.name}</span>
                          <span className="text-xs text-stone-500">
                            {group.animalCount} animals • {group.farm} Farm
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feed-type-cons">
                  Feed Type
                  <span className="text-xs text-stone-500 ml-2">(From allocated feeds)</span>
                </Label>
                <Select value={selectedFeedType} onValueChange={setSelectedFeedType}>
                  <SelectTrigger id="feed-type-cons">
                    <SelectValue placeholder="Select feed type" />
                  </SelectTrigger>
                  <SelectContent>
                    {programBalances.map((balance) => {
                      const isLow = balance.remainingQuantity <= balance.allocatedQuantity * 0.2;
                      const isDepleted = balance.remainingQuantity === 0;

                      return (
                        <SelectItem 
                          key={balance.id} 
                          value={balance.feedType}
                          disabled={isDepleted}
                        >
                          <div className="flex items-center justify-between w-full gap-4">
                            <span>{balance.feedType}</span>
                            <div className="flex items-center gap-2">
                              {isDepleted ? (
                                <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 text-xs">
                                  Depleted
                                </Badge>
                              ) : isLow ? (
                                <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
                                  Low: {balance.remainingQuantity} {balance.unit}
                                </Badge>
                              ) : (
                                <span className="text-xs text-green-600">
                                  ✓ {balance.remainingQuantity} {balance.unit}
                                </span>
                              )}
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {selectedFeedType && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    {(() => {
                      const balance = programBalances.find(b => b.feedType === selectedFeedType);
                      if (!balance) return null;
                      return (
                        <div className="space-y-1">
                          <div><strong>Feed:</strong> {balance.feedType}</div>
                          <div><strong>Available:</strong> {balance.remainingQuantity} {balance.unit}</div>
                          <div><strong>Allocated Total:</strong> {balance.allocatedQuantity} {balance.unit}</div>
                          <div><strong>Already Used:</strong> {balance.consumedQuantity} {balance.unit}</div>
                        </div>
                      );
                    })()}
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity Consumed</Label>
                  <Input id="quantity" type="number" placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Input 
                    id="unit" 
                    value={selectedFeedType ? programBalances.find(b => b.feedType === selectedFeedType)?.unit || 'kg' : 'kg'} 
                    readOnly 
                    className="bg-stone-50" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea 
                  id="notes" 
                  placeholder="e.g., Morning feeding, Special diet, etc." 
                  rows={2}
                />
              </div>
            </div>
          </DockableForm>
        </div>
      </div>

      {/* Program Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Animal Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600 mb-1">{programGroups.length}</div>
            <p className="text-sm text-stone-500">{totalAnimals} total animals</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Total Allocated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-green-700 mb-1">{totalAllocated}</div>
            <p className="text-sm text-stone-500">kg of feed</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Total Consumed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-purple-600 mb-1">{totalConsumed}</div>
            <p className="text-sm text-stone-500">{consumptionRate.toFixed(1)}% of allocated</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Wheat className="h-4 w-4" />
              Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-amber-600 mb-1">{totalRemaining}</div>
            <p className="text-sm text-stone-500">kg available</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Action Needed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-red-600 mb-1">{lowFeeds.length + depletedFeeds.length}</div>
            <p className="text-sm text-stone-500">Low/depleted feeds</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(lowFeeds.length > 0 || depletedFeeds.length > 0) && (
        <div className="space-y-3 mb-6">
          {depletedFeeds.length > 0 && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>{depletedFeeds.length}</strong> feed type(s) depleted: {depletedFeeds.map(f => f.feedType).join(', ')}. 
                Submit a new requisition to continue feeding.
              </AlertDescription>
            </Alert>
          )}
          {lowFeeds.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>{lowFeeds.length}</strong> feed type(s) running low (&lt;20% remaining). Plan for requisition soon.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="balances" className="gap-2">
            <Package className="h-4 w-4" />
            Feed Balances
          </TabsTrigger>
          <TabsTrigger value="consumption" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Consumption
          </TabsTrigger>
          <TabsTrigger value="groups" className="gap-2">
            <Users className="h-4 w-4" />
            Animal Groups
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <Calendar className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        {/* Feed Balances Tab */}
        <TabsContent value="balances" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Allocated Feed Balances - {selectedProgram}</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {programBalances.length === 0 ? (
                <div className="text-center py-8 text-stone-500">
                  <Package className="h-12 w-12 mx-auto mb-3 text-stone-400" />
                  <p>No feed allocations for this program yet</p>
                  <p className="text-sm mt-2">Submit a feed requisition to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {programBalances.map((balance) => {
                    const percentageRemaining = balance.allocatedQuantity > 0
                      ? (balance.remainingQuantity / balance.allocatedQuantity) * 100
                      : 0;
                    const percentageUsed = balance.allocatedQuantity > 0
                      ? (balance.consumedQuantity / balance.allocatedQuantity) * 100
                      : 0;

                    return (
                      <Card key={balance.id} className="border-l-4" style={{ borderLeftColor: percentageRemaining === 0 ? '#dc2626' : percentageRemaining < 20 ? '#f59e0b' : '#10b981' }}>
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-medium text-lg">{balance.feedType}</h3>
                              <p className="text-sm text-stone-500">Last updated: {balance.lastUpdated}</p>
                            </div>
                            <div className="text-right">
                              {percentageRemaining === 0 ? (
                                <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                                  Depleted
                                </Badge>
                              ) : percentageRemaining < 20 ? (
                                <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                                  Low Stock
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                  Available
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="text-center p-3 bg-blue-50 rounded-lg">
                              <div className="text-2xl text-blue-700">{balance.allocatedQuantity}</div>
                              <div className="text-xs text-stone-600 mt-1">Allocated {balance.unit}</div>
                            </div>
                            <div className="text-center p-3 bg-purple-50 rounded-lg">
                              <div className="text-2xl text-purple-700">{balance.consumedQuantity}</div>
                              <div className="text-xs text-stone-600 mt-1">Consumed {balance.unit}</div>
                            </div>
                            <div className="text-center p-3 bg-green-50 rounded-lg">
                              <div className="text-2xl text-green-700">{balance.remainingQuantity}</div>
                              <div className="text-xs text-stone-600 mt-1">Remaining {balance.unit}</div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-stone-600">Usage Progress</span>
                              <span className="text-stone-700">{percentageUsed.toFixed(1)}% used</span>
                            </div>
                            <Progress value={percentageUsed} className="h-2" />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Consumption Records Tab */}
        <TabsContent value="consumption" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feed Consumption Records - {selectedProgram}</CardTitle>
            </CardHeader>
            <CardContent>
              {programConsumption.length === 0 ? (
                <div className="text-center py-8 text-stone-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-3 text-stone-400" />
                  <p>No consumption records yet</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Animal Group</TableHead>
                      <TableHead>Feed Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Recorded By</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {programConsumption.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.consumptionDate}</TableCell>
                        <TableCell>{record.groupName}</TableCell>
                        <TableCell>{record.feedType}</TableCell>
                        <TableCell>
                          <span className="text-purple-600">
                            {record.quantity} {record.unit}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-stone-600">{record.recordedBy}</TableCell>
                        <TableCell className="text-sm text-stone-500">{record.notes || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Animal Groups Tab */}
        <TabsContent value="groups" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Animal Groups - {selectedProgram}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {programGroups.map((group) => {
                  // Calculate consumption for this group
                  const groupConsumption = programConsumption.filter(c => c.groupId === group.id);
                  const totalGroupConsumption = groupConsumption.reduce((sum, c) => sum + c.quantity, 0);
                  const feedTypes = new Set(groupConsumption.map(c => c.feedType)).size;

                  return (
                    <Card key={group.id} className="border-l-4 border-l-blue-500">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center justify-between">
                          <span>{group.name}</span>
                          <Badge variant="outline">{group.category}</Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-stone-600">Farm:</span>
                            <div>{group.farm}</div>
                          </div>
                          <div>
                            <span className="text-stone-600">Animals:</span>
                            <div className="text-blue-700">{group.animalCount}</div>
                          </div>
                        </div>
                        {group.description && (
                          <p className="text-sm text-stone-600 border-t pt-2">{group.description}</p>
                        )}
                        <div className="border-t pt-3 space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-stone-600">Total Consumed:</span>
                            <span className="text-purple-600">{totalGroupConsumption} kg</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-stone-600">Feed Types:</span>
                            <span className="text-stone-700">{feedTypes}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-stone-600">Records:</span>
                            <span className="text-stone-700">{groupConsumption.length}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Consumption by Feed Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {programConsumption
                    .reduce((acc: any[], curr) => {
                      const existing = acc.find(item => item.feedType === curr.feedType);
                      if (existing) {
                        existing.totalQuantity += curr.quantity;
                        existing.count += 1;
                      } else {
                        acc.push({
                          feedType: curr.feedType,
                          totalQuantity: curr.quantity,
                          unit: curr.unit,
                          count: 1,
                        });
                      }
                      return acc;
                    }, [])
                    .sort((a, b) => b.totalQuantity - a.totalQuantity)
                    .map((item, index) => {
                      const balance = programBalances.find(b => b.feedType === item.feedType);
                      const percentUsed = balance ? (item.totalQuantity / balance.allocatedQuantity) * 100 : 0;

                      return (
                        <div key={item.feedType} className="p-3 bg-stone-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-700 rounded-full">
                                {index + 1}
                              </div>
                              <div>
                                <div className="text-sm font-medium">{item.feedType}</div>
                                <div className="text-xs text-stone-500">
                                  {item.count} consumption records
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-purple-700">{item.totalQuantity} {item.unit}</div>
                              {balance && (
                                <div className="text-xs text-stone-500">{percentUsed.toFixed(0)}% of allocated</div>
                              )}
                            </div>
                          </div>
                          {balance && (
                            <Progress value={percentUsed} className="h-1.5" />
                          )}
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Consumption by Animal Group</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {programGroups
                    .map(group => {
                      const groupCons = programConsumption.filter(c => c.groupId === group.id);
                      const totalCons = groupCons.reduce((sum, c) => sum + c.quantity, 0);
                      const feedTypes = new Set(groupCons.map(c => c.feedType)).size;

                      return {
                        ...group,
                        totalConsumption: totalCons,
                        feedTypes,
                        avgPerAnimal: group.animalCount > 0 ? totalCons / group.animalCount : 0,
                      };
                    })
                    .sort((a, b) => b.totalConsumption - a.totalConsumption)
                    .map((item, index) => (
                      <div key={item.id} className="p-3 bg-stone-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full">
                              {index + 1}
                            </div>
                            <div>
                              <div className="text-sm font-medium">{item.name}</div>
                              <div className="text-xs text-stone-500">
                                {item.animalCount} animals • {item.feedTypes} feed types
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-blue-700">{item.totalConsumption} kg</div>
                            <div className="text-xs text-stone-500">
                              {item.avgPerAnimal.toFixed(1)} kg/animal
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Program Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg text-center">
                  <div className="text-3xl text-blue-700 mb-1">{programGroups.length}</div>
                  <div className="text-sm text-stone-600">Active Groups</div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <div className="text-3xl text-green-700 mb-1">{programBalances.length}</div>
                  <div className="text-sm text-stone-600">Feed Types Allocated</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg text-center">
                  <div className="text-3xl text-purple-700 mb-1">{programConsumption.length}</div>
                  <div className="text-sm text-stone-600">Consumption Records</div>
                </div>
                <div className="p-4 bg-amber-50 rounded-lg text-center">
                  <div className="text-3xl text-amber-700 mb-1">
                    {totalAnimals > 0 ? (totalConsumed / totalAnimals).toFixed(1) : 0}
                  </div>
                  <div className="text-sm text-stone-600">Avg kg/Animal</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity - {selectedProgram}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentConsumption.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-stone-500" />
                      <div>
                        <div className="text-sm">{record.groupName}</div>
                        <div className="text-xs text-stone-500">
                          {record.consumptionDate} • {record.recordedBy}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">{record.feedType}</div>
                      <div className="text-sm text-purple-600">
                        {record.quantity} {record.unit}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
