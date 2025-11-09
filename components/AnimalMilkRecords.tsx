import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowLeft, Download, FileText, TrendingUp } from 'lucide-react';
import { animals, milkRecords, type Lactation, type Animal } from '../lib/data';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ScrollArea } from './ui/scroll-area';
import DockableForm from './DockableForm';
import { Alert, AlertDescription } from './ui/alert';

interface AnimalMilkRecordsProps {
  animalId: string;
  onBack: () => void;
}

export default function AnimalMilkRecords({ animalId, onBack }: AnimalMilkRecordsProps) {
  const [selectedLactation, setSelectedLactation] = useState<string>('all');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'word'>('pdf');
  const [showCertPreview, setShowCertPreview] = useState(false);

  const animal = animals.find(a => a.id === animalId);
  
  if (!animal) {
    return (
      <div className="p-6">
        <Alert>
          <AlertDescription>Animal not found</AlertDescription>
        </Alert>
        <Button onClick={onBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Summary
        </Button>
      </div>
    );
  }

  // Mock lactation data - in production this would come from database
  const lactations: Lactation[] = [
    {
      id: 'L-001',
      animalId: animalId,
      lactationNumber: 1,
      calvingDate: '2023-01-15',
      dryOffDate: '2023-11-15',
      totalDays: 305,
      totalMilk: 5800,
      peakYield: 25.5,
      averageYield: 19.0,
      status: 'Completed'
    },
    {
      id: 'L-002',
      animalId: animalId,
      lactationNumber: 2,
      calvingDate: '2024-02-10',
      totalDays: 260,
      totalMilk: 5200,
      peakYield: 23.8,
      averageYield: 20.0,
      status: 'Active'
    },
  ];

  const animalMilkRecords = milkRecords.filter(r => r.animalId === animalId);
  
  // Get available lactation numbers
  const availableLactations = [...new Set(animalMilkRecords.map(r => r.lactationNumber))].sort((a, b) => a - b);

  // Filter records by selected lactation
  const filteredRecords = selectedLactation === 'all' 
    ? animalMilkRecords 
    : animalMilkRecords.filter(r => r.lactationNumber === parseInt(selectedLactation));

  // Calculate statistics
  const totalMilk = filteredRecords.reduce((sum, r) => sum + r.totalYield, 0);
  const avgYield = filteredRecords.length > 0 ? totalMilk / filteredRecords.length : 0;
  const peakYield = filteredRecords.length > 0 ? Math.max(...filteredRecords.map(r => r.totalYield)) : 0;

  // Lactation curve data
  const lactationCurveData = filteredRecords
    .sort((a, b) => a.daysInMilk - b.daysInMilk)
    .map(r => ({
      dim: r.daysInMilk,
      yield: r.totalYield,
      date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));

  // Generate certificate
  const downloadCertificate = (format: 'pdf' | 'excel' | 'word') => {
    const lactationsToInclude = selectedLactation === 'all' 
      ? lactations 
      : lactations.filter(l => l.lactationNumber === parseInt(selectedLactation));

    let certificateContent = `
╔════════════════════════════════════════════════════════════════╗
║                    LACTATION CERTIFICATE                        ║
║                   KALRO NAIVASHA RESEARCH FARM                  ║
╚════════════════════════════════════════════════════════════════╝

ANIMAL INFORMATION
─────────────────────────────────────────────────────────────────
Tag Number:        ${animal.tagNumber}
Name:              ${animal.name || 'N/A'}
Species:           ${animal.species}
Breed:             ${animal.breed}
Farm:              ${animal.farm}
Program:           ${animal.program}
Total Parity:      ${animal.parity || 0}

LACTATION RECORDS
─────────────────────────────────────────────────────────────────
`;

    lactationsToInclude.forEach(lact => {
      const records = milkRecords.filter(r => 
        r.animalId === animalId && r.lactationNumber === lact.lactationNumber
      );
      
      certificateContent += `
LACTATION ${lact.lactationNumber}
  Calving Date:     ${new Date(lact.calvingDate).toLocaleDateString()}
  Status:           ${lact.status}
  Days in Lactation: ${lact.totalDays || 'Ongoing'}
  Total Milk:       ${lact.totalMilk?.toFixed(1) || 'N/A'} Liters
  Peak Yield:       ${lact.peakYield?.toFixed(1) || 'N/A'} L/day
  Average Yield:    ${lact.averageYield?.toFixed(1) || 'N/A'} L/day
  Records Count:    ${records.length}
${lact.dryOffDate ? `  Dry-off Date:     ${new Date(lact.dryOffDate).toLocaleDateString()}` : ''}

`;
    });

    certificateContent += `
─────────────────────────────────────────────────────────────────
Certificate Generated: ${new Date().toLocaleString()}
Generated By: KALRO Livestock Management System
─────────────────────────────────────────────────────────────────

This certificate is a true record of the lactation performance
for the above-mentioned animal as maintained in the KALRO 
Naivasha Livestock Management System.

═════════════════════════════════════════════════════════════════
`;

    let mimeType = 'text/plain';
    let fileExtension = 'txt';
    
    if (format === 'pdf') {
      alert('PDF generation requires a PDF library. For now, downloading as text file.\n\nIn production, this will generate a properly formatted PDF document.');
    } else if (format === 'excel') {
      alert('Excel generation requires an Excel library. For now, downloading as text file.\n\nIn production, this will generate a properly formatted Excel spreadsheet.');
    } else {
      alert('Word generation requires a Word library. For now, downloading as text file.\n\nIn production, this will generate a properly formatted Word document.');
    }

    const blob = new Blob([certificateContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lactation_Certificate_${animal.tagNumber}_${selectedLactation === 'all' ? 'All' : 'L' + selectedLactation}_${new Date().toISOString().split('T')[0]}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getCertificatePreview = () => {
    const lactationsToInclude = selectedLactation === 'all' 
      ? lactations 
      : lactations.filter(l => l.lactationNumber === parseInt(selectedLactation));

    return `╔════════════════════════════════════════════════════════════════╗
║                    LACTATION CERTIFICATE                        ║
║                   KALRO NAIVASHA RESEARCH FARM                  ║
╚════════════════════════════════════════════════════════════════╝

ANIMAL INFORMATION
─────────────────────────────────────────────────────────────────
Tag Number:        ${animal.tagNumber}
Name:              ${animal.name || 'N/A'}
Species:           ${animal.species}
Breed:             ${animal.breed}
Farm:              ${animal.farm}
Program:           ${animal.program}
Total Parity:      ${animal.parity || 0}

LACTATION RECORDS
─────────────────────────────────────────────────────────────────
${lactationsToInclude.map(lact => {
  const records = milkRecords.filter(r => 
    r.animalId === animalId && r.lactationNumber === lact.lactationNumber
  );
  return `
LACTATION ${lact.lactationNumber}
  Calving Date:     ${new Date(lact.calvingDate).toLocaleDateString()}
  Status:           ${lact.status}
  Days in Lactation: ${lact.totalDays || 'Ongoing'}
  Total Milk:       ${lact.totalMilk?.toFixed(1) || 'N/A'} Liters
  Peak Yield:       ${lact.peakYield?.toFixed(1) || 'N/A'} L/day
  Average Yield:    ${lact.averageYield?.toFixed(1) || 'N/A'} L/day
  Records Count:    ${records.length}
${lact.dryOffDate ? `  Dry-off Date:     ${new Date(lact.dryOffDate).toLocaleDateString()}` : ''}
`;
}).join('\n')}

─────────────────────────────────────────────────────────────────
Certificate Generated: ${new Date().toLocaleString()}
Generated By: KALRO Livestock Management System
─────────────────────────────────────────────────────────────────

This certificate is a true record of the lactation performance
for the above-mentioned animal as maintained in the KALRO 
Naivasha Livestock Management System.

═════════════════════════════════════════════════════════════════`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" onClick={onBack} className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Milk Production Summary
          </Button>
          <h1 className="text-stone-900">
            Milk Records - {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
          </h1>
          <p className="text-stone-500">
            {animal.species} • {animal.breed} • {animal.farm} Farm
          </p>
        </div>

        {/* Certificate Generation */}
        <DockableForm
          trigger={
            <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
              <FileText className="h-4 w-4 mr-2" />
              Generate Certificate
            </Button>
          }
          title="Lactation Certificate"
          description={`Certificate for ${animal.tagNumber}`}
          footer={
            <div className="flex justify-between items-center w-full">
              <Button 
                variant="outline"
                onClick={() => setShowCertPreview(!showCertPreview)}
              >
                <FileText className="h-4 w-4 mr-2" />
                {showCertPreview ? 'Hide Preview' : 'Show Preview'}
              </Button>
              <div className="flex gap-2">
                <Button variant="outline">Cancel</Button>
                <Button 
                  className="text-white hover:opacity-90" 
                  style={{ backgroundColor: '#00a652' }}
                  onClick={() => downloadCertificate(exportFormat)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download as {exportFormat.toUpperCase()}
                </Button>
              </div>
            </div>
          }
        >
          <ScrollArea className="h-[calc(100vh-280px)] pr-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Lactation Selection</label>
                <Select value={selectedLactation} onValueChange={setSelectedLactation}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Lactations</SelectItem>
                    {availableLactations.map(num => (
                      <SelectItem key={num} value={num.toString()}>
                        Lactation {num}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Export Format</label>
                <Select value={exportFormat} onValueChange={(value) => setExportFormat(value as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF Document</SelectItem>
                    <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                    <SelectItem value="word">Word Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {showCertPreview && (
                <div className="border border-stone-200 rounded-lg p-4 bg-white">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-stone-900">Certificate Preview</h4>
                    <Badge variant="outline">Preview Mode</Badge>
                  </div>
                  <div className="bg-stone-50 p-4 rounded border border-stone-200 font-mono text-xs whitespace-pre-wrap max-h-96 overflow-y-auto">
                    {getCertificatePreview()}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </DockableForm>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Current Lactation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">{animal.currentLactationNumber || 'N/A'}</div>
            <p className="text-xs text-stone-500">Parity: {animal.parity || 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">{filteredRecords.length}</div>
            <p className="text-xs text-stone-500">
              {selectedLactation === 'all' ? 'All lactations' : `Lactation ${selectedLactation}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Milk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">{totalMilk.toFixed(1)} L</div>
            <p className="text-xs text-stone-500">Average: {avgYield.toFixed(1)} L/day</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Peak Yield
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">{peakYield.toFixed(1)} L</div>
            <p className="text-xs text-stone-500">Single day maximum</p>
          </CardContent>
        </Card>
      </div>

      {/* Lactation Curve */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Lactation Curve {selectedLactation !== 'all' ? `- Lactation ${selectedLactation}` : ''}
            </CardTitle>
            <Select value={selectedLactation} onValueChange={setSelectedLactation}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Lactations</SelectItem>
                {availableLactations.map(num => (
                  <SelectItem key={num} value={num.toString()}>
                    Lactation {num}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lactationCurveData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
              <XAxis 
                dataKey="dim" 
                stroke="#78716c" 
                label={{ value: 'Days in Milk', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                stroke="#78716c" 
                label={{ value: 'Yield (Liters)', angle: -90, position: 'insideLeft' }} 
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-2 border border-stone-200 rounded shadow-sm">
                        <p className="text-xs text-stone-600">Day: {payload[0].payload.dim}</p>
                        <p className="text-xs text-stone-600">Date: {payload[0].payload.date}</p>
                        <p className="text-xs font-medium text-green-700">
                          Yield: {payload[0].value} L
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="yield" 
                stroke="#00a652" 
                strokeWidth={2}
                name="Daily Yield (L)" 
                dot={{ fill: '#00a652', r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Milk Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Milk Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Lactation #</TableHead>
                <TableHead>DIM</TableHead>
                <TableHead>Morning (L)</TableHead>
                <TableHead>Evening (L)</TableHead>
                <TableHead>Total (L)</TableHead>
                <TableHead>Recorded By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{record.lactationNumber}</Badge>
                    </TableCell>
                    <TableCell>{record.daysInMilk}</TableCell>
                    <TableCell>{record.morningYield.toFixed(1)}</TableCell>
                    <TableCell>{record.eveningYield.toFixed(1)}</TableCell>
                    <TableCell className="text-green-900 font-medium">
                      {record.totalYield.toFixed(1)}
                    </TableCell>
                    <TableCell>{record.recordedBy}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
