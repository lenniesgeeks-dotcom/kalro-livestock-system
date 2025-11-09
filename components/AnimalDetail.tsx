import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ArrowLeft, Calendar, Weight, Activity, Heart } from 'lucide-react';
import { animals, weightRecords, milkRecords, breedingEvents, pregnancyChecks, healthRecords } from '../lib/data';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import PedigreeCard from './PedigreeCard';
import BreedingRecordCard from './BreedingRecordCard';

interface AnimalDetailProps {
  animalId: string;
  onBack: () => void;
}

export default function AnimalDetail({ animalId, onBack }: AnimalDetailProps) {
  const animal = animals.find(a => a.id === animalId);
  
  if (!animal) {
    return (
      <div className="p-8">
        <p>Animal not found</p>
      </div>
    );
  }

  const animalWeights = weightRecords.filter(w => w.animalId === animalId);
  const animalMilk = milkRecords.filter(m => m.animalId === animalId);
  const animalBreeding = breedingEvents.filter(b => b.animalId === animalId);
  const animalPregnancy = pregnancyChecks.filter(p => p.animalId === animalId);
  const animalHealth = healthRecords.filter(h => h.animalId === animalId);

  const sire = animal.sireId ? animals.find(a => a.id === animal.sireId) : null;
  const dam = animal.damId ? animals.find(a => a.id === animal.damId) : null;

  const getAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const today = new Date();
    const months = (today.getFullYear() - birth.getFullYear()) * 12 + today.getMonth() - birth.getMonth();
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    if (years > 0) {
      return `${years} year${years > 1 ? 's' : ''} ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}`;
    }
    return `${months} month${months !== 1 ? 's' : ''}`;
  };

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

  // Timeline events - combine all events
  const timelineEvents = [
    ...animalHealth.map(h => ({
      date: h.date,
      type: 'Health',
      description: `${h.type}: ${h.condition || h.medication}`,
      color: 'text-red-600'
    })),
    ...animalBreeding.map(b => ({
      date: b.date,
      type: 'Breeding',
      description: `${b.method} breeding with ${b.sireName || 'unknown sire'}`,
      color: 'text-purple-600'
    })),
    ...animalPregnancy.map(p => ({
      date: p.checkDate,
      type: 'Pregnancy Check',
      description: `Result: ${p.result}`,
      color: 'text-blue-600'
    })),
    { date: animal.birthDate, type: 'Birth', description: 'Animal born', color: 'text-green-600' },
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Weight chart data
  const weightChartData = animalWeights.map(w => ({
    date: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: w.weight,
  })).reverse();

  // Milk chart data
  const milkChartData = animalMilk.map(m => ({
    date: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    morning: m.morningYield,
    evening: m.eveningYield,
    total: m.totalYield,
  })).reverse();

  return (
    <div className="p-8">
      <Button variant="ghost" onClick={onBack} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Registry
      </Button>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-green-900 mb-2">{animal.tagNumber}</h1>
            {animal.name && <p className="text-stone-600">{animal.name}</p>}
          </div>
          <div className="flex gap-2">
            <BreedingRecordCard animalId={animal.id} />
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
            />
            <Badge variant="outline" className={getStatusColor(animal.status)}>
              {animal.status}
            </Badge>
            {animal.reproductiveStatus && (
              <Badge variant="outline" className={getStatusColor(animal.reproductiveStatus)}>
                {animal.reproductiveStatus}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="weight">Weight</TabsTrigger>
          {animal.reproductiveStatus === 'Lactating' && <TabsTrigger value="milk">Milk Yield</TabsTrigger>}
          <TabsTrigger value="breeding">Breeding</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Animal ID:</span>
                  <span className="text-stone-900">{animal.tagNumber}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Species:</span>
                  <span className="text-stone-900">{animal.species}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Breed:</span>
                  <span className="text-stone-900">{animal.breed}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Sex:</span>
                  <span className="text-stone-900">{animal.sex}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Birth Date:</span>
                  <span className="text-stone-900">{new Date(animal.birthDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Age:</span>
                  <span className="text-stone-900">{getAge(animal.birthDate)}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Current Weight:</span>
                  <span className="text-stone-900">{animal.currentWeight ? `${animal.currentWeight} kg` : '-'}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Farm & Program Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Farm:</span>
                  <Badge variant="outline" className="bg-stone-100">{animal.farm}</Badge>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Program:</span>
                  <Badge variant="outline">{animal.program}</Badge>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Registration Date:</span>
                  <span className="text-stone-900">{new Date(animal.registrationDate).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Parentage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Sire:</span>
                  <span className="text-stone-900">{sire ? sire.tagNumber : '-'}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Dam:</span>
                  <span className="text-stone-900">{dam ? dam.tagNumber : '-'}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Life Stage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-600">Status:</span>
                  <Badge variant="outline" className={getStatusColor(animal.status)}>
                    {animal.status}
                  </Badge>
                </div>
                {animal.reproductiveStatus && (
                  <div className="flex justify-between border-b border-stone-200 pb-2">
                    <span className="text-stone-600">Reproductive Status:</span>
                    <Badge variant="outline" className={getStatusColor(animal.reproductiveStatus)}>
                      {animal.reproductiveStatus}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Event Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {timelineEvents.map((event, index) => (
                  <div key={index} className="flex gap-4 border-b border-stone-200 pb-4 last:border-0">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <Activity className="h-5 w-5 text-green-700" />
                      </div>
                      {index !== timelineEvents.length - 1 && (
                        <div className="w-0.5 h-full bg-stone-200 mt-2" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className={event.color}>{event.type}</span>
                        <span className="text-stone-500">{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-stone-600">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weight Tab */}
        <TabsContent value="weight">
          <Card>
            <CardHeader>
              <CardTitle>Weight History</CardTitle>
            </CardHeader>
            <CardContent>
              {animalWeights.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={weightChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" stroke="#78716c" />
                    <YAxis stroke="#78716c" label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="weight" stroke="#16a34a" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-stone-500">No weight records available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Milk Yield Tab */}
        {animal.reproductiveStatus === 'Lactating' && (
          <TabsContent value="milk">
            <Card>
              <CardHeader>
                <CardTitle>Milk Production</CardTitle>
              </CardHeader>
              <CardContent>
                {animalMilk.length > 0 ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={milkChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="date" stroke="#78716c" />
                      <YAxis stroke="#78716c" label={{ value: 'Yield (L)', angle: -90, position: 'insideLeft' }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="morning" stroke="#3b82f6" strokeWidth={2} name="Morning" />
                      <Line type="monotone" dataKey="evening" stroke="#8b5cf6" strokeWidth={2} name="Evening" />
                      <Line type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={2} name="Total" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-stone-500">No milk records available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Breeding Tab */}
        <TabsContent value="breeding">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Breeding History</CardTitle>
              </CardHeader>
              <CardContent>
                {animalBreeding.length > 0 ? (
                  <div className="space-y-4">
                    {animalBreeding.map((event) => {
                      const pregnancy = animalPregnancy.find(p => p.breedingEventId === event.id);
                      return (
                        <div key={event.id} className="border border-stone-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-stone-900">{new Date(event.date).toLocaleDateString()}</span>
                            <Badge variant="outline">{event.method}</Badge>
                          </div>
                          <p className="text-stone-600 mb-2">Sire: {event.sireName || 'Unknown'}</p>
                          <p className="text-stone-600 mb-2">Technician: {event.technicianName}</p>
                          {event.notes && <p className="text-stone-500">{event.notes}</p>}
                          {pregnancy && (
                            <div className="mt-3 pt-3 border-t border-stone-200">
                              <div className="flex items-center justify-between">
                                <span className="text-stone-600">Pregnancy Check:</span>
                                <Badge variant="outline" className={getStatusColor(pregnancy.result)}>
                                  {pregnancy.result}
                                </Badge>
                              </div>
                              {pregnancy.expectedDueDate && (
                                <p className="text-stone-500 mt-1">Due: {new Date(pregnancy.expectedDueDate).toLocaleDateString()}</p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-stone-500">No breeding records available</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
