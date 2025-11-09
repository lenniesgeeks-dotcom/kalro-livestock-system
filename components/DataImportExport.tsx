import { useState } from 'react';
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Info,
  File,
  ArrowRight,
  FileText,
  Database
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { toast } from 'sonner';

export default function DataImportExport() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const templates = [
    {
      name: 'Animal Registry Template',
      description: 'Import multiple animals with basic information, family records, and farm assignments',
      filename: 'KALRO_Animal_Registry_Template.xlsx',
      fields: ['Animal Name', 'Tag ID', 'Sex', 'Birth Date', 'Breed', 'Dam ID', 'Sire ID', 'Farm', 'Program'],
      icon: FileSpreadsheet,
    },
    {
      name: 'Breeding Records Template',
      description: 'Bulk import breeding events, AI records, and pregnancy confirmations',
      filename: 'KALRO_Breeding_Records_Template.xlsx',
      fields: ['Animal ID', 'Breeding Date', 'Method', 'Bull/Sire ID', 'Expected Calving', 'Pregnancy Status'],
      icon: FileSpreadsheet,
    },
    {
      name: 'Health Records Template',
      description: 'Import vaccination records, treatments, and health observations',
      filename: 'KALRO_Health_Records_Template.xlsx',
      fields: ['Animal ID', 'Date', 'Type', 'Disease/Condition', 'Treatment', 'Veterinarian', 'Next Visit'],
      icon: FileSpreadsheet,
    },
    {
      name: 'Milk Production Template',
      description: 'Bulk upload daily milk production records across multiple animals',
      filename: 'KALRO_Milk_Production_Template.xlsx',
      fields: ['Animal ID', 'Date', 'Morning (Liters)', 'Evening (Liters)', 'Quality Grade', 'Notes'],
      icon: FileSpreadsheet,
    },
    {
      name: 'Weights & Growth Template',
      description: 'Import weight records and growth measurements for animals',
      filename: 'KALRO_Weights_Growth_Template.xlsx',
      fields: ['Animal ID', 'Date', 'Weight (kg)', 'Body Condition Score', 'Heart Girth (cm)', 'Height (cm)', 'Measured By'],
      icon: FileSpreadsheet,
    },
    {
      name: 'Feed Inventory Template',
      description: 'Import feed stock records, purchases, and distribution data',
      filename: 'KALRO_Feed_Inventory_Template.xlsx',
      fields: ['Item Name', 'Category', 'Quantity', 'Unit', 'Cost', 'Supplier', 'Purchase Date', 'Expiry Date'],
      icon: FileSpreadsheet,
    },
    {
      name: 'Financial Transactions Template',
      description: 'Bulk import income and expense transactions',
      filename: 'KALRO_Financial_Transactions_Template.xlsx',
      fields: ['Date', 'Type', 'Category', 'Amount', 'Description', 'Farm', 'Linked Record', 'Status'],
      icon: FileSpreadsheet,
    },
  ];

  const handleDownloadTemplate = (template: typeof templates[0]) => {
    toast.success(`Downloading ${template.name}`, {
      description: 'Template file will be saved to your downloads folder'
    });
    // In a real implementation, this would trigger an actual file download
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);
            toast.success('Import Completed', {
              description: `Successfully imported data from ${file.name}`
            });
            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }
  };

  const exportOptions = [
    {
      title: 'Animal Registry Data',
      description: 'Export all animal records with complete details',
      format: 'Excel (.xlsx)',
      icon: FileSpreadsheet,
    },
    {
      title: 'Health & Treatment Records',
      description: 'Export veterinary records and treatment history',
      format: 'Excel (.xlsx)',
      icon: FileSpreadsheet,
    },
    {
      title: 'Production Reports',
      description: 'Export milk production data and analytics',
      format: 'Excel (.xlsx) / PDF',
      icon: FileSpreadsheet,
    },
    {
      title: 'Weights & Growth Data',
      description: 'Export weight records, growth measurements, and tracking data',
      format: 'Excel (.xlsx)',
      icon: FileSpreadsheet,
    },
    {
      title: 'Financial Data',
      description: 'Export transactions, budgets, and financial reports',
      format: 'Excel (.xlsx) / PDF',
      icon: FileSpreadsheet,
    },
    {
      title: 'Complete System Backup',
      description: 'Export all system data for backup purposes',
      format: 'ZIP Archive',
      icon: File,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-stone-900 mb-2">Data Import & Export</h1>
        <p className="text-stone-500">
          Import data in bulk using templates or export system data for reporting and backup
        </p>
      </div>

      {/* Important Notice */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Important Information</AlertTitle>
        <AlertDescription>
          Always download and use the latest templates to ensure compatibility. Imported data will be validated before being added to the system.
          Make sure your data follows the template format exactly to avoid import errors.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="import" className="space-y-4">
        <TabsList>
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="instructions">Import Instructions</TabsTrigger>
        </TabsList>

        {/* Import Tab */}
        <TabsContent value="import" className="space-y-6">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-green-600" />
                Upload Data File
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-stone-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors">
                <Upload className="h-12 w-12 mx-auto text-stone-400 mb-4" />
                <h3 className="text-stone-900 mb-2">Upload your completed template</h3>
                <p className="text-sm text-stone-600 mb-4">
                  Drag and drop your file here, or click to browse
                </p>
                <input
                  type="file"
                  id="fileUpload"
                  className="hidden"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileUpload}
                />
                <label htmlFor="fileUpload">
                  <Button 
                    className="text-white hover:opacity-90"
                    style={{ backgroundColor: '#00a652' }}
                    asChild
                  >
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </span>
                  </Button>
                </label>
                <p className="text-xs text-stone-500 mt-3">
                  Supported formats: Excel (.xlsx, .xls), CSV
                </p>
              </div>

              {isUploading && (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Uploading and validating data...</span>
                    <span className="text-stone-900">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Full System Backup Import */}
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-amber-600" />
                Restore from Full Backup
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className="bg-amber-100 border-amber-300 mb-4">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <AlertTitle className="text-amber-900">Warning: System Restore</AlertTitle>
                <AlertDescription className="text-amber-800">
                  Restoring from a full backup will replace ALL existing data in the system. This action cannot be undone.
                  Make sure you have a current backup before proceeding.
                </AlertDescription>
              </Alert>
              
              <div className="border-2 border-dashed border-amber-300 rounded-lg p-6 text-center hover:border-amber-500 transition-colors bg-white">
                <Database className="h-10 w-10 mx-auto text-amber-500 mb-3" />
                <h3 className="text-stone-900 mb-2">Upload Full System Backup</h3>
                <p className="text-sm text-stone-600 mb-4">
                  Select a complete backup file (.zip) exported from the system
                </p>
                <input
                  type="file"
                  id="backupUpload"
                  className="hidden"
                  accept=".zip"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      toast.success('Backup file received', {
                        description: 'System will validate backup before restore'
                      });
                    }
                  }}
                />
                <label htmlFor="backupUpload">
                  <Button 
                    variant="outline"
                    className="border-amber-500 text-amber-700 hover:bg-amber-100"
                    asChild
                  >
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Select Backup File
                    </span>
                  </Button>
                </label>
                <p className="text-xs text-stone-500 mt-3">
                  Supported format: ZIP Archive (.zip)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Available Templates */}
          <div>
            <h2 className="text-stone-900 mb-4">Download Import Templates</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => {
                const Icon = template.icon;
                return (
                  <Card key={template.name} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-50">
                            <Icon className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <CardTitle className="text-base mb-1">{template.name}</CardTitle>
                            <p className="text-sm text-stone-600">{template.description}</p>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-xs text-stone-500 mb-2">Template includes:</p>
                        <div className="flex flex-wrap gap-1">
                          {template.fields.slice(0, 3).map((field) => (
                            <Badge key={field} variant="secondary" className="text-xs">
                              {field}
                            </Badge>
                          ))}
                          {template.fields.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{template.fields.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => handleDownloadTemplate(template)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Template
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* Export Tab */}
        <TabsContent value="export" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Export System Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {exportOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <div
                      key={option.title}
                      className="flex items-start justify-between p-4 border border-stone-200 rounded-lg hover:border-green-500 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-50">
                          <Icon className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-stone-900 mb-1">{option.title}</h3>
                          <p className="text-sm text-stone-600 mb-2">{option.description}</p>
                          <Badge variant="outline" className="text-xs">
                            {option.format}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        className="text-white hover:opacity-90"
                        style={{ backgroundColor: '#00a652' }}
                        onClick={() => {
                          toast.success('Export Started', {
                            description: `Preparing ${option.title} for download`
                          });
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Instructions Tab */}
        <TabsContent value="instructions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                Data Import Procedures
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Step-by-step guide */}
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: '#00a652' }}>
                    1
                  </div>
                  <div>
                    <h3 className="font-medium text-stone-900 mb-2">Download the Appropriate Template</h3>
                    <p className="text-sm text-stone-600 mb-2">
                      Select and download the template that matches the type of data you want to import. Each template is specifically designed for different data types (animals, health records, milk production, etc.).
                    </p>
                    <Alert className="bg-blue-50 border-blue-200">
                      <Info className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-900">
                        Always use the latest template version to ensure all required fields are included
                      </AlertDescription>
                    </Alert>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: '#00a652' }}>
                    2
                  </div>
                  <div>
                    <h3 className="font-medium text-stone-900 mb-2">Fill in Your Data</h3>
                    <p className="text-sm text-stone-600 mb-3">
                      Open the template in Excel or compatible spreadsheet software and fill in your data:
                    </p>
                    <ul className="space-y-2 text-sm text-stone-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Do NOT modify or delete the header row (first row with column names)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Fill in data starting from row 2</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Use the exact formats specified in the template (especially for dates)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Required fields are marked with an asterisk (*)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Use dropdown values when provided (e.g., for Sex, Farm, Program)</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: '#00a652' }}>
                    3
                  </div>
                  <div>
                    <h3 className="font-medium text-stone-900 mb-2">Validate Your Data</h3>
                    <p className="text-sm text-stone-600 mb-3">
                      Before uploading, verify that your data is correct:
                    </p>
                    <ul className="space-y-2 text-sm text-stone-600">
                      <li className="flex items-start gap-2">
                        <ArrowRight className="h-4 w-4 text-stone-400 mt-0.5 flex-shrink-0" />
                        <span>Check for duplicate Tag IDs or Animal IDs</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowRight className="h-4 w-4 text-stone-400 mt-0.5 flex-shrink-0" />
                        <span>Ensure dates are in the correct format (YYYY-MM-DD)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowRight className="h-4 w-4 text-stone-400 mt-0.5 flex-shrink-0" />
                        <span>Verify that referenced IDs exist (e.g., Dam ID, Sire ID)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowRight className="h-4 w-4 text-stone-400 mt-0.5 flex-shrink-0" />
                        <span>Remove any empty rows between data entries</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: '#00a652' }}>
                    4
                  </div>
                  <div>
                    <h3 className="font-medium text-stone-900 mb-2">Upload and Review</h3>
                    <p className="text-sm text-stone-600 mb-2">
                      Save your file and upload it using the upload section above. The system will:
                    </p>
                    <ul className="space-y-2 text-sm text-stone-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Validate all data against system rules</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Show you a preview of records to be imported</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Highlight any errors or warnings that need attention</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Allow you to confirm before final import</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Common Issues */}
              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertTitle className="text-yellow-900">Common Import Issues</AlertTitle>
                <AlertDescription className="text-yellow-800 space-y-1">
                  <p>• <strong>Date format errors:</strong> Always use YYYY-MM-DD format (e.g., 2024-01-15)</p>
                  <p>• <strong>Invalid references:</strong> Ensure parent IDs (Dam/Sire) exist in the system</p>
                  <p>• <strong>Duplicate IDs:</strong> Each Tag ID must be unique across the system</p>
                  <p>• <strong>Missing required fields:</strong> All fields marked with * must have values</p>
                </AlertDescription>
              </Alert>

              {/* Support Section */}
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg">
                <h4 className="font-medium text-stone-900 mb-2">Need Help?</h4>
                <p className="text-sm text-stone-600">
                  If you encounter issues during import or have questions about template fields, contact the system administrator or refer to the user manual.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
