import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, FileText, Printer } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { toast } from 'sonner';

interface PedigreeCardProps {
  animalId: string;
  animalName: string;
  tagNumber: string;
  sex: string;
  birthDate: string;
  breed: string;
  damId?: string;
  damName?: string;
  sireId?: string;
  sireName?: string;
  maternalGrandSire?: string;
  maternalGrandDam?: string;
  paternalGrandSire?: string;
  paternalGrandDam?: string;
  trigger?: React.ReactNode;
}

export default function PedigreeCard({
  animalId,
  animalName,
  tagNumber,
  sex,
  birthDate,
  breed,
  damId,
  damName = 'Unknown',
  sireId,
  sireName = 'Unknown',
  maternalGrandSire = 'Unknown',
  maternalGrandDam = 'Unknown',
  paternalGrandSire = 'Unknown',
  paternalGrandDam = 'Unknown',
  trigger,
}: PedigreeCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const pedigreeContentRef = useRef<HTMLDivElement>(null);
  
  const handleDownloadPedigree = async (format: 'pdf' | 'word' | 'image') => {
    if (!pedigreeContentRef.current) {
      toast.error('Error', {
        description: 'Pedigree content not found. Please open the pedigree card first.'
      });
      return;
    }

    setIsDownloading(true);
    
    try {
      // Create pedigree data as text
      const pedigreeText = `
PEDIGREE CARD
==============

Animal Information:
-------------------
Name: ${animalName}
Tag Number: ${tagNumber}
Sex: ${sex}
Birth Date: ${birthDate}
Breed: ${breed}

Pedigree Chart:
---------------

Generation 1 (Parents):
  Dam (Mother): ${damName} ${damId ? `(${damId})` : ''}
  Sire (Father): ${sireName} ${sireId ? `(${sireId})` : ''}

Generation 2 (Grandparents):
  Maternal Side:
    - Grand Sire: ${maternalGrandSire}
    - Grand Dam: ${maternalGrandDam}
  
  Paternal Side:
    - Grand Sire: ${paternalGrandSire}
    - Grand Dam: ${paternalGrandDam}

-------------------
Generated from KALRO Naivasha Livestock Management System
Date: ${new Date().toLocaleDateString()}
      `.trim();

      if (format === 'word' || format === 'pdf') {
        // Download as text file (can be opened in Word)
        const blob = new Blob([pedigreeText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `pedigree_${tagNumber}_${animalName}.txt`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('Downloaded Successfully', {
          description: `Pedigree card saved as text file (can be opened in Word)`
        });
      } else if (format === 'image') {
        // Download as HTML for printing
        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <title>Pedigree Card - ${animalName}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 20px; 
                max-width: 800px;
                background: #f0fdf4;
              }
              .header {
                background: #00a652;
                color: white;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 20px;
                text-align: center;
              }
              .section {
                background: white;
                border: 2px solid #00a652;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 20px;
              }
              .grid { 
                display: grid; 
                grid-template-columns: repeat(2, 1fr);
                gap: 16px;
                margin-top: 16px;
              }
              .label { 
                font-weight: bold; 
                color: #00a652;
              }
              pre {
                white-space: pre-wrap;
                font-family: monospace;
                background: #f5f5f5;
                padding: 15px;
                border-radius: 5px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>PEDIGREE CARD</h1>
              <p>${tagNumber} - ${animalName}</p>
            </div>
            <div class="section">
              <h2>Animal Information</h2>
              <div class="grid">
                <div><span class="label">Name:</span> ${animalName}</div>
                <div><span class="label">Tag Number:</span> ${tagNumber}</div>
                <div><span class="label">Sex:</span> ${sex}</div>
                <div><span class="label">Birth Date:</span> ${birthDate}</div>
                <div><span class="label">Breed:</span> ${breed}</div>
              </div>
            </div>
            <div class="section">
              <h2>Pedigree Chart</h2>
              <pre>${pedigreeText}</pre>
            </div>
          </body>
          </html>
        `;
        
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `pedigree_${tagNumber}_${animalName}.html`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('Downloaded Successfully', {
          description: `Pedigree card saved as HTML (open in browser to print/save as PDF)`
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Download Failed', {
        description: 'An error occurred while downloading the pedigree card'
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    if (!pedigreeContentRef.current) {
      toast.error('Error', {
        description: 'Pedigree content not found. Please open the pedigree card first.'
      });
      return;
    }

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Pedigree Card - ${animalName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .bg-green-50 { background-color: #f0fdf4; }
            .bg-blue-50 { background-color: #eff6ff; }
            .bg-pink-50 { background-color: #fdf2f8; }
            .bg-blue-100 { background-color: #dbeafe; }
            .bg-pink-100 { background-color: #fce7f3; }
            .border { border: 1px solid #e5e7eb; }
            .border-b { border-bottom: 1px solid #e5e7eb; }
            .rounded-lg { border-radius: 8px; }
            .p-3 { padding: 12px; }
            .p-4 { padding: 16px; }
            .pb-4 { padding-bottom: 16px; }
            .grid { display: grid; }
            .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
            .grid-cols-4 { grid-template-columns: repeat(4, 1fr); }
            .gap-2 { gap: 8px; }
            .gap-4 { gap: 16px; }
            .text-center { text-align: center; }
            .font-medium { font-weight: 500; }
            .text-sm { font-size: 0.875rem; }
            .text-xs { font-size: 0.75rem; }
            @media print {
              body { margin: 0; }
              @page { margin: 1cm; }
            }
          </style>
        </head>
        <body>
          ${pedigreeContentRef.current.innerHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
      
      toast.info('Print Dialog', {
        description: 'Opening print dialog for pedigree card'
      });
    }
  };

  const PedigreeContent = () => (
    <div ref={pedigreeContentRef} className="space-y-6 p-4">
      {/* Header Section */}
      <div className="text-center border-b pb-4">
        <h2 className="text-stone-900 mb-2">PEDIGREE CERTIFICATE</h2>
        <p className="text-stone-600">KALRO Naivasha - Dairy Research Institute</p>
      </div>

      {/* Animal Information */}
      <div className="grid grid-cols-2 gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
        <div>
          <p className="text-sm text-stone-500">Animal Name</p>
          <p className="font-medium text-stone-900">{animalName}</p>
        </div>
        <div>
          <p className="text-sm text-stone-500">Tag Number</p>
          <p className="font-medium text-stone-900">{tagNumber}</p>
        </div>
        <div>
          <p className="text-sm text-stone-500">Sex</p>
          <p className="font-medium text-stone-900">{sex}</p>
        </div>
        <div>
          <p className="text-sm text-stone-500">Date of Birth</p>
          <p className="font-medium text-stone-900">{new Date(birthDate).toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-sm text-stone-500">Breed</p>
          <p className="font-medium text-stone-900">{breed}</p>
        </div>
        <div>
          <p className="text-sm text-stone-500">Registration ID</p>
          <p className="font-medium text-stone-900">{animalId}</p>
        </div>
      </div>

      {/* Pedigree Tree Structure */}
      <div className="space-y-4">
        <h3 className="font-medium text-stone-900 border-b pb-2">Three Generation Pedigree</h3>
        
        {/* Generation Layout */}
        <div className="grid grid-cols-4 gap-2 text-sm">
          {/* Animal (Generation 0) */}
          <div className="col-span-1 flex items-center">
            <Card className="w-full" style={{ backgroundColor: '#00a652' }}>
              <CardContent className="p-3">
                <p className="text-white font-medium text-center">{animalName}</p>
                <p className="text-white/80 text-xs text-center">{tagNumber}</p>
              </CardContent>
            </Card>
          </div>

          {/* Parents (Generation 1) */}
          <div className="col-span-1 space-y-2">
            <Card className="w-full">
              <CardContent className="p-3 bg-blue-50">
                <p className="text-xs text-stone-500 mb-1">Sire (Father)</p>
                <p className="font-medium text-stone-900 text-sm">{sireName}</p>
                {sireId && <p className="text-xs text-stone-600">{sireId}</p>}
              </CardContent>
            </Card>
            <Card className="w-full">
              <CardContent className="p-3 bg-pink-50">
                <p className="text-xs text-stone-500 mb-1">Dam (Mother)</p>
                <p className="font-medium text-stone-900 text-sm">{damName}</p>
                {damId && <p className="text-xs text-stone-600">{damId}</p>}
              </CardContent>
            </Card>
          </div>

          {/* Grandparents (Generation 2) */}
          <div className="col-span-2 space-y-2">
            <div className="space-y-1">
              <p className="text-xs font-medium text-stone-600 mb-1">Paternal Grandparents</p>
              <Card className="w-full">
                <CardContent className="p-2 bg-blue-100">
                  <p className="text-xs text-stone-600">Grandfather</p>
                  <p className="text-sm font-medium text-stone-900">{paternalGrandSire}</p>
                </CardContent>
              </Card>
              <Card className="w-full">
                <CardContent className="p-2 bg-blue-100">
                  <p className="text-xs text-stone-600">Grandmother</p>
                  <p className="text-sm font-medium text-stone-900">{paternalGrandDam}</p>
                </CardContent>
              </Card>
            </div>
            
            <div className="space-y-1 mt-2">
              <p className="text-xs font-medium text-stone-600 mb-1">Maternal Grandparents</p>
              <Card className="w-full">
                <CardContent className="p-2 bg-pink-100">
                  <p className="text-xs text-stone-600">Grandfather</p>
                  <p className="text-sm font-medium text-stone-900">{maternalGrandSire}</p>
                </CardContent>
              </Card>
              <Card className="w-full">
                <CardContent className="p-2 bg-pink-100">
                  <p className="text-xs text-stone-600">Grandmother</p>
                  <p className="text-sm font-medium text-stone-900">{maternalGrandDam}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Breeding Information */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Genetic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-600">Inbreeding Coefficient:</span>
              <span className="font-medium">2.3%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-600">Generation Equivalent:</span>
              <span className="font-medium">3.2</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Performance Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-600">Dam's Avg Production:</span>
              <span className="font-medium">25 L/day</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-600">Sire's Progeny Avg:</span>
              <span className="font-medium">28 L/day</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-stone-500 pt-4 border-t">
        <p>Certificate Generated: {new Date().toLocaleDateString()}</p>
        <p>KALRO Naivasha Dairy Research Institute - Livestock Management System</p>
      </div>
    </div>
  );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger || (
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Pedigree Card
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Pedigree Options</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
            <FileText className="h-4 w-4 mr-2" />
            View Pedigree Card
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownloadPedigree('pdf')}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download as PDF
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownloadPedigree('word')}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download as Word
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownloadPedigree('image')}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download as Image
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print Pedigree
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pedigree & Breeding Card - {animalName}</DialogTitle>
            <DialogDescription>
              Three-generation pedigree certificate for {animalName} ({tagNumber})
            </DialogDescription>
          </DialogHeader>
          <PedigreeContent />
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={handlePrint}
              disabled={isDownloading}
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button 
              onClick={() => handleDownloadPedigree('pdf')} 
              style={{ backgroundColor: '#00a652' }} 
              className="text-white"
              disabled={isDownloading}
            >
              <Download className="h-4 w-4 mr-2" />
              {isDownloading ? 'Downloading...' : 'Download PDF'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
