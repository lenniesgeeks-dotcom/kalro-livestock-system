import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Search, Grid, List, Users, TrendingUp, Activity, Heart } from 'lucide-react';
import { animals, type Farm, type Program, type Species } from '../lib/data';
import AddAnimalForm from './AddAnimalForm';
import ExportData from './ExportData';
import PedigreeCard from './PedigreeCard';

interface AnimalRegistryProps {
  onViewAnimal: (animalId: string) => void;
}

export default function AnimalRegistry({ onViewAnimal }: AnimalRegistryProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [farmFilter, setFarmFilter] = useState<Farm | 'all'>('all');
  const [programFilter, setProgramFilter] = useState<Program | 'all'>('all');
  const [speciesFilter, setSpeciesFilter] = useState<Species | 'all'>('all');

  const filteredAnimals = animals.filter((animal) => {
    const matchesSearch = 
      animal.tagNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animal.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFarm = farmFilter === 'all' || animal.farm === farmFilter;
    const matchesProgram = programFilter === 'all' || animal.program === programFilter;
    const matchesSpecies = speciesFilter === 'all' || animal.species === speciesFilter;
    
    return matchesSearch && matchesFarm && matchesProgram && matchesSpecies;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Pregnant': 'bg-purple-100 text-purple-800 border-purple-200',
      'Lactating': 'bg-blue-100 text-blue-800 border-blue-200',
      'Cow': 'bg-green-100 text-green-800 border-green-200',
      'Bull': 'bg-stone-600 text-white border-stone-700',
      'Heifer': 'bg-pink-100 text-pink-800 border-pink-200',
      'Calf': 'bg-amber-100 text-amber-800 border-amber-200',
      'Doe': 'bg-green-100 text-green-800 border-green-200',
      'Buck': 'bg-stone-600 text-white border-stone-700',
      'Kid': 'bg-amber-100 text-amber-800 border-amber-200',
    };
    return colors[status] || 'bg-stone-100 text-stone-800 border-stone-200';
  };

  // Calculate KPIs
  const totalAnimals = filteredAnimals.length;
  const activeAnimals = filteredAnimals.filter(a => a.status !== 'Sold' && a.status !== 'Deceased').length;
  const pregnant = filteredAnimals.filter(a => a.status === 'Pregnant').length;
  const newBirths = 15; // Mock data - would come from actual birth records

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-green-900 mb-2">Animal Registry</h1>
          <p className="text-stone-600">Complete livestock inventory and management</p>
        </div>
        <div className="flex gap-2">
          <ExportData moduleName="Animal Registry" filename="animal_registry" data={filteredAnimals} />
          <AddAnimalForm />
        </div>
      </div>

      {/* Species Quick Filter */}
      <Card className="mb-6 border-l-4 border-l-green-600">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-700" />
              <Label className="text-base">View Species:</Label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={speciesFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSpeciesFilter('all')}
                className={speciesFilter === 'all' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                All Species
              </Button>
              <Button
                variant={speciesFilter === 'Cattle' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSpeciesFilter('Cattle')}
                className={speciesFilter === 'Cattle' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                🐄 Cattle
              </Button>
              <Button
                variant={speciesFilter === 'Goat' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSpeciesFilter('Goat')}
                className={speciesFilter === 'Goat' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                🐐 Goat
              </Button>
              <Button
                variant={speciesFilter === 'Sheep' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSpeciesFilter('Sheep')}
                className={speciesFilter === 'Sheep' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                🐑 Sheep
              </Button>
              <Button
                variant={speciesFilter === 'Poultry' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSpeciesFilter('Poultry')}
                className={speciesFilter === 'Poultry' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                🐔 Poultry
              </Button>
            </div>
            {speciesFilter !== 'all' && (
              <div className="text-sm text-stone-600 ml-auto">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  {speciesFilter === 'Cattle' && 'Programs: NSS, DCRS'}
                  {speciesFilter === 'Goat' && 'Program: SRRP'}
                  {speciesFilter === 'Sheep' && 'Program: SHEEP'}
                  {speciesFilter === 'Poultry' && 'Programs: NSS, DCRS, SRRP'}
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* KPI Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Total Animals
              <Users className="h-4 w-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              {totalAnimals}
            </div>
            <p className="text-xs text-stone-500">{activeAnimals} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Pregnant Animals
              <Heart className="h-4 w-4 text-pink-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              {pregnant}
            </div>
            <p className="text-xs text-stone-500">Expected deliveries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              New Births
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              {newBirths}
            </div>
            <p className="text-xs text-stone-500">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Avg Herd Health
              <Activity className="h-4 w-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-stone-900">
              94%
            </div>
            <p className="text-xs text-stone-500">Health score</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
              <Input
                placeholder="Search by tag or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={farmFilter} onValueChange={(value) => setFarmFilter(value as Farm | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="All Farms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Farms</SelectItem>
                <SelectItem value="Main">Main</SelectItem>
                <SelectItem value="Top">Top</SelectItem>
                <SelectItem value="Lower">Lower</SelectItem>
                <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
              </SelectContent>
            </Select>
            <Select value={programFilter} onValueChange={(value) => setProgramFilter(value as Program | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="All Programs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                <SelectItem value="NSS">NSS</SelectItem>
                <SelectItem value="DCRS">DCRS</SelectItem>
                <SelectItem value="SRRP">SRRP</SelectItem>
                <SelectItem value="SHEEP">SHEEP</SelectItem>
              </SelectContent>
            </Select>
            <Select value={speciesFilter} onValueChange={(value) => setSpeciesFilter(value as Species | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="All Species" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Species</SelectItem>
                <SelectItem value="Cattle">Cattle</SelectItem>
                <SelectItem value="Goat">Goat</SelectItem>
                <SelectItem value="Sheep">Sheep</SelectItem>
                <SelectItem value="Poultry">Poultry</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('table')}
                className={viewMode === 'table' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('grid')}
                className={viewMode === 'grid' ? 'bg-green-700 hover:bg-green-800' : ''}
              >
                <Grid className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table View */}
      {viewMode === 'table' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tag Number</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Species</TableHead>
                  <TableHead>Breed</TableHead>
                  <TableHead>Sex</TableHead>
                  <TableHead>Farm</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAnimals.map((animal) => (
                  <TableRow key={animal.id}>
                    <TableCell>{animal.tagNumber}</TableCell>
                    <TableCell>{animal.name || '-'}</TableCell>
                    <TableCell>{animal.species}</TableCell>
                    <TableCell>{animal.breed}</TableCell>
                    <TableCell>{animal.sex}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-stone-100">
                        {animal.farm}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{animal.program}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(animal.status)}>
                        {animal.status}
                      </Badge>
                      {animal.reproductiveStatus && (
                        <Badge variant="outline" className={`ml-1 ${getStatusColor(animal.reproductiveStatus)}`}>
                          {animal.reproductiveStatus}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="link"
                          className="text-green-700 p-0"
                          onClick={() => onViewAnimal(animal.id)}
                        >
                          View Details
                        </Button>
                        <PedigreeCard
                          animalId={animal.id}
                          animalName={animal.name || animal.tagNumber}
                          tagNumber={animal.tagNumber}
                          sex={animal.sex}
                          birthDate={animal.birthDate}
                          breed={animal.breed}
                          damId={animal.damId}
                          damName={animal.damId ? animals.find(a => a.id === animal.damId)?.name : undefined}
                          sireId={animal.sireId}
                          sireName={animal.sireId ? animals.find(a => a.id === animal.sireId)?.name : undefined}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnimals.map((animal) => (
            <Card key={animal.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="cursor-pointer" onClick={() => onViewAnimal(animal.id)}>
                    <CardTitle className="text-green-900">{animal.tagNumber}</CardTitle>
                    {animal.name && <p className="text-stone-600 mt-1">{animal.name}</p>}
                  </div>
                  <Badge variant="outline" className={getStatusColor(animal.status)}>
                    {animal.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-stone-600">Species:</span>
                    <span className="text-stone-900">{animal.species}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Breed:</span>
                    <span className="text-stone-900">{animal.breed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Sex:</span>
                    <span className="text-stone-900">{animal.sex}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Farm:</span>
                    <Badge variant="outline" className="bg-stone-100">{animal.farm}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Program:</span>
                    <Badge variant="outline">{animal.program}</Badge>
                  </div>
                  {animal.reproductiveStatus && (
                    <div className="pt-2 border-t border-stone-200">
                      <Badge variant="outline" className={getStatusColor(animal.reproductiveStatus)}>
                        {animal.reproductiveStatus}
                      </Badge>
                    </div>
                  )}
                  <div className="pt-3 border-t border-stone-200 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewAnimal(animal.id);
                      }}
                    >
                      View Details
                    </Button>
                    <div onClick={(e) => e.stopPropagation()}>
                      <PedigreeCard
                        animalId={animal.id}
                        animalName={animal.name || animal.tagNumber}
                        tagNumber={animal.tagNumber}
                        sex={animal.sex}
                        birthDate={animal.birthDate}
                        breed={animal.breed}
                        damId={animal.damId}
                        damName={animal.damId ? animals.find(a => a.id === animal.damId)?.name : undefined}
                        sireId={animal.sireId}
                        sireName={animal.sireId ? animals.find(a => a.id === animal.sireId)?.name : undefined}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
