import { Download, FileSpreadsheet, FileText, FileJson, File } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { toast } from 'sonner';

interface ExportDataProps {
  data?: any;
  filename?: string;
  moduleName?: string;
}

export default function ExportData({ data, filename = 'export', moduleName = 'Data' }: ExportDataProps) {
  const handleExport = (format: 'excel' | 'csv' | 'json' | 'pdf' | 'word') => {
    // In a real implementation, this would generate and download the actual file
    toast.success(`Export Started`, {
      description: `Downloading ${moduleName} as ${format.toUpperCase()}...`
    });
    
    // Simulate file download
    console.log(`Exporting ${filename}.${format}`, data);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Data
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Export Format</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleExport('excel')}>
          <FileSpreadsheet className="h-4 w-4 mr-2 text-green-600" />
          Export as Excel (.xlsx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('csv')}>
          <FileText className="h-4 w-4 mr-2 text-blue-600" />
          Export as CSV (.csv)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('json')}>
          <FileJson className="h-4 w-4 mr-2 text-purple-600" />
          Export as JSON (.json)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('pdf')}>
          <File className="h-4 w-4 mr-2 text-red-600" />
          Export as PDF (.pdf)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('word')}>
          <FileText className="h-4 w-4 mr-2 text-blue-700" />
          Export as Word (.docx)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
