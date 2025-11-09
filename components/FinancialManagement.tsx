import { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  Receipt,
  CreditCard,
  FileText,
  Plus,
  Download,
  Filter,
  Search,
  Calendar
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import DockableForm from './DockableForm';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';

export default function FinancialManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');

  // Mock financial data
  const financialSummary = {
    totalRevenue: 4850000,
    totalExpenses: 3420000,
    netIncome: 1430000,
    pendingTransactions: 12,
  };

  const transactions = [
    {
      id: 'TXN-2024-001',
      date: '2024-01-15',
      type: 'Income',
      category: 'Livestock Sales',
      description: 'Sale of 5 dairy cows - NSS Program',
      amount: 750000,
      linkedTo: 'Sale Record #SR-2024-015',
      status: 'Completed',
      farm: 'Main Farm',
    },
    {
      id: 'TXN-2024-002',
      date: '2024-01-16',
      type: 'Expense',
      category: 'Feed Purchase',
      description: 'Maize silage - 500 kg',
      amount: -45000,
      linkedTo: 'Inventory #INV-2024-032',
      status: 'Completed',
      farm: 'Top Farm',
    },
    {
      id: 'TXN-2024-003',
      date: '2024-01-18',
      type: 'Income',
      category: 'Milk Sales',
      description: 'Monthly milk sales - January',
      amount: 320000,
      linkedTo: 'Milk Production Report',
      status: 'Completed',
      farm: 'Main Farm',
    },
    {
      id: 'TXN-2024-004',
      date: '2024-01-20',
      type: 'Expense',
      category: 'Veterinary Services',
      description: 'Vaccination program - DCRS',
      amount: -85000,
      linkedTo: 'Health Record #HR-2024-089',
      status: 'Pending',
      farm: 'Lower Farm',
    },
    {
      id: 'TXN-2024-005',
      date: '2024-01-22',
      type: 'Expense',
      category: 'Equipment',
      description: 'Milking machine maintenance',
      amount: -120000,
      linkedTo: 'Inventory #INV-2024-045',
      status: 'Completed',
      farm: 'Main Farm',
    },
  ];

  const budgetItems = [
    {
      category: 'Feed & Nutrition',
      allocated: 1200000,
      spent: 850000,
      remaining: 350000,
      percentage: 71,
    },
    {
      category: 'Veterinary Services',
      allocated: 800000,
      spent: 620000,
      remaining: 180000,
      percentage: 78,
    },
    {
      category: 'Equipment & Maintenance',
      allocated: 600000,
      spent: 480000,
      remaining: 120000,
      percentage: 80,
    },
    {
      category: 'Labor & Wages',
      allocated: 1500000,
      spent: 1200000,
      remaining: 300000,
      percentage: 80,
    },
    {
      category: 'Utilities',
      allocated: 400000,
      spent: 270000,
      remaining: 130000,
      percentage: 68,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-stone-900 mb-2">Financial Management</h1>
          <p className="text-stone-500">
            Track income, expenses, budgets, and financial performance across all farms
          </p>
        </div>
        <div className="flex gap-2">
          <DockableForm
            trigger={
              <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Transaction
              </Button>
            }
            title="Add Financial Transaction"
            description="Record a new income or expense transaction"
            footer={
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                  Save Transaction
                </Button>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="txnType">Transaction Type</Label>
                  <Select>
                    <SelectTrigger id="txnType">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="txnDate">Transaction Date</Label>
                  <Input id="txnDate" type="date" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="livestock-sales">Livestock Sales</SelectItem>
                    <SelectItem value="milk-sales">Milk Sales</SelectItem>
                    <SelectItem value="feed">Feed Purchase</SelectItem>
                    <SelectItem value="vet">Veterinary Services</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="labor">Labor & Wages</SelectItem>
                    <SelectItem value="utilities">Utilities</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (KES)</Label>
                <Input id="amount" type="number" placeholder="0.00" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="farm">Farm Location</Label>
                <Select>
                  <SelectTrigger id="farm">
                    <SelectValue placeholder="Select farm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Main">Main Farm</SelectItem>
                    <SelectItem value="Top">Top Farm</SelectItem>
                    <SelectItem value="Lower">Lower Farm</SelectItem>
                    <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedRecord">Linked to (Optional)</Label>
                <Input id="linkedRecord" placeholder="e.g., Sale Record #SR-2024-015" />
                <p className="text-xs text-stone-500">Link to inventory, sales, or other records</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Transaction details" rows={3} />
              </div>
            </div>
          </DockableForm>
          
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Total Revenue
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900 mb-1">
              KES {financialSummary.totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-green-600">+12.5% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Total Expenses
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900 mb-1">
              KES {financialSummary.totalExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-red-600">+8.3% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Net Income
              <Wallet className="h-4 w-4 text-blue-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900 mb-1">
              KES {financialSummary.netIncome.toLocaleString()}
            </div>
            <p className="text-xs text-blue-600">+15.2% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Pending Transactions
              <Receipt className="h-4 w-4 text-orange-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900 mb-1">
              {financialSummary.pendingTransactions}
            </div>
            <p className="text-xs text-stone-500">Require approval</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="budget">Budget Management</TabsTrigger>
          <TabsTrigger value="reports">Financial Reports</TabsTrigger>
        </TabsList>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Transaction History</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                      placeholder="Search transactions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                    />
                  </div>
                  <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="quarter">This Quarter</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount (KES)</TableHead>
                    <TableHead>Linked To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">{transaction.id}</TableCell>
                      <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={transaction.type === 'Income' ? 'default' : 'secondary'}>
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{transaction.category}</TableCell>
                      <TableCell className="max-w-xs truncate">{transaction.description}</TableCell>
                      <TableCell className={transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                        {transaction.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm text-stone-500">{transaction.linkedTo}</TableCell>
                      <TableCell>
                        <Badge variant={transaction.status === 'Completed' ? 'default' : 'outline'}>
                          {transaction.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Budget Management Tab */}
        <TabsContent value="budget" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Budget Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {budgetItems.map((item) => (
                  <div key={item.category}>
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <p className="font-medium text-stone-900">{item.category}</p>
                        <p className="text-sm text-stone-500">
                          Spent: KES {item.spent.toLocaleString()} of {item.allocated.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-stone-900">
                          KES {item.remaining.toLocaleString()}
                        </p>
                        <p className="text-sm text-stone-500">Remaining</p>
                      </div>
                    </div>
                    <div className="w-full bg-stone-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: item.percentage > 90 ? '#dc2626' : item.percentage > 75 ? '#f59e0b' : '#00a652'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-600" />
                  Income Statement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-stone-600 mb-4">
                  Comprehensive revenue and expense report for selected period
                </p>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-green-600" />
                  Cash Flow Statement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-stone-600 mb-4">
                  Track cash inflows and outflows across all operations
                </p>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  Balance Sheet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-stone-600 mb-4">
                  Assets, liabilities, and equity overview
                </p>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Budget vs Actual
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-stone-600 mb-4">
                  Compare budgeted amounts with actual spending
                </p>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
