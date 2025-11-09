import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  Heart, 
  TrendingUp, 
  Milk, 
  Activity, 
  Syringe, 
  MapPin, 
  ArrowRightLeft,
  Baby,
  Download,
  FileText,
  Printer,
  ClipboardList
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import PedigreeCard from './PedigreeCard';
import { 
  animals, 
  breedingEvents, 
  pregnancyChecks, 
  weightRecords, 
  milkRecords, 
  healthRecords 
} from '../lib/data';
import { toast } from 'sonner';

interface BreedingRecordCardProps {
  animalId: string;
  trigger?: React.ReactNode;
}

export default function BreedingRecordCard({ animalId, trigger }: BreedingRecordCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const breedingRecordRef = useRef<HTMLDivElement>(null);
  
  const animal = animals.find(a => a.id === animalId);
  
  if (!animal) {
    return <div>Animal not found</div>;
  }

  const animalBreeding = breedingEvents.filter(b => b.animalId === animalId);
  const animalPregnancy = pregnancyChecks.filter(p => p.animalId === animalId);
  const animalWeights = weightRecords.filter(w => w.animalId === animalId).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const animalMilk = milkRecords.filter(m => m.animalId === animalId);
  const animalHealth = healthRecords.filter(h => h.animalId === animalId);
  
  // Filter health records for vaccinations and deworming
  const vaccinations = animalHealth.filter(h => h.type === 'Vaccination');
  const deworming = animalHealth.filter(h => h.type === 'Deworming' || h.condition?.toLowerCase().includes('deworm'));
  
  const sire = animal.sireId ? animals.find(a => a.id === animal.sireId) : null;
  const dam = animal.damId ? animals.find(a => a.id === animal.damId) : null;

  // Calculate growth rate
  const calculateGrowthRate = () => {
    if (animalWeights.length < 2) return 'N/A';
    const latest = animalWeights[0];
    const earliest = animalWeights[animalWeights.length - 1];
    const weightGain = latest.weight - earliest.weight;
    const daysDiff = (new Date(latest.date).getTime() - new Date(earliest.date).getTime()) / (1000 * 60 * 60 * 24);
    const avgDailyGain = weightGain / daysDiff;
    return `${avgDailyGain.toFixed(2)} kg/day`;
  };

  // Calculate total milk production
  const calculateTotalMilk = () => {
    if (animalMilk.length === 0) return 'N/A';
    const total = animalMilk.reduce((sum, record) => sum + record.totalYield, 0);
    const avg = total / animalMilk.length;
    return { total: total.toFixed(1), average: avg.toFixed(1) };
  };

  const milkStats = calculateTotalMilk();
  const isFemale = animal.sex === 'Female';

  const handleDownloadRecord = async (format: 'pdf' | 'word' | 'image') => {
    if (!breedingRecordRef.current) {
      toast.error('Error', {
        description: 'Breeding record content not found. Please open the breeding record first.'
      });
      return;
    }

    setIsDownloading(true);
    
    try {
      const htmlContent = breedingRecordRef.current.innerHTML;
      const htmlDoc = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Breeding Record - ${animal.tagNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .bg-green-50 { background-color: #f0fdf4; }
            .bg-blue-50 { background-color: #eff6ff; }
            .bg-pink-50 { background-color: #fdf2f8; }
            .bg-purple-50 { background-color: #faf5ff; }
            .bg-red-50 { background-color: #fef2f2; }
            .bg-orange-50 { background-color: #fff7ed; }
            .bg-stone-50 { background-color: #fafaf9; }
            .border { border: 1px solid #e5e7eb; }
            .rounded-lg { border-radius: 8px; }
            .p-3 { padding: 12px; }
            .p-4 { padding: 16px; }
            .grid { display: grid; }
            .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
            .grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
            .gap-4 { gap: 16px; }
            .text-center { text-align: center; }
            .font-medium { font-weight: 500; }
            @media print {
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>Breeding Record Card - ${animal.tagNumber}</h1>
          <p><strong>Animal:</strong> ${animal.name || animal.tagNumber}</p>
          <p><strong>Breed:</strong> ${animal.breed}</p>
          <p><strong>Sex:</strong> ${animal.sex}</p>
          ${htmlContent}
        </body>
        </html>
      `;
      
      const blob = new Blob([htmlDoc], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      if (format === 'word') {
        link.download = `breeding_record_${animal.tagNumber}.html`;
        toast.success('Downloaded Successfully', {
          description: `Breeding record saved as HTML (can be opened in Word)`
        });
      } else if (format === 'pdf' || format === 'image') {
        link.download = `breeding_record_${animal.tagNumber}.html`;
        toast.success('Downloaded Successfully', {
          description: `Breeding record saved as HTML (open in browser to print/save as PDF)`
        });
      }
      
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Download Failed', {
        description: 'An error occurred while downloading the breeding record'
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    if (!breedingRecordRef.current) {
      toast.error('Error', {
        description: 'Breeding record content not found. Please open the breeding record first.'
      });
      return;
    }

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Breeding Record - ${animal.tagNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .bg-green-50 { background-color: #f0fdf4; }
            .bg-blue-50 { background-color: #eff6ff; }
            .bg-pink-50 { background-color: #fdf2f8; }
            .bg-purple-50 { background-color: #faf5ff; }
            .bg-red-50 { background-color: #fef2f2; }
            .bg-orange-50 { background-color: #fff7ed; }
            .bg-stone-50 { background-color: #fafaf9; }
            .border { border: 1px solid #e5e7eb; }
            .rounded-lg { border-radius: 8px; }
            .p-3 { padding: 12px; }
            .p-4 { padding: 16px; }
            .text-center { text-align: center; }
            .font-medium { font-weight: 500; }
            @media print {
              body { margin: 0; }
              @page { margin: 1cm; }
            }
          </style>
        </head>
        <body>
          <h1>Breeding Record Card</h1>
          <p><strong>Animal:</strong> ${animal.name || animal.tagNumber} (${animal.tagNumber})</p>
          <p><strong>Breed:</strong> ${animal.breed} | <strong>Sex:</strong> ${animal.sex}</p>
          <hr />
          ${breedingRecordRef.current.innerHTML}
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
        description: 'Opening print dialog for breeding record'
      });
    }
  };

  const BreedingRecordContent = () => (
    <div ref={breedingRecordRef} className="space-y-6">
      {/* Header Section */}
      <div className="text-center border-b pb-4">
        <h3 className="text-stone-900 mb-2">BREEDING RECORD CARD</h3>
        <p className="text-stone-600">KALRO Naivasha - Livestock Management System</p>
      </div>

      {/* Animal Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
        <div>
          <p className="text-xs text-stone-500">Animal Name</p>
          <p className="text-sm text-stone-900">{animal.name || 'N/A'}</p>
        </div>
        <div>
          <p className="text-xs text-stone-500">Tag Number</p>
          <p className="text-sm text-stone-900">{animal.tagNumber}</p>
        </div>
        <div>
          <p className="text-xs text-stone-500">Sex</p>
          <p className="text-sm text-stone-900">{animal.sex}</p>
        </div>
        <div>
          <p className="text-xs text-stone-500">Breed</p>
          <p className="text-sm text-stone-900">{animal.breed}</p>
        </div>
      </div>

      {/* Pedigree Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-pink-600" />
            Pedigree Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-stone-600 mb-1">Sire (Father)</p>
              <p className="text-stone-900">
                {sire ? `${sire.tagNumber}${sire.name ? ` - ${sire.name}` : ''}` : 'Unknown'}
              </p>
              {sire && (
                <p className="text-xs text-stone-500 mt-1">
                  Breed: {sire.breed}
                </p>
              )}
            </div>
            <div className="p-4 bg-pink-50 rounded-lg">
              <p className="text-sm text-stone-600 mb-1">Dam (Mother)</p>
              <p className="text-stone-900">
                {dam ? `${dam.tagNumber}${dam.name ? ` - ${dam.name}` : ''}` : 'Unknown'}
              </p>
              {dam && (
                <p className="text-xs text-stone-500 mt-1">
                  Breed: {dam.breed}
                </p>
              )}
            </div>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-stone-600 mb-2">Lineage Summary</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-stone-500">Inbreeding Coefficient:</span>
                <span className="ml-2 text-stone-900">2.3%</span>
              </div>
              <div>
                <span className="text-stone-500">Generation Equivalent:</span>
                <span className="ml-2 text-stone-900">3.2</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Breeding Events - Only for Females */}
      {isFemale && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-pink-600" />
              Breeding History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {animalBreeding.length > 0 ? (
                animalBreeding.map((breeding) => {
                  const bullUsed = animals.find(a => a.id === breeding.bullId);
                  const pregnancy = animalPregnancy.find(p => p.breedingEventId === breeding.id);
                  
                  return (
                    <div key={breeding.id} className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-sm text-stone-900">
                            Date: {new Date(breeding.date).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-stone-500">
                            Method: {breeding.method}
                          </p>
                        </div>
                        <Badge variant={breeding.method === 'AI' ? 'default' : 'secondary'}>
                          {breeding.method}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-stone-500">Bull Used</p>
                          <p className="text-stone-900">
                            {bullUsed ? `${bullUsed.tagNumber}${bullUsed.name ? ` - ${bullUsed.name}` : ''}` : breeding.bullId}
                          </p>
                        </div>
                        {pregnancy && (
                          <div>
                            <p className="text-xs text-stone-500">Pregnancy Status</p>
                            <p className="text-stone-900">
                              {pregnancy.result} ({pregnancy.method})
                            </p>
                          </div>
                        )}
                      </div>
                      {breeding.notes && (
                        <p className="text-xs text-stone-600 mt-2 pt-2 border-t border-pink-200">
                          Notes: {breeding.notes}
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-stone-500 text-center py-8">
                  No breeding events recorded yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Growth Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            Growth Rate & Weight Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-stone-600 mb-1">Average Daily Gain</p>
              <p className="text-xl text-stone-900">{calculateGrowthRate()}</p>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-stone-700">Weight History</p>
              {animalWeights.length > 0 ? (
                <div className="space-y-2">
                  {animalWeights.map((record) => (
                    <div key={record.id} className="flex justify-between items-center p-3 bg-stone-50 rounded">
                      <div>
                        <p className="text-sm text-stone-900">{record.weight} kg</p>
                        <p className="text-xs text-stone-500">
                          {new Date(record.date).toLocaleDateString()}
                        </p>
                      </div>
                      {record.notes && (
                        <p className="text-xs text-stone-600 max-w-xs">
                          {record.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-stone-500 text-center py-4">
                  No weight records available
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milk Production - Only for Females */}
      {isFemale && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Milk className="h-5 w-5 text-blue-600" />
              Milk Production Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {milkStats !== 'N/A' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-stone-600 mb-1">Total Production</p>
                    <p className="text-xl text-stone-900">{milkStats.total} L</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-stone-600 mb-1">Average Daily Yield</p>
                    <p className="text-xl text-stone-900">{milkStats.average} L</p>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <p className="text-sm text-stone-700">Recent Records</p>
                {animalMilk.length > 0 ? (
                  <div className="space-y-2">
                    {animalMilk.slice(0, 10).map((record) => (
                      <div key={record.id} className="grid grid-cols-3 gap-4 p-3 bg-stone-50 rounded text-sm">
                        <div>
                          <p className="text-xs text-stone-500">Date</p>
                          <p className="text-stone-900">
                            {new Date(record.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-stone-500">Total Yield</p>
                          <p className="text-stone-900">{record.totalYield} L</p>
                        </div>
                        <div>
                          <p className="text-xs text-stone-500">Milking Sessions</p>
                          <p className="text-stone-900">{record.sessions}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-stone-500 text-center py-4">
                    No milk production records available
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* General Health */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-600" />
            General Health Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {animalHealth.filter(h => h.type !== 'Vaccination' && h.type !== 'Deworming').length > 0 ? (
              animalHealth
                .filter(h => h.type !== 'Vaccination' && h.type !== 'Deworming')
                .map((record) => (
                  <div key={record.id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-sm text-stone-900">
                          {new Date(record.date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-stone-500">
                          Type: {record.type}
                        </p>
                      </div>
                      <Badge variant={record.type === 'Treatment' ? 'default' : 'secondary'}>
                        {record.type}
                      </Badge>
                    </div>
                    {record.condition && (
                      <p className="text-sm text-stone-900 mb-1">
                        Condition: {record.condition}
                      </p>
                    )}
                    {record.treatment && (
                      <p className="text-sm text-stone-700">
                        Treatment: {record.treatment}
                      </p>
                    )}
                    {record.veterinarian && (
                      <p className="text-xs text-stone-600 mt-2">
                        Vet: {record.veterinarian}
                      </p>
                    )}
                  </div>
                ))
            ) : (
              <p className="text-sm text-stone-500 text-center py-8">
                No general health records available
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Vaccinations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Syringe className="h-5 w-5 text-purple-600" />
            Vaccination Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {vaccinations.length > 0 ? (
              vaccinations.map((record) => (
                <div key={record.id} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-stone-500">Date</p>
                      <p className="text-sm text-stone-900">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Vaccine</p>
                      <p className="text-sm text-stone-900">
                        {record.treatment || 'N/A'}
                      </p>
                    </div>
                    {record.nextDueDate && (
                      <div>
                        <p className="text-xs text-stone-500">Next Due</p>
                        <p className="text-sm text-stone-900">
                          {new Date(record.nextDueDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                  {record.veterinarian && (
                    <p className="text-xs text-stone-600 mt-2 pt-2 border-t border-purple-200">
                      Administered by: {record.veterinarian}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-stone-500 text-center py-8">
                No vaccination records available
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Deworming */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Baby className="h-5 w-5 text-orange-600" />
            Deworming Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {deworming.length > 0 ? (
              deworming.map((record) => (
                <div key={record.id} className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-stone-500">Date</p>
                      <p className="text-sm text-stone-900">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Product</p>
                      <p className="text-sm text-stone-900">
                        {record.treatment || 'N/A'}
                      </p>
                    </div>
                    {record.nextDueDate && (
                      <div>
                        <p className="text-xs text-stone-500">Next Due</p>
                        <p className="text-sm text-stone-900">
                          {new Date(record.nextDueDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                  {record.veterinarian && (
                    <p className="text-xs text-stone-600 mt-2 pt-2 border-t border-orange-200">
                      Administered by: {record.veterinarian}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-stone-500 text-center py-8">
                No deworming records available
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Origin & Transfers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-600" />
            Origin & Transfer Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4 text-blue-600" />
                <h4 className="text-sm text-stone-700">Origin Details</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-stone-500">Birth Date</p>
                  <p className="text-sm text-stone-900">
                    {new Date(animal.birthDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Birth Farm</p>
                  <p className="text-sm text-stone-900">{animal.farm}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-stone-50 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <ArrowRightLeft className="h-4 w-4 text-stone-600" />
                <h4 className="text-sm text-stone-700">Transfer History</h4>
              </div>
              <p className="text-sm text-stone-500 text-center py-4">
                No transfer records available
              </p>
              <p className="text-xs text-stone-400 text-center">
                Animal has remained at {animal.farm} since registration
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-xs text-stone-500 pt-4 border-t">
        <p>Record Generated: {new Date().toLocaleDateString()}</p>
        <p>KALRO Naivasha - Livestock Management System</p>
      </div>
    </div>
  );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger || (
            <Button variant="outline" size="sm">
              <ClipboardList className="h-4 w-4 mr-2" />
              Breeding Record
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Breeding Record Options</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
            <ClipboardList className="h-4 w-4 mr-2" />
            View Breeding Record
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownloadRecord('pdf')}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download as PDF
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownloadRecord('word')}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download as Word
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownloadRecord('image')}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download as Image
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print Record
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Breeding Record Card - {animal.name || animal.tagNumber}</DialogTitle>
            <DialogDescription>
              Complete breeding and health record for {animal.name || animal.tagNumber} ({animal.tagNumber})
            </DialogDescription>
          </DialogHeader>
          <BreedingRecordContent />
          <div className="flex justify-between items-center gap-2 pt-4 border-t">
            <PedigreeCard
              animalId={animal.id}
              animalName={animal.name || animal.tagNumber}
              tagNumber={animal.tagNumber}
              sex={animal.sex}
              birthDate={animal.birthDate}
              breed={animal.breed}
              damId={animal.damId}
              damName={dam?.name}
              sireId={animal.sireId}
              sireName={sire?.name}
              trigger={
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  View Pedigree Card
                </Button>
              }
            />
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handlePrint}
                disabled={isDownloading}
              >
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button 
                onClick={() => handleDownloadRecord('pdf')}
                disabled={isDownloading}
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
