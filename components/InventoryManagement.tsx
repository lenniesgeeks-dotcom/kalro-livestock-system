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
import { 
  Package, 
  Plus, 
  AlertCircle, 
  TrendingDown,
  Pill,
  Wheat,
  FlaskConical,
  Boxes,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Download,
  Filter,
  DollarSign
} from 'lucide-react';
import { 
  medicalInventory, 
  feedInventory, 
  semenTanks,
  semenStraws,
  supplyInventory,
  inventoryTransactions,
  type MedicalInventory,
  type FeedInventory,
  type SemenTank,
  type SemenStraw,
  type SupplyInventory,
  type InventoryTransaction
} from '../lib/data';
import DockableForm from './DockableForm';

export default function InventoryManagement() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate overview metrics
  const lowStockMedicines = medicalInventory.filter(m => m.currentStock <= m.reorderLevel);
  const lowStockFeeds = feedInventory.filter(f => f.currentStock <= f.reorderLevel);
  const lowStockSupplies = supplyInventory.filter(s => s.currentStock <= s.reorderLevel);
  const totalLowStock = lowStockMedicines.length + lowStockFeeds.length + lowStockSupplies.length;

  const expiringMedicines = medicalInventory.filter(m => {
    if (!m.expiryDate) return false;
    const expiryDate = new Date(m.expiryDate);
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
    return expiryDate <= threeMonthsFromNow;
  });

  const totalMedicalValue = medicalInventory.reduce((sum, m) => sum + (m.currentStock * m.unitCost), 0);
  const totalFeedValue = feedInventory.reduce((sum, f) => sum + (f.currentStock * f.unitCost), 0);
  const totalSemenValue = semenStraws.reduce((sum, s) => sum + (s.quantity * s.costPerStraw), 0);
  const totalSupplyValue = supplyInventory.reduce((sum, s) => sum + (s.currentStock * s.unitCost), 0);
  const totalInventoryValue = totalMedicalValue + totalFeedValue + totalSemenValue + totalSupplyValue;

  // Recent transactions
  const recentTransactions = inventoryTransactions.slice(0, 10);

  const getTransactionIcon = (type: InventoryTransaction['type']) => {
    switch(type) {
      case 'Purchase': return <ArrowDownRight className="h-4 w-4 text-green-600" />;
      case 'Sale': return <ArrowUpRight className="h-4 w-4 text-blue-600" />;
      case 'Usage': return <TrendingDown className="h-4 w-4 text-amber-600" />;
      case 'Allocation': return <Package className="h-4 w-4 text-purple-600" />;
      default: return <Package className="h-4 w-4 text-stone-600" />;
    }
  };

  const getTransactionColor = (type: InventoryTransaction['type']) => {
    switch(type) {
      case 'Purchase': return 'bg-green-100 text-green-800 border-green-200';
      case 'Sale': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Usage': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Allocation': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-stone-100 text-stone-800 border-stone-200';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Inventory Management</h1>
          <p className="text-stone-600">Manage all assets and consumables across farms</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <DockableForm
            trigger={
              <Button className="bg-green-700 hover:bg-green-800">
                <Plus className="h-4 w-4 mr-2" />
                Add Stock
              </Button>
            }
            title="Add Inventory Stock"
            description="Record new stock purchases or adjustments"
            defaultWidth={700}
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button className="bg-green-700 hover:bg-green-800">Save Transaction</Button>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trans-type">Transaction Type</Label>
                  <Select>
                    <SelectTrigger id="trans-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="purchase">Purchase</SelectItem>
                      <SelectItem value="sale">Sale</SelectItem>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                      <SelectItem value="wastage">Wastage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="medicine">Medicine</SelectItem>
                      <SelectItem value="feed">Feed & Fodder</SelectItem>
                      <SelectItem value="semen">Semen Straws</SelectItem>
                      <SelectItem value="supply">Supplies</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item">Item</Label>
                <Select>
                  <SelectTrigger id="item">
                    <SelectValue placeholder="Select item" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="item1">Item 1</SelectItem>
                    <SelectItem value="item2">Item 2</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" type="number" placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit-cost">Unit Cost (KES)</Label>
                  <Input id="unit-cost" type="number" placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total">Total Amount (KES)</Label>
                  <Input id="total" type="number" placeholder="0.00" readOnly />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier">Supplier (Optional)</Label>
                <Input id="supplier" placeholder="Supplier name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Additional notes..." />
              </div>
            </div>
          </DockableForm>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-amber-600 mb-1">{totalLowStock}</div>
            <p className="text-sm text-stone-500">Requires reordering</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-red-600 mb-1">{expiringMedicines.length}</div>
            <p className="text-sm text-stone-500">Within 3 months</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-green-700 mb-1">
              {(totalInventoryValue / 1000).toFixed(0)}K
            </div>
            <p className="text-sm text-stone-500">KES</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Total Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600 mb-1">
              {medicalInventory.length + feedInventory.length + supplyInventory.length + semenStraws.length}
            </div>
            <p className="text-sm text-stone-500">Stock keeping units</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(totalLowStock > 0 || expiringMedicines.length > 0) && (
        <div className="space-y-3 mb-6">
          {totalLowStock > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>{totalLowStock}</strong> items are below reorder level. Review and restock immediately.
              </AlertDescription>
            </Alert>
          )}
          {expiringMedicines.length > 0 && (
            <Alert className="border-red-200 bg-red-50">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>{expiringMedicines.length}</strong> medicines expiring within 3 months. Plan usage accordingly.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" className="gap-2">
            <Package className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="medicines" className="gap-2">
            <Pill className="h-4 w-4" />
            Medicines
          </TabsTrigger>
          <TabsTrigger value="feeds" className="gap-2">
            <Wheat className="h-4 w-4" />
            Feeds
          </TabsTrigger>
          <TabsTrigger value="semen" className="gap-2">
            <FlaskConical className="h-4 w-4" />
            Semen
          </TabsTrigger>
          <TabsTrigger value="supplies" className="gap-2">
            <Boxes className="h-4 w-4" />
            Supplies
          </TabsTrigger>
          <TabsTrigger value="transactions" className="gap-2">
            <DollarSign className="h-4 w-4" />
            Transactions
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTransactions.map((trans) => (
                  <div key={trans.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(trans.type)}
                      <div>
                        <div className="text-sm">{trans.itemName}</div>
                        <div className="text-xs text-stone-500">
                          {trans.date} • {trans.recordedBy}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className={getTransactionColor(trans.type)}>
                        {trans.type}
                      </Badge>
                      <div className="text-sm mt-1">
                        <span className={trans.quantity > 0 ? 'text-green-600' : 'text-red-600'}>
                          {trans.quantity > 0 ? '+' : ''}{trans.quantity} {trans.unit}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Stock Value by Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Pill className="h-4 w-4 text-red-600" />
                    <span>Medicines</span>
                  </div>
                  <span className="text-green-700">KES {totalMedicalValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Wheat className="h-4 w-4 text-amber-600" />
                    <span>Feeds & Fodder</span>
                  </div>
                  <span className="text-green-700">KES {totalFeedValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-blue-600" />
                    <span>Semen Straws</span>
                  </div>
                  <span className="text-green-700">KES {totalSemenValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Boxes className="h-4 w-4 text-purple-600" />
                    <span>Supplies</span>
                  </div>
                  <span className="text-green-700">KES {totalSupplyValue.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Items Requiring Action</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {lowStockMedicines.slice(0, 3).map((med) => (
                  <div key={med.id} className="flex justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <div>
                      <div className="text-sm">{med.name}</div>
                      <div className="text-xs text-stone-500">Medicine - Low stock</div>
                    </div>
                    <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                      {med.currentStock} {med.unit}
                    </Badge>
                  </div>
                ))}
                {lowStockFeeds.slice(0, 2).map((feed) => (
                  <div key={feed.id} className="flex justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <div>
                      <div className="text-sm">{feed.feedType}</div>
                      <div className="text-xs text-stone-500">Feed - Low stock</div>
                    </div>
                    <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                      {feed.currentStock} {feed.unit}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Medicines Tab */}
        <TabsContent value="medicines" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Medical Inventory</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                      placeholder="Search medicines..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Total Value</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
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
                          <span className={isLowStock ? 'text-red-600' : ''}>
                            {med.currentStock} {med.unit}
                          </span>
                        </TableCell>
                        <TableCell>KES {med.unitCost}</TableCell>
                        <TableCell>KES {(med.currentStock * med.unitCost).toLocaleString()}</TableCell>
                        <TableCell>
                          <span className={isExpiring ? 'text-red-600' : ''}>
                            {med.expiryDate || 'N/A'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {isLowStock ? (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                              Low Stock
                            </Badge>
                          ) : isExpiring ? (
                            <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                              Expiring Soon
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                              Available
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">View</Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Feeds Tab */}
        <TabsContent value="feeds" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Feed & Fodder Inventory</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                      placeholder="Search feeds..."
                      className="pl-9 w-64"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feed Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Total Value</TableHead>
                    <TableHead>Reorder Level</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedInventory.map((feed) => {
                    const isLowStock = feed.currentStock <= feed.reorderLevel;
                    
                    return (
                      <TableRow key={feed.id}>
                        <TableCell>{feed.feedType}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{feed.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className={isLowStock ? 'text-red-600' : ''}>
                            {feed.currentStock} {feed.unit}
                          </span>
                        </TableCell>
                        <TableCell>KES {feed.unitCost}</TableCell>
                        <TableCell>KES {(feed.currentStock * feed.unitCost).toLocaleString()}</TableCell>
                        <TableCell>{feed.reorderLevel} {feed.unit}</TableCell>
                        <TableCell>{feed.supplier || 'N/A'}</TableCell>
                        <TableCell>
                          {isLowStock ? (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                              Low Stock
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

        {/* Semen Tab */}
        <TabsContent value="semen" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {semenTanks.map((tank) => (
              <Card key={tank.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Tank {tank.tankNumber}</span>
                    <Badge variant="outline" className={
                      tank.status === 'Active' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-stone-100 text-stone-800 border-stone-200'
                    }>
                      {tank.status}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Location:</span>
                    <span>{tank.location} Farm</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Capacity:</span>
                    <span>{tank.capacity} straws</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Current:</span>
                    <span className="text-green-700">{tank.currentStraws} straws</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Utilization:</span>
                    <span>{((tank.currentStraws / tank.capacity) * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${(tank.currentStraws / tank.capacity) * 100}%` }}
                    />
                  </div>
                  <div className="text-xs text-stone-500 mt-2">
                    Next maintenance: {tank.nextMaintenanceDate}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Semen Straw Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bull Name</TableHead>
                    <TableHead>Breed</TableHead>
                    <TableHead>Registration #</TableHead>
                    <TableHead>Tank</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Cost/Straw</TableHead>
                    <TableHead>Total Value</TableHead>
                    <TableHead>Supplier</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {semenStraws.map((straw) => {
                    const tank = semenTanks.find(t => t.id === straw.tankId);
                    
                    return (
                      <TableRow key={straw.id}>
                        <TableCell>{straw.bullName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{straw.bullBreed}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-stone-600">{straw.registrationNumber}</TableCell>
                        <TableCell>{tank?.tankNumber || 'N/A'}</TableCell>
                        <TableCell>{straw.quantity} straws</TableCell>
                        <TableCell>KES {straw.costPerStraw}</TableCell>
                        <TableCell>KES {(straw.quantity * straw.costPerStraw).toLocaleString()}</TableCell>
                        <TableCell>{straw.supplier}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Supplies Tab */}
        <TabsContent value="supplies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Supplies Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Total Value</TableHead>
                    <TableHead>Reorder Level</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {supplyInventory.map((supply) => {
                    const isLowStock = supply.currentStock <= supply.reorderLevel;
                    
                    return (
                      <TableRow key={supply.id}>
                        <TableCell>{supply.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{supply.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className={isLowStock ? 'text-red-600' : ''}>
                            {supply.currentStock} {supply.unit}
                          </span>
                        </TableCell>
                        <TableCell>KES {supply.unitCost}</TableCell>
                        <TableCell>KES {(supply.currentStock * supply.unitCost).toLocaleString()}</TableCell>
                        <TableCell>{supply.reorderLevel} {supply.unit}</TableCell>
                        <TableCell>
                          {isLowStock ? (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                              Low Stock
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

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Inventory Transactions</CardTitle>
                <div className="flex gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="purchase">Purchase</SelectItem>
                      <SelectItem value="sale">Sale</SelectItem>
                      <SelectItem value="usage">Usage</SelectItem>
                      <SelectItem value="allocation">Allocation</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Recorded By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventoryTransactions.map((trans) => (
                    <TableRow key={trans.id}>
                      <TableCell>{trans.date}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getTransactionColor(trans.type)}>
                          {trans.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{trans.category}</TableCell>
                      <TableCell>{trans.itemName}</TableCell>
                      <TableCell>
                        <span className={trans.quantity > 0 ? 'text-green-600' : 'text-red-600'}>
                          {trans.quantity > 0 ? '+' : ''}{trans.quantity} {trans.unit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={trans.totalAmount > 0 ? 'text-green-600' : 'text-red-600'}>
                          KES {Math.abs(trans.totalAmount).toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell>{trans.program || '-'}</TableCell>
                      <TableCell className="text-sm text-stone-600">{trans.recordedBy}</TableCell>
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
