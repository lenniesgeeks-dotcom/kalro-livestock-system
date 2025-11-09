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
  Wheat, 
  Plus, 
  ClipboardList,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Package,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Shield
} from 'lucide-react';
import { 
  feedInventory,
  feedRequisitions,
  feedAllocations,
  feedRecords,
  inventoryTransactions,
  type Program,
  type FeedRequisition,
  type FeedAllocation
} from '../lib/data';
import DockableForm from './DockableForm';

export default function FeedingNutrition() {
  const [activeTab, setActiveTab] = useState('requisitions');
  const [selectedProgram, setSelectedProgram] = useState<Program>('NSS');

  // Calculate metrics
  const pendingRequisitions = feedRequisitions.filter(r => r.status === 'Pending');
  const approvedRequisitions = feedRequisitions.filter(r => r.status === 'Approved');
  const rejectedRequisitions = feedRequisitions.filter(r => r.status === 'Rejected');

  // Program allocations
  const programAllocations = feedAllocations.filter(a => a.program === selectedProgram);
  const totalAllocated = programAllocations.reduce((sum, a) => sum + a.cost, 0);

  // Recent consumption
  const recentConsumption = feedRecords.slice(0, 10);

  // Feed purchases and sales from inventory transactions
  const feedTransactions = inventoryTransactions.filter(t => t.category === 'Feed');
  const feedPurchases = feedTransactions.filter(t => t.type === 'Purchase');
  const feedSales = feedTransactions.filter(t => t.type === 'Sale');

  // Low stock feeds
  const lowStockFeeds = feedInventory.filter(f => f.currentStock <= f.reorderLevel);

  const getStatusColor = (status: FeedRequisition['status']) => {
    const colors = {
      'Pending': 'bg-amber-100 text-amber-800 border-amber-200',
      'Approved': 'bg-green-100 text-green-800 border-green-200',
      'Partially Approved': 'bg-blue-100 text-blue-800 border-blue-200',
      'Rejected': 'bg-red-100 text-red-800 border-red-200',
      'Fulfilled': 'bg-stone-100 text-stone-800 border-stone-200',
    };
    return colors[status];
  };

  const getStatusIcon = (status: FeedRequisition['status']) => {
    switch(status) {
      case 'Pending': return <Clock className="h-4 w-4" />;
      case 'Approved': case 'Partially Approved': return <CheckCircle className="h-4 w-4" />;
      case 'Rejected': return <XCircle className="h-4 w-4" />;
      case 'Fulfilled': return <Package className="h-4 w-4" />;
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Feeding & Nutrition</h1>
          <p className="text-stone-600">Manage feed requisitions, allocations, and consumption tracking</p>
        </div>
        <div className="flex gap-2">
          <DockableForm
            trigger={
              <Button variant="outline">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Buy/Sell Feed
              </Button>
            }
            title="Buy or Sell Feed"
            description="Record feed purchases or sales. Financial records will be updated automatically."
            defaultWidth={700}
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button className="bg-green-700 hover:bg-green-800">Save Transaction</Button>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="transaction-type">Transaction Type</Label>
                <Select>
                  <SelectTrigger id="transaction-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="purchase">Purchase (Buy)</SelectItem>
                    <SelectItem value="sale">Sale (Sell)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feed-type">
                  Feed Type
                  <span className="text-xs text-stone-500 ml-2">(Current stock shown)</span>
                </Label>
                <Select>
                  <SelectTrigger id="feed-type">
                    <SelectValue placeholder="Select feed" />
                  </SelectTrigger>
                  <SelectContent>
                    {feedInventory.map((feed) => {
                      const isLowStock = feed.currentStock <= feed.reorderLevel;
                      
                      return (
                        <SelectItem key={feed.id} value={feed.id}>
                          <div className="flex items-center justify-between w-full gap-4">
                            <span>{feed.feedType} - {feed.category}</span>
                            <span className={`text-xs ${isLowStock ? 'text-amber-600' : 'text-green-600'}`}>
                              Stock: {feed.currentStock} {feed.unit}
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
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
                  <Label htmlFor="total-amount">Total Amount (KES)</Label>
                  <Input id="total-amount" type="number" placeholder="0.00" readOnly />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier-buyer">Supplier/Buyer Name</Label>
                <Input id="supplier-buyer" placeholder="Enter name" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="trans-date">Transaction Date</Label>
                <Input id="trans-date" type="date" defaultValue="2024-11-08" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Additional transaction details..." />
              </div>

              <Alert className="border-blue-200 bg-blue-50">
                <DollarSign className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  This transaction will automatically update both the feed inventory and financial records.
                </AlertDescription>
              </Alert>
            </div>
          </DockableForm>

          <DockableForm
            trigger={
              <Button className="bg-green-700 hover:bg-green-800">
                <Plus className="h-4 w-4 mr-2" />
                New Requisition
              </Button>
            }
            title="Feed Requisition Application"
            description="Submit a feed requisition for your program. Feed officer will review and approve."
            defaultWidth={800}
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button className="bg-green-700 hover:bg-green-800">Submit Requisition</Button>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="req-program">Program</Label>
                  <Select>
                    <SelectTrigger id="req-program">
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NSS">NSS</SelectItem>
                      <SelectItem value="DCRS">DCRS</SelectItem>
                      <SelectItem value="SRRP">SRRP</SelectItem>
                      <SelectItem value="SHEEP">SHEEP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="req-date">Request Date</Label>
                  <Input id="req-date" type="date" defaultValue="2024-11-08" />
                </div>
              </div>

              <div className="space-y-3">
                <Label>
                  Requisition Items
                  <span className="text-xs text-stone-500 ml-2">(Available stock shown)</span>
                </Label>
                <div className="border rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-4">
                      <Label htmlFor="item-feed" className="text-xs">Feed Type</Label>
                      <Select>
                        <SelectTrigger id="item-feed">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {feedInventory.map((feed) => {
                            const isLowStock = feed.currentStock <= feed.reorderLevel;
                            const stockPercent = (feed.currentStock / feed.reorderLevel) * 100;
                            
                            return (
                              <SelectItem key={feed.id} value={feed.id}>
                                <div className="flex items-center justify-between w-full gap-3">
                                  <span>{feed.feedType}</span>
                                  <div className="flex items-center gap-2">
                                    {isLowStock ? (
                                      <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
                                        Low: {feed.currentStock} {feed.unit}
                                      </Badge>
                                    ) : (
                                      <span className="text-xs text-green-600">
                                        ✓ {feed.currentStock} {feed.unit}
                                      </span>
                                    )}
                                    <span className="text-xs text-stone-500">
                                      @ KES {feed.unitCost}
                                    </span>
                                  </div>
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="item-qty" className="text-xs">Quantity</Label>
                      <Input id="item-qty" type="number" placeholder="0" />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="item-unit" className="text-xs">Unit</Label>
                      <Input id="item-unit" value="kg" readOnly />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="item-cost" className="text-xs">Unit Cost</Label>
                      <Input id="item-cost" type="number" placeholder="0" readOnly />
                    </div>
                    <div className="col-span-2 flex items-end">
                      <Button variant="outline" size="sm" className="w-full">
                        Add
                      </Button>
                    </div>
                  </div>
                  
                  <Alert className="border-blue-200 bg-blue-50">
                    <Package className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800 text-sm">
                      Current inventory levels are shown. Requisitions exceeding available stock will require approval from Feed Officer.
                    </AlertDescription>
                  </Alert>
                </div>

                <div className="bg-stone-50 rounded-lg p-4">
                  <div className="text-sm text-stone-600 mb-2">Items Added:</div>
                  <div className="text-xs text-stone-500">No items added yet</div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="req-purpose">Purpose/Justification</Label>
                <Textarea 
                  id="req-purpose" 
                  placeholder="Explain the purpose and justification for this requisition..." 
                  rows={3}
                />
              </div>

              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-200">
                <span className="text-sm text-stone-700">Total Requisition Amount:</span>
                <span className="text-green-700">KES 0.00</span>
              </div>
            </div>
          </DockableForm>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending Requisitions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-amber-600 mb-1">{pendingRequisitions.length}</div>
            <p className="text-sm text-stone-500">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Approved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-green-600 mb-1">{approvedRequisitions.length}</div>
            <p className="text-sm text-stone-500">Ready for allocation</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Feed Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600 mb-1">{feedInventory.length}</div>
            <p className="text-sm text-stone-500">
              {lowStockFeeds.length} low stock
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-stone-600 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Feed Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-purple-600 mb-1">
              {(feedInventory.reduce((sum, f) => sum + (f.currentStock * f.unitCost), 0) / 1000).toFixed(0)}K
            </div>
            <p className="text-sm text-stone-500">KES</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(pendingRequisitions.length > 0 || lowStockFeeds.length > 0) && (
        <div className="space-y-3 mb-6">
          {pendingRequisitions.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <Clock className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>{pendingRequisitions.length}</strong> feed requisitions pending approval. Review and process them.
              </AlertDescription>
            </Alert>
          )}
          {lowStockFeeds.length > 0 && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>{lowStockFeeds.length}</strong> feed types are low in stock. Consider purchasing or reallocating.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:inline-grid">
          <TabsTrigger value="requisitions" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Requisitions
          </TabsTrigger>
          <TabsTrigger value="allocations" className="gap-2">
            <Package className="h-4 w-4" />
            Allocations
          </TabsTrigger>
          <TabsTrigger value="consumption" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Consumption
          </TabsTrigger>
          <TabsTrigger value="inventory" className="gap-2">
            <Wheat className="h-4 w-4" />
            Feed Stock
          </TabsTrigger>
          <TabsTrigger value="transactions" className="gap-2">
            <DollarSign className="h-4 w-4" />
            Buy/Sell
          </TabsTrigger>
          <TabsTrigger value="programs" className="gap-2">
            <FileText className="h-4 w-4" />
            By Program
          </TabsTrigger>
        </TabsList>

        {/* Requisitions Tab */}
        <TabsContent value="requisitions" className="space-y-6">
          {pendingRequisitions.length > 0 && (
            <Alert className="border-green-200 bg-green-50">
              <Shield className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <div className="flex items-center justify-between">
                  <div>
                    <strong>Feed Officer Authorization Required</strong>
                    <p className="text-sm mt-1">
                      {pendingRequisitions.length} requisition(s) awaiting your review and approval.
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                    Authorized Role
                  </Badge>
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Feed Requisitions</CardTitle>
                <div className="text-sm text-stone-600">
                  <Badge variant="outline" className="mr-2">
                    Pending: {pendingRequisitions.length}
                  </Badge>
                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                    Approved: {approvedRequisitions.length}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total Cost</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedRequisitions.map((req) => {
                    const totalCost = req.items.reduce((sum, item) => sum + item.totalCost, 0);

                    return (
                      <TableRow key={req.id}>
                        <TableCell className="text-sm text-stone-600">{req.id}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{req.program}</Badge>
                        </TableCell>
                        <TableCell>{req.requestedBy}</TableCell>
                        <TableCell>{req.requestDate}</TableCell>
                        <TableCell>{req.items.length} items</TableCell>
                        <TableCell>KES {totalCost.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(req.status)}>
                            <span className="flex items-center gap-1">
                              {getStatusIcon(req.status)}
                              {req.status}
                            </span>
                          </Badge>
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

          {/* Requisition Details Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {feedRequisitions.slice(0, 2).map((req) => (
              <Card key={req.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Requisition {req.id}</CardTitle>
                    <Badge variant="outline" className={getStatusColor(req.status)}>
                      {req.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-stone-600">Program:</span>
                      <div>{req.program}</div>
                    </div>
                    <div>
                      <span className="text-stone-600">Requested By:</span>
                      <div>{req.requestedBy}</div>
                    </div>
                    <div>
                      <span className="text-stone-600">Request Date:</span>
                      <div>{req.requestDate}</div>
                    </div>
                    {req.reviewedBy && (
                      <div>
                        <span className="text-stone-600">Reviewed By:</span>
                        <div>{req.reviewedBy}</div>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-sm text-stone-600 mb-2">
                      Items Requested:
                      <span className="text-xs ml-2 text-blue-600">(Stock availability shown)</span>
                    </div>
                    <div className="space-y-2">
                      {req.items.map((item, idx) => {
                        const feedStock = feedInventory.find(f => f.feedType === item.feedType);
                        const hasEnoughStock = feedStock && feedStock.currentStock >= item.requestedQuantity;
                        
                        return (
                          <div key={idx} className="p-3 bg-stone-50 rounded border border-stone-200">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <div className="font-medium">{item.feedType}</div>
                                <div className="text-xs text-stone-500 mt-1">
                                  Requested: {item.requestedQuantity} {item.unit}
                                  {item.approvedQuantity !== undefined && item.approvedQuantity !== item.requestedQuantity && (
                                    <span className="text-amber-600 ml-2">
                                      (Approved: {item.approvedQuantity})
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm">KES {item.totalCost.toLocaleString()}</div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs pt-2 border-t border-stone-300">
                              <div className="flex items-center gap-2">
                                <Package className="h-3 w-3 text-stone-500" />
                                <span className="text-stone-600">Available in stock:</span>
                                {feedStock ? (
                                  <span className={hasEnoughStock ? 'text-green-600' : 'text-red-600'}>
                                    {feedStock.currentStock} {feedStock.unit}
                                    {hasEnoughStock ? ' ✓' : ' (Insufficient)'}
                                  </span>
                                ) : (
                                  <span className="text-red-600">Not found</span>
                                )}
                              </div>
                              {!hasEnoughStock && feedStock && (
                                <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                                  Shortfall: {item.requestedQuantity - feedStock.currentStock} {item.unit}
                                </Badge>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {req.notes && (
                    <div>
                      <div className="text-sm text-stone-600 mb-1">Notes:</div>
                      <div className="text-sm bg-stone-50 p-2 rounded">{req.notes}</div>
                    </div>
                  )}

                  {req.reviewNotes && (
                    <div>
                      <div className="text-sm text-stone-600 mb-1">Review Notes:</div>
                      <div className="text-sm bg-blue-50 p-2 rounded border border-blue-200">{req.reviewNotes}</div>
                    </div>
                  )}

                  {req.status === 'Pending' && (
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="bg-green-700 hover:bg-green-800">
                        Approve
                      </Button>
                      <Button size="sm" variant="outline">
                        Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Allocations Tab */}
        <TabsContent value="allocations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feed Allocations</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Feed Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Requisition</TableHead>
                    <TableHead>Allocated By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedAllocations.map((alloc) => (
                    <TableRow key={alloc.id}>
                      <TableCell>{alloc.allocationDate}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{alloc.program}</Badge>
                      </TableCell>
                      <TableCell>{alloc.feedType}</TableCell>
                      <TableCell>
                        {alloc.quantity} {alloc.unit}
                      </TableCell>
                      <TableCell>KES {alloc.cost.toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-stone-600">{alloc.requisitionId}</TableCell>
                      <TableCell className="text-sm text-stone-600">{alloc.allocatedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Consumption Tab */}
        <TabsContent value="consumption" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feed Consumption Records</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Animal/Group</TableHead>
                    <TableHead>Feed Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Recorded By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentConsumption.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>{record.date}</TableCell>
                      <TableCell>
                        {record.groupName || record.animalId}
                      </TableCell>
                      <TableCell>{record.feedType}</TableCell>
                      <TableCell>
                        {record.quantity} {record.unit}
                      </TableCell>
                      <TableCell className="text-sm text-stone-600">{record.recordedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Consumption by Feed Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {feedRecords
                    .reduce((acc: any[], curr) => {
                      const existing = acc.find(item => item.feedType === curr.feedType);
                      if (existing) {
                        existing.totalQuantity += curr.quantity;
                      } else {
                        acc.push({
                          feedType: curr.feedType,
                          unit: curr.unit,
                          totalQuantity: curr.quantity,
                        });
                      }
                      return acc;
                    }, [])
                    .sort((a, b) => b.totalQuantity - a.totalQuantity)
                    .map((item, index) => (
                      <div key={item.feedType} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-green-100 text-green-700 rounded-full">
                            {index + 1}
                          </div>
                          <div>
                            <div className="text-sm">{item.feedType}</div>
                            <div className="text-xs text-stone-500">
                              Total consumed
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-green-700">
                          {item.totalQuantity} {item.unit}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Consumption Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <span className="text-stone-600">Total Records</span>
                  <span className="text-green-700">{feedRecords.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <span className="text-stone-600">Animal Groups</span>
                  <span className="text-green-700">
                    {new Set(feedRecords.map(r => r.groupName).filter(Boolean)).size}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                  <span className="text-stone-600">Feed Types Used</span>
                  <span className="text-green-700">
                    {new Set(feedRecords.map(r => r.feedType)).size}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Feed Inventory Tab */}
        <TabsContent value="inventory" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feed & Fodder Inventory</CardTitle>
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
                        <TableCell>
                          {isLowStock ? (
                            <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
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

        {/* Buy/Sell Transactions Tab */}
        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feed Purchases & Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Feed Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Recorded By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedTransactions.map((trans) => {
                    const isPurchase = trans.type === 'Purchase';

                    return (
                      <TableRow key={trans.id}>
                        <TableCell>{trans.date}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={isPurchase 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : 'bg-blue-100 text-blue-800 border-blue-200'
                            }
                          >
                            {trans.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{trans.itemName}</TableCell>
                        <TableCell>
                          <span className={isPurchase ? 'text-green-600' : 'text-blue-600'}>
                            {isPurchase ? '+' : ''}{trans.quantity} {trans.unit}
                          </span>
                        </TableCell>
                        <TableCell>KES {trans.unitCost}</TableCell>
                        <TableCell>
                          <span className={isPurchase ? 'text-red-600' : 'text-green-600'}>
                            {isPurchase ? '-' : '+'}KES {Math.abs(trans.totalAmount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-stone-600">{trans.recordedBy}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Total Purchases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-green-700 mb-2">
                  KES {Math.abs(feedPurchases.reduce((sum, p) => sum + p.totalAmount, 0)).toLocaleString()}
                </div>
                <p className="text-sm text-stone-500">{feedPurchases.length} transactions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-blue-600 mb-2">
                  KES {Math.abs(feedSales.reduce((sum, s) => sum + s.totalAmount, 0)).toLocaleString()}
                </div>
                <p className="text-sm text-stone-500">{feedSales.length} transactions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Net Feed Cost</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-purple-600 mb-2">
                  KES {(
                    Math.abs(feedPurchases.reduce((sum, p) => sum + p.totalAmount, 0)) -
                    Math.abs(feedSales.reduce((sum, s) => sum + s.totalAmount, 0))
                  ).toLocaleString()}
                </div>
                <p className="text-sm text-stone-500">Purchases - Sales</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* By Program Tab */}
        <TabsContent value="programs" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Program Feed Management</CardTitle>
                <Select value={selectedProgram} onValueChange={(val) => setSelectedProgram(val as Program)}>
                  <SelectTrigger className="w-40">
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
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-stone-600">Total Allocated</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl text-green-700">
                      KES {totalAllocated.toLocaleString()}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-stone-600">Allocations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl text-blue-600">
                      {programAllocations.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-stone-600">Requisitions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl text-purple-600">
                      {feedRequisitions.filter(r => r.program === selectedProgram).length}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <h3 className="text-stone-700 mb-3">Program Allocations</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Feed Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Allocated By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {programAllocations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-stone-500">
                          No allocations for this program yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      programAllocations.map((alloc) => (
                        <TableRow key={alloc.id}>
                          <TableCell>{alloc.allocationDate}</TableCell>
                          <TableCell>{alloc.feedType}</TableCell>
                          <TableCell>
                            {alloc.quantity} {alloc.unit}
                          </TableCell>
                          <TableCell>KES {alloc.cost.toLocaleString()}</TableCell>
                          <TableCell className="text-sm text-stone-600">{alloc.allocatedBy}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
