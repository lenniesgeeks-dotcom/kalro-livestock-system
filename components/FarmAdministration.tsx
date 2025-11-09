import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plus, Building2, MapPin, Phone, Mail, Edit, Trash2, Dna } from 'lucide-react';
import DockableForm from './DockableForm';

interface Farm {
  id: string;
  name: string;
  code: string;
  address: string;
  location: string;
  county: string;
  coordinates?: string;
  assignedTo: string;
  phone: string;
  email: string;
  size: string;
  startDate: string;
  notes?: string;
  status: 'Active' | 'Inactive';
}

interface Program {
  id: string;
  name: string;
  code: string;
  fullName: string;
  species: string[];
  description: string;
  startDate: string;
  status: 'Active' | 'Inactive';
  farms: string[];
}

interface Breed {
  id: string;
  name: string;
  code: string;
  species: string;
  origin: string;
  characteristics: string;
  avgWeight?: string;
  avgMilkYield?: string;
  status: 'Active' | 'Inactive';
}

export default function FarmAdministration() {
  const kenyanCounties = [
    'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa', 'Homa Bay',
    'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga', 'Kisii',
    'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu', 'Machakos', 'Makueni', 'Mandera',
    'Marsabit', 'Meru', 'Migori', 'Mombasa', 'Murang\'a', 'Nairobi', 'Nakuru', 'Nandi',
    'Narok', 'Nyamira', 'Nyandarua', 'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River',
    'Tharaka-Nithi', 'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'
  ];

  const [farms] = useState<Farm[]>([
    {
      id: '1',
      name: 'Main Farm',
      code: 'MAIN',
      address: 'KALRO Dairy Research Institute',
      location: 'Naivasha',
      county: 'Nakuru',
      coordinates: '-0.7167° S, 36.4333° E',
      assignedTo: 'John Kamau',
      phone: '+254 722 123 456',
      email: 'main.farm@kalro.go.ke',
      size: '50 hectares',
      startDate: '1995-01-01',
      notes: 'Main research facility with comprehensive infrastructure',
      status: 'Active',
    },
    {
      id: '2',
      name: 'Top Farm',
      code: 'TOP',
      address: 'KALRO DRI - Top Section',
      location: 'Naivasha',
      county: 'Nakuru',
      coordinates: '-0.7150° S, 36.4340° E',
      assignedTo: 'Sarah Njeri',
      phone: '+254 733 234 567',
      email: 'top.farm@kalro.go.ke',
      size: '35 hectares',
      startDate: '1998-06-15',
      status: 'Active',
    },
    {
      id: '3',
      name: 'Lower Farm',
      code: 'LOWER',
      address: 'KALRO DRI - Lower Section',
      location: 'Naivasha',
      county: 'Nakuru',
      coordinates: '-0.7180° S, 36.4320° E',
      assignedTo: 'Moses Kipchoge',
      phone: '+254 744 345 678',
      email: 'lower.farm@kalro.go.ke',
      size: '40 hectares',
      startDate: '2005-03-20',
      notes: 'Specialized for small ruminant research',
      status: 'Active',
    },
    {
      id: '4',
      name: 'Ol Magogo',
      code: 'OLMAG',
      address: 'KALRO DRI - Ol Magogo Station',
      location: 'Naivasha',
      county: 'Nakuru',
      coordinates: '-0.7200° S, 36.4300° E',
      assignedTo: 'Peter Omondi',
      phone: '+254 755 456 789',
      email: 'olmagogo@kalro.go.ke',
      size: '45 hectares',
      startDate: '2010-09-01',
      status: 'Active',
    },
  ]);

  const [programs] = useState<Program[]>([
    {
      id: '1',
      name: 'NSS',
      code: 'NSS',
      fullName: 'National Sahiwal Stud',
      species: ['Cattle'],
      description: 'National breeding program for Sahiwal and dairy cattle',
      startDate: '1995-01-01',
      status: 'Active',
      farms: ['Main', 'Top', 'Ol Magogo'],
    },
    {
      id: '2',
      name: 'DCRS',
      code: 'DCRS',
      fullName: 'Dairy Cattle Research Station',
      species: ['Cattle'],
      description: 'Research and development for dairy cattle production systems',
      startDate: '1998-06-15',
      status: 'Active',
      farms: ['Main', 'Top'],
    },
    {
      id: '3',
      name: 'SRRP',
      code: 'SRRP',
      fullName: 'Small Ruminant Research Program',
      species: ['Goat', 'Sheep'],
      description: 'Research program focused on goat and sheep production',
      startDate: '2005-03-20',
      status: 'Active',
      farms: ['Lower', 'Ol Magogo'],
    },
    {
      id: '4',
      name: 'Sheep Section',
      code: 'SHEEP',
      fullName: 'Sheep Production and Research',
      species: ['Sheep'],
      description: 'Specialized program for sheep breeding and production research',
      startDate: '2010-09-01',
      status: 'Active',
      farms: ['Lower'],
    },
  ]);

  const [breeds] = useState<Breed[]>([
    {
      id: '1',
      name: 'Friesian',
      code: 'FRSN',
      species: 'Cattle',
      origin: 'Netherlands',
      characteristics: 'High milk production, black and white coat',
      avgWeight: '550-650 kg',
      avgMilkYield: '25-30 L/day',
      status: 'Active',
    },
    {
      id: '2',
      name: 'Ayrshire',
      code: 'AYRS',
      species: 'Cattle',
      origin: 'Scotland',
      characteristics: 'Hardy, red and white coat, good milk quality',
      avgWeight: '450-550 kg',
      avgMilkYield: '20-25 L/day',
      status: 'Active',
    },
    {
      id: '3',
      name: 'Jersey',
      code: 'JRSY',
      species: 'Cattle',
      origin: 'Jersey Island',
      characteristics: 'Small frame, high butterfat content, fawn colored',
      avgWeight: '350-450 kg',
      avgMilkYield: '15-20 L/day',
      status: 'Active',
    },
    {
      id: '4',
      name: 'Guernsey',
      code: 'GRNS',
      species: 'Cattle',
      origin: 'Guernsey Island',
      characteristics: 'Golden milk, good butterfat, fawn and white',
      avgWeight: '400-500 kg',
      avgMilkYield: '18-22 L/day',
      status: 'Active',
    },
    {
      id: '5',
      name: 'Sahiwal',
      code: 'SSSS',
      species: 'Cattle',
      origin: 'Pakistan',
      characteristics: 'Heat tolerant, zebu type, reddish-brown',
      avgWeight: '350-450 kg',
      avgMilkYield: '10-15 L/day',
      status: 'Active',
    },
    {
      id: '6',
      name: 'Toggenburg',
      code: 'TOGB',
      species: 'Goat',
      origin: 'Switzerland',
      characteristics: 'Good milk producer, brown with white markings',
      avgWeight: '40-60 kg',
      avgMilkYield: '3-4 L/day',
      status: 'Active',
    },
    {
      id: '7',
      name: 'Saanen',
      code: 'SAAN',
      species: 'Goat',
      origin: 'Switzerland',
      characteristics: 'High milk production, white or cream colored',
      avgWeight: '55-75 kg',
      avgMilkYield: '3.5-5 L/day',
      status: 'Active',
    },
    {
      id: '8',
      name: 'Alpine',
      code: 'ALPN',
      species: 'Goat',
      origin: 'France',
      characteristics: 'Hardy, various colors, good milk production',
      avgWeight: '50-70 kg',
      avgMilkYield: '3-4 L/day',
      status: 'Active',
    },
    {
      id: '9',
      name: 'Dorper',
      code: 'DRPR',
      species: 'Sheep',
      origin: 'South Africa',
      characteristics: 'Meat production, white body with black head',
      avgWeight: '55-95 kg',
      status: 'Active',
    },
    {
      id: '10',
      name: 'Red Maasai',
      code: 'RDMS',
      species: 'Sheep',
      origin: 'Kenya/Tanzania',
      characteristics: 'Indigenous breed, disease resistant, reddish-brown',
      avgWeight: '25-35 kg',
      status: 'Active',
    },
  ]);

  const getSpeciesColor = (species: string) => {
    switch (species) {
      case 'Cattle':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Goat':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Sheep':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-stone-100 text-stone-800 border-stone-200';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'Active'
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-stone-100 text-stone-800 border-stone-200';
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-green-900 mb-2">Farm Administration</h1>
        <p className="text-stone-600">Manage farms, programs, and breed information</p>
      </div>

      <Tabs defaultValue="farms" className="space-y-6">
        <TabsList className="bg-stone-100 p-1">
          <TabsTrigger value="farms" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Building2 className="h-4 w-4 mr-2" />
            Farms
          </TabsTrigger>
          <TabsTrigger value="programs" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <MapPin className="h-4 w-4 mr-2" />
            Programs
          </TabsTrigger>
          <TabsTrigger value="breeds" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Dna className="h-4 w-4 mr-2" />
            Breeds
          </TabsTrigger>
        </TabsList>

        {/* Farms Management */}
        <TabsContent value="farms" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-green-900">Farm Locations</h2>
              <p className="text-stone-600 mt-1">Manage farm locations and contact information</p>
            </div>
            <DockableForm
              trigger={
                <Button className="bg-green-700 hover:bg-green-800">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Farm
                </Button>
              }
              title="Add New Farm"
              description="Add a new farm location to the system."
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="bg-green-700 hover:bg-green-800">Add Farm</Button>
                </div>
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="farmName">Farm Name</Label>
                    <Input id="farmName" placeholder="e.g., North Farm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="farmCode">Farm Code</Label>
                    <Input id="farmCode" placeholder="e.g., NORTH" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" placeholder="Complete address" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" placeholder="e.g., Naivasha" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="county">County</Label>
                    <Select>
                      <SelectTrigger id="county">
                        <SelectValue placeholder="Select county" />
                      </SelectTrigger>
                      <SelectContent>
                        {kenyanCounties.map((county) => (
                          <SelectItem key={county} value={county}>
                            {county}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coordinates">GPS Coordinates</Label>
                  <Input id="coordinates" placeholder="e.g., -0.7167° S, 36.4333° E" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="size">Farm Size</Label>
                    <Input id="size" placeholder="e.g., 50 hectares" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Farm Start Date</Label>
                    <Input id="startDate" type="date" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignedTo">Assigned To</Label>
                  <Select>
                    <SelectTrigger id="assignedTo">
                      <SelectValue placeholder="Select user" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="john">John Kamau</SelectItem>
                      <SelectItem value="sarah">Dr. Sarah Njeri</SelectItem>
                      <SelectItem value="peter">Dr. Peter Omondi</SelectItem>
                      <SelectItem value="jane">Jane Muthoni</SelectItem>
                      <SelectItem value="moses">Moses Kipchoge</SelectItem>
                      <SelectItem value="mary">Mary Wanjiru</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" placeholder="+254 7XX XXX XXX" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="farm@kalro.go.ke" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="farmNotes">Farm Notes</Label>
                  <Textarea id="farmNotes" placeholder="Add any remarks or comments about this farm" rows={3} />
                </div>
              </div>
            </DockableForm>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {farms.map((farm) => (
              <Card key={farm.id} className="border-2">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle>{farm.name}</CardTitle>
                        <Badge variant="outline" className="bg-stone-100">
                          {farm.code}
                        </Badge>
                      </div>
                      <Badge variant="outline" className={getStatusColor(farm.status)}>
                        {farm.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="text-green-700">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2 text-stone-600">
                    <Building2 className="h-4 w-4 mt-1 flex-shrink-0" />
                    <div>
                      <p>{farm.address}</p>
                      <p className="text-sm">{farm.location}, {farm.county} County</p>
                    </div>
                  </div>
                  {farm.coordinates && (
                    <div className="flex items-center gap-2 text-stone-600">
                      <MapPin className="h-4 w-4 flex-shrink-0" />
                      <span className="text-sm">{farm.coordinates}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-stone-200">
                    <div className="mb-2">
                      <span className="text-stone-500 text-xs">Assigned To:</span>
                      <div className="flex items-center gap-2 text-stone-700">
                        <span className="font-medium">{farm.assignedTo}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-stone-600 text-sm">
                      <Phone className="h-3 w-3" />
                      <span>{farm.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-600 text-sm mt-1">
                      <Mail className="h-3 w-3" />
                      <span>{farm.email}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-stone-200 text-stone-600 text-sm space-y-1">
                    <div><span className="font-medium">Size:</span> {farm.size}</div>
                    <div><span className="font-medium">Start Date:</span> {new Date(farm.startDate).toLocaleDateString()}</div>
                    {farm.notes && (
                      <div className="pt-1">
                        <span className="font-medium">Notes:</span>
                        <p className="text-xs text-stone-500 mt-1">{farm.notes}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Programs Management */}
        <TabsContent value="programs" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-green-900">Research Programs</h2>
              <p className="text-stone-600 mt-1">Manage research programs and their associations</p>
            </div>
            <DockableForm
              trigger={
                <Button className="bg-green-700 hover:bg-green-800">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Program
                </Button>
              }
              title="Add New Program"
              description="Create a new research program."
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="bg-green-700 hover:bg-green-800">Add Program</Button>
                </div>
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="programName">Program Name</Label>
                    <Input id="programName" placeholder="e.g., Poultry Research" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="programCode">Program Code</Label>
                    <Input id="programCode" placeholder="e.g., POULTRY" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Program Name</Label>
                  <Input id="fullName" placeholder="Complete program title" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="species">Associated Species</Label>
                  <Input id="species" placeholder="e.g., Cattle, Goat, Sheep" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Program objectives and description" rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input id="startDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </DockableForm>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Program</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Species</TableHead>
                    <TableHead>Farms</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {programs.map((program) => (
                    <TableRow key={program.id}>
                      <TableCell>
                        <div>
                          <p className="text-stone-900">{program.name}</p>
                          <p className="text-stone-500 text-sm">{program.fullName}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-stone-100">
                          {program.code}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {program.species.map((species) => (
                            <Badge key={species} variant="outline" className={getSpeciesColor(species)}>
                              {species}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {program.farms.map((farm) => (
                            <Badge key={farm} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              {farm}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(program.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(program.status)}>
                          {program.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="link" className="text-green-700 p-0">
                            Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Program Details Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {programs.map((program) => (
              <Card key={program.id} className="border-2">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <CardTitle className="mb-2">{program.name}</CardTitle>
                      <p className="text-stone-600">{program.fullName}</p>
                    </div>
                    <Badge variant="outline" className={getStatusColor(program.status)}>
                      {program.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-stone-600">{program.description}</p>
                  <div className="pt-3 border-t border-stone-200">
                    <div className="mb-2">
                      <span className="text-stone-700 font-medium">Species:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {program.species.map((species) => (
                          <Badge key={species} variant="outline" className={getSpeciesColor(species)}>
                            {species}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-stone-700 font-medium">Active Farms:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {program.farms.map((farm) => (
                          <Badge key={farm} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            {farm}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Breeds Management */}
        <TabsContent value="breeds" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-green-900">Breed Management</h2>
              <p className="text-stone-600 mt-1">Manage animal breed information and characteristics</p>
            </div>
            <DockableForm
              trigger={
                <Button className="bg-green-700 hover:bg-green-800">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Breed
                </Button>
              }
              title="Add New Breed"
              description="Add a new animal breed to the database."
              footer={
                <div className="flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button className="bg-green-700 hover:bg-green-800">Add Breed</Button>
                </div>
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="breedName">Breed Name</Label>
                    <Input id="breedName" placeholder="e.g., Friesian" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="breedCode">Breed Code</Label>
                    <Input id="breedCode" placeholder="e.g., FRSN or SSSS" />
                    <p className="text-xs text-stone-500">Unique alphanumeric code for this breed</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="breedSpecies">Species</Label>
                  <Select>
                    <SelectTrigger id="breedSpecies">
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cattle">Cattle</SelectItem>
                      <SelectItem value="Goat">Goat</SelectItem>
                      <SelectItem value="Sheep">Sheep</SelectItem>
                      <SelectItem value="Poultry">Poultry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="origin">Origin/Country</Label>
                  <Input id="origin" placeholder="e.g., Netherlands" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="characteristics">Characteristics</Label>
                  <Textarea id="characteristics" placeholder="Physical and production characteristics" rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="avgWeight">Average Weight</Label>
                    <Input id="avgWeight" placeholder="e.g., 500-600 kg" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="avgMilkYield">Avg. Milk Yield (Optional)</Label>
                    <Input id="avgMilkYield" placeholder="e.g., 20-25 L/day" />
                  </div>
                </div>
              </div>
            </DockableForm>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Breed Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Species</TableHead>
                    <TableHead>Origin</TableHead>
                    <TableHead>Avg. Weight</TableHead>
                    <TableHead>Avg. Milk Yield</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {breeds.map((breed) => (
                    <TableRow key={breed.id}>
                      <TableCell className="text-stone-900">{breed.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-stone-100 text-stone-700 border-stone-200">
                          {breed.code}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getSpeciesColor(breed.species)}>
                          {breed.species}
                        </Badge>
                      </TableCell>
                      <TableCell>{breed.origin}</TableCell>
                      <TableCell>{breed.avgWeight || '-'}</TableCell>
                      <TableCell>{breed.avgMilkYield || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(breed.status)}>
                          {breed.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="link" className="text-green-700 p-0">
                            Edit
                          </Button>
                        </div>
                      </TableCell>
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
