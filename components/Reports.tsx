import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Checkbox } from './ui/checkbox';
import { 
  FileText, 
  Download, 
  Calendar,
  Filter,
  BarChart3,
  FileSpreadsheet,
  Clock,
  Plus
} from 'lucide-react';
import DockableForm from './DockableForm';

interface SavedReport {
  id: string;
  name: string;
  type: string;
  lastRun: string;
  frequency: string;
}

const savedReports: SavedReport[] = [
  {
    id: '1',
    name: 'Monthly Milk Production Summary',
    type: 'Milk Production',
    lastRun: '2024-10-28',
    frequency: 'Monthly'
  },
  {
    id: '2',
    name: 'Breeding Performance Report',
    type: 'Breeding',
    lastRun: '2024-10-25',
    frequency: 'Weekly'
  },
  {
    id: '3',
    name: 'Health Incidents by Farm',
    type: 'Health',
    lastRun: '2024-10-27',
    frequency: 'Weekly'
  }
];

export default function Reports() {
  const [reportType, setReportType] = useState('');
  const [dateRange, setDateRange] = useState('');

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Reports & Analytics</h1>
          <p className="text-stone-600">Generate custom reports based on your data</p>
        </div>
        <DockableForm
          trigger={
            <Button style={{ backgroundColor: '#00a652' }} className="hover:opacity-90">
              <Plus className="h-4 w-4 mr-2" />
              Create Custom Report
            </Button>
          }
          title="Create Custom Report"
          description="Build a custom report with your selected criteria"
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline">Cancel</Button>
              <Button style={{ backgroundColor: '#00a652' }} className="hover:opacity-90">
                <Download className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          }
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Report Name</Label>
              <Input placeholder="e.g., Monthly Health Summary" />
            </div>

            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="animals">Animal Inventory</SelectItem>
                  <SelectItem value="breeding">Breeding Performance</SelectItem>
                  <SelectItem value="milk">Milk Production</SelectItem>
                  <SelectItem value="health">Health Records</SelectItem>
                  <SelectItem value="feeding">Feeding & Nutrition</SelectItem>
                  <SelectItem value="movements">Animal Movements</SelectItem>
                  <SelectItem value="inventory">Inventory Status</SelectItem>
                  <SelectItem value="financial">Financial Summary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Date Range Preset</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Or select a preset" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="yesterday">Yesterday</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                  <SelectItem value="quarter">Last Quarter</SelectItem>
                  <SelectItem value="year">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Filter by Farm</Label>
              <div className="space-y-2 border rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="main" />
                  <label htmlFor="main" className="text-sm cursor-pointer">Main Farm</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="top" />
                  <label htmlFor="top" className="text-sm cursor-pointer">Top Farm</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="lower" />
                  <label htmlFor="lower" className="text-sm cursor-pointer">Lower Farm</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="olmagogo" />
                  <label htmlFor="olmagogo" className="text-sm cursor-pointer">Ol Magogo Farm</label>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Filter by Species</Label>
              <div className="space-y-2 border rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="cattle" defaultChecked />
                  <label htmlFor="cattle" className="text-sm cursor-pointer">Cattle</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="goat" />
                  <label htmlFor="goat" className="text-sm cursor-pointer">Goat</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="sheep" />
                  <label htmlFor="sheep" className="text-sm cursor-pointer">Sheep</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="poultry" />
                  <label htmlFor="poultry" className="text-sm cursor-pointer">Poultry</label>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Filter by Program</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="All programs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Programs</SelectItem>
                  <SelectItem value="nss">NSS</SelectItem>
                  <SelectItem value="dcrs">DCRS</SelectItem>
                  <SelectItem value="srrp">SRRP</SelectItem>
                  <SelectItem value="sheep">Sheep Section</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Export Format</Label>
              <Select defaultValue="pdf">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Document</SelectItem>
                  <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                  <SelectItem value="csv">CSV File</SelectItem>
                  <SelectItem value="json">JSON Data</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="schedule" />
              <label htmlFor="schedule" className="text-sm cursor-pointer">
                Schedule this report to run automatically
              </label>
            </div>
          </div>
        </DockableForm>
      </div>

      <Tabs defaultValue="saved" className="space-y-6">
        <TabsList>
          <TabsTrigger value="saved">Saved Reports</TabsTrigger>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="saved" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedReports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <FileText className="h-8 w-8 text-stone-400" />
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardTitle className="text-base mt-2">{report.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-stone-600">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      <span>{report.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>Last run: {report.lastRun}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{report.frequency}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      View
                    </Button>
                    <Button size="sm" className="flex-1" style={{ backgroundColor: '#00a652' }}>
                      Run
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="border-dashed border-2 hover:border-stone-400 transition-colors cursor-pointer">
              <CardContent className="flex flex-col items-center justify-center h-48">
                <FileSpreadsheet className="h-12 w-12 text-stone-400 mb-3" />
                <h3 className="font-medium mb-1">Animal Inventory Report</h3>
                <p className="text-sm text-stone-500 text-center">Complete livestock inventory by farm and species</p>
              </CardContent>
            </Card>

            <Card className="border-dashed border-2 hover:border-stone-400 transition-colors cursor-pointer">
              <CardContent className="flex flex-col items-center justify-center h-48">
                <FileSpreadsheet className="h-12 w-12 text-stone-400 mb-3" />
                <h3 className="font-medium mb-1">Production Summary</h3>
                <p className="text-sm text-stone-500 text-center">Milk production and breeding performance</p>
              </CardContent>
            </Card>

            <Card className="border-dashed border-2 hover:border-stone-400 transition-colors cursor-pointer">
              <CardContent className="flex flex-col items-center justify-center h-48">
                <FileSpreadsheet className="h-12 w-12 text-stone-400 mb-3" />
                <h3 className="font-medium mb-1">Health & Welfare</h3>
                <p className="text-sm text-stone-500 text-center">Health incidents and treatments summary</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-4">
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-48 text-stone-400">
              <Calendar className="h-12 w-12 mb-3 opacity-50" />
              <p>No scheduled reports</p>
              <p className="text-sm mt-1">Create a custom report and enable scheduling</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
