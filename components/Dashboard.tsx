import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { AlertCircle, Users, Heart, Milk, Beef, Mountain, Egg, TrendingUp, Activity, Droplet } from 'lucide-react';
import { animals, milkRecords, healthRecords, pregnancyChecks, poultryFlocks, eggProductionRecords } from '../lib/data';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

interface DashboardProps {
  onViewAnimal: (animalId: string) => void;
}

export default function Dashboard({ onViewAnimal }: DashboardProps) {
  const COLORS = ['#16a34a', '#84cc16', '#eab308', '#f97316', '#ef4444', '#8b5cf6', '#06b6d4'];

  // Helper function to calculate metrics for specific species
  const getSpeciesMetrics = (speciesFilter?: string) => {
    const filteredAnimals = speciesFilter 
      ? animals.filter(a => a.species === speciesFilter)
      : animals;

    const totalAnimals = filteredAnimals.length;
    const totalCattle = filteredAnimals.filter(a => a.species === 'Cattle').length;
    const totalGoats = filteredAnimals.filter(a => a.species === 'Goat').length;
    const totalSheep = filteredAnimals.filter(a => a.species === 'Sheep').length;
    
    // Births this month
    const birthsThisMonth = filteredAnimals.filter(a => {
      const birthDate = new Date(a.birthDate);
      return birthDate.getMonth() === 9 && birthDate.getFullYear() === 2024;
    }).length;

    // Get relevant milk records
    const relevantAnimalIds = filteredAnimals.map(a => a.id);
    const todaysMilk = milkRecords
      .filter(r => r.date === '2024-10-28' && relevantAnimalIds.includes(r.animalId))
      .reduce((sum, r) => sum + r.totalYield, 0);

    // Health alerts
    const activeWithdrawals = healthRecords.filter(h => {
      if (!h.withdrawalPeriod || !relevantAnimalIds.includes(h.animalId)) return false;
      const withdrawalEnd = new Date(h.date);
      withdrawalEnd.setDate(withdrawalEnd.getDate() + h.withdrawalPeriod);
      return withdrawalEnd > new Date();
    });

    // Animals by farm
    const animalsByFarm = filteredAnimals.reduce((acc, animal) => {
      acc[animal.farm] = (acc[animal.farm] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const farmData = Object.entries(animalsByFarm).map(([farm, count]) => ({
      farm,
      count,
    }));

    // Status breakdown
    const statusCounts = filteredAnimals.reduce((acc, animal) => {
      acc[animal.status] = (acc[animal.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const statusData = Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count,
    }));

    // Program distribution
    const programCounts = filteredAnimals.reduce((acc, animal) => {
      acc[animal.program] = (acc[animal.program] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const programData = Object.entries(programCounts).map(([program, count]) => ({
      program,
      count,
    }));

    // Upcoming tasks
    const upcomingPregnancyChecks = pregnancyChecks.filter(p => {
      if (!p.expectedDueDate || !relevantAnimalIds.includes(p.animalId)) return false;
      const dueDate = new Date(p.expectedDueDate);
      const today = new Date();
      const daysUntilDue = Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilDue > 0 && daysUntilDue <= 60;
    });

    return {
      totalAnimals,
      totalCattle,
      totalGoats,
      totalSheep,
      birthsThisMonth,
      todaysMilk,
      activeWithdrawals,
      farmData,
      statusData,
      programData,
      upcomingPregnancyChecks,
    };
  };

  const renderPoultryDashboard = () => {
    // Calculate poultry-specific metrics
    const totalFlocks = poultryFlocks.length;
    const activeFlocks = poultryFlocks.filter(f => f.status === 'Active').length;
    const totalBirds = poultryFlocks.reduce((sum, f) => sum + f.currentCount, 0);
    const layerBirds = poultryFlocks.filter(f => f.type === 'Layers').reduce((sum, f) => sum + f.currentCount, 0);
    const broilerBirds = poultryFlocks.filter(f => f.type === 'Broilers').reduce((sum, f) => sum + f.currentCount, 0);

    // Total mortality (initial - current)
    const totalMortality = poultryFlocks.reduce((sum, f) => sum + (f.initialCount - f.currentCount), 0);
    const mortalityRate = poultryFlocks.reduce((sum, f) => sum + f.initialCount, 0) > 0
      ? (totalMortality / poultryFlocks.reduce((sum, f) => sum + f.initialCount, 0)) * 100
      : 0;

    // Today's egg production (Nov 8, 2024)
    const todaysEggs = eggProductionRecords
      .filter(r => r.date === '2024-11-08')
      .reduce((sum, r) => sum + r.eggsCollected, 0);

    // Average laying percentage for today
    const todaysLayerRecords = eggProductionRecords.filter(r => r.date === '2024-11-08');
    const avgLayingPercentage = todaysLayerRecords.length > 0
      ? (todaysLayerRecords.reduce((sum, r) => sum + (r.eggsCollected / r.totalBirds * 100), 0) / todaysLayerRecords.length)
      : 0;

    // Feed consumption today
    const todaysFeedConsumption = eggProductionRecords
      .filter(r => r.date === '2024-11-08')
      .reduce((sum, r) => sum + r.feedConsumed, 0);

    // Flocks by type
    const flocksByType = poultryFlocks.reduce((acc, flock) => {
      acc[flock.type] = (acc[flock.type] || 0) + flock.currentCount;
      return acc;
    }, {} as Record<string, number>);

    const typeData = Object.entries(flocksByType).map(([type, count]) => ({
      name: type,
      value: count,
    }));

    // Flocks by farm
    const flocksByFarm = poultryFlocks.reduce((acc, flock) => {
      acc[flock.farm] = (acc[flock.farm] || 0) + flock.currentCount;
      return acc;
    }, {} as Record<string, number>);

    const farmData = Object.entries(flocksByFarm).map(([farm, count]) => ({
      farm,
      count,
    }));

    // Egg production trend (last 7 days)
    const last7Days = ['2024-11-02', '2024-11-03', '2024-11-04', '2024-11-05', '2024-11-06', '2024-11-07', '2024-11-08'];
    const eggTrendData = last7Days.map(date => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      eggs: eggProductionRecords.filter(r => r.date === date).reduce((sum, r) => sum + r.eggsCollected, 0),
      cracked: eggProductionRecords.filter(r => r.date === date).reduce((sum, r) => sum + r.crackedEggs, 0),
    }));

    // Feed consumption per bird
    const avgFeedPerBird = totalBirds > 0 ? (todaysFeedConsumption / totalBirds) * 1000 : 0; // in grams

    return (
      <div>
        <div className="mb-6">
          <h2 className="text-green-900">Poultry Dashboard</h2>
          <p className="text-stone-600">Egg production, flock management, and performance metrics</p>
        </div>

        {/* KPI Cards - Poultry Specific */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Total Birds</CardTitle>
              <Users className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-blue-700 mb-1">{totalBirds.toLocaleString()}</div>
              <p className="text-stone-500">{activeFlocks} active flocks</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Eggs Today</CardTitle>
              <Egg className="h-5 w-5 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-amber-700 mb-1">{todaysEggs.toLocaleString()}</div>
              <p className="text-stone-500">{avgLayingPercentage.toFixed(1)}% laying rate</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Feed Consumed</CardTitle>
              <Activity className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-green-700 mb-1">{todaysFeedConsumption.toFixed(1)}</div>
              <p className="text-stone-500">{avgFeedPerBird.toFixed(0)}g per bird</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Mortality Rate</CardTitle>
              <AlertCircle className="h-5 w-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-red-700 mb-1">{mortalityRate.toFixed(2)}%</div>
              <p className="text-stone-500">{totalMortality} birds total</p>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-stone-600">Layers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-green-700 mb-1">{layerBirds.toLocaleString()}</div>
              <p className="text-stone-500 text-sm">In {poultryFlocks.filter(f => f.type === 'Layers').length} flocks</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-stone-600">Broilers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-blue-700 mb-1">{broilerBirds.toLocaleString()}</div>
              <p className="text-stone-500 text-sm">In {poultryFlocks.filter(f => f.type === 'Broilers').length} flocks</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-stone-600">Houses Occupied</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-purple-700 mb-1">{new Set(poultryFlocks.map(f => f.houseNumber)).size}</div>
              <p className="text-stone-500 text-sm">Across {new Set(poultryFlocks.map(f => f.farm)).size} farms</p>
            </CardContent>
          </Card>
        </div>

        {/* Egg Production Trend */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Egg Production Trend (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={eggTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="date" stroke="#78716c" />
                  <YAxis stroke="#78716c" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="eggs" stroke="#f59e0b" strokeWidth={2} name="Eggs Collected" />
                  <Line type="monotone" dataKey="cracked" stroke="#ef4444" strokeWidth={2} name="Cracked Eggs" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Birds by Farm</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={farmData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="farm" stroke="#78716c" />
                  <YAxis stroke="#78716c" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Flock Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Flock Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Flocks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {poultryFlocks.filter(f => f.status === 'Active').map((flock) => {
                  const survivalRate = ((flock.currentCount / flock.initialCount) * 100).toFixed(1);
                  const isLayer = flock.type === 'Layers';
                  const todayProduction = eggProductionRecords.find(
                    r => r.flockId === flock.id && r.date === '2024-11-08'
                  );
                  const layingPercentage = todayProduction
                    ? ((todayProduction.eggsCollected / todayProduction.totalBirds) * 100).toFixed(1)
                    : '0';

                  return (
                    <div key={flock.id} className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{flock.name}</span>
                            <Badge variant="outline" className={
                              flock.type === 'Layers' 
                                ? 'bg-amber-100 text-amber-800 border-amber-200'
                                : 'bg-blue-100 text-blue-800 border-blue-200'
                            }>
                              {flock.type}
                            </Badge>
                          </div>
                          <div className="text-xs text-stone-500 mt-1">
                            {flock.breed} • {flock.houseNumber} • {flock.farm} Farm
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">{flock.currentCount} birds</div>
                          <div className="text-xs text-stone-500">{survivalRate}% survival</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs mt-2 pt-2 border-t border-stone-300">
                        <div>
                          <span className="text-stone-600">Age:</span>
                          <div className="text-stone-900">{flock.ageInWeeks} weeks</div>
                        </div>
                        {isLayer && todayProduction && (
                          <>
                            <div>
                              <span className="text-stone-600">Today's Eggs:</span>
                              <div className="text-amber-700">{todayProduction.eggsCollected}</div>
                            </div>
                            <div>
                              <span className="text-stone-600">Laying %:</span>
                              <div className="text-green-700">{layingPercentage}%</div>
                            </div>
                          </>
                        )}
                        {!isLayer && (
                          <>
                            <div>
                              <span className="text-stone-600">Harvest:</span>
                              <div className="text-blue-700">
                                {flock.expectedHarvestDate ? new Date(flock.expectedHarvestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'TBD'}
                              </div>
                            </div>
                            <div>
                              <span className="text-stone-600">Days Left:</span>
                              <div className="text-stone-900">
                                {flock.expectedHarvestDate 
                                  ? Math.max(0, Math.floor((new Date(flock.expectedHarvestDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
                                  : 'N/A'
                                }
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Today's Production Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {eggProductionRecords
                  .filter(r => r.date === '2024-11-08')
                  .map((record) => {
                    const layingPercentage = ((record.eggsCollected / record.totalBirds) * 100).toFixed(1);
                    const goodEggs = record.eggsCollected - record.crackedEggs - record.dirtyEggs;
                    const goodEggPercentage = ((goodEggs / record.eggsCollected) * 100).toFixed(1);

                    return (
                      <div key={record.id} className="p-3 bg-stone-50 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <div className="font-medium">{record.flockName}</div>
                            <div className="text-xs text-stone-500">{record.totalBirds} birds</div>
                          </div>
                          <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                            {layingPercentage}% laying
                          </Badge>
                        </div>
                        <div className="grid grid-cols-4 gap-3 text-xs">
                          <div>
                            <span className="text-stone-600">Total:</span>
                            <div className="text-lg text-amber-700">{record.eggsCollected}</div>
                          </div>
                          <div>
                            <span className="text-stone-600">Good:</span>
                            <div className="text-lg text-green-700">{goodEggs}</div>
                          </div>
                          <div>
                            <span className="text-stone-600">Cracked:</span>
                            <div className="text-lg text-red-700">{record.crackedEggs}</div>
                          </div>
                          <div>
                            <span className="text-stone-600">Dirty:</span>
                            <div className="text-lg text-stone-700">{record.dirtyEggs}</div>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t border-stone-300 grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-stone-600">Feed:</span>
                            <span className="ml-1 text-stone-900">{record.feedConsumed} kg</span>
                          </div>
                          {record.mortalityCount > 0 && (
                            <div>
                              <span className="text-stone-600">Mortality:</span>
                              <span className="ml-1 text-red-700">{record.mortalityCount}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderDashboardContent = (speciesFilter?: string, title?: string) => {
    const metrics = getSpeciesMetrics(speciesFilter);

    return (
      <div>
        {title && (
          <div className="mb-6">
            <h2 className="text-green-900">{title}</h2>
            <p className="text-stone-600">
              {speciesFilter ? `Metrics specific to ${speciesFilter}` : 'All species and programs'}
            </p>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Total Animals</CardTitle>
              <Users className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-green-900 mb-1">{metrics.totalAnimals}</div>
              <p className="text-stone-500">
                {!speciesFilter && `${metrics.totalCattle} Cattle, ${metrics.totalGoats} Goats`}
                {speciesFilter === 'Cattle' && 'Dairy & beef cattle'}
                {speciesFilter === 'Goat' && 'All goat breeds'}
                {speciesFilter === 'Sheep' && 'All sheep breeds'}
                {speciesFilter === 'Poultry' && 'All poultry types'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Births This Month</CardTitle>
              <Heart className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-green-900 mb-1">{metrics.birthsThisMonth}</div>
              <p className="text-stone-500">October 2024</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Milk Yield Today</CardTitle>
              <Milk className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-green-900 mb-1">{metrics.todaysMilk.toFixed(1)} L</div>
              <p className="text-stone-500">Oct 28, 2024</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-stone-600">Health Alerts</CardTitle>
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-green-900 mb-1">{metrics.activeWithdrawals.length}</div>
              <p className="text-stone-500">Active withdrawals</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Animals by Farm</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={metrics.farmData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="farm" stroke="#78716c" />
                  <YAxis stroke="#78716c" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{speciesFilter ? 'Status Distribution' : 'Status Distribution'}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={metrics.statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => entry.name}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {metrics.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Program Distribution (for All view) */}
        {!speciesFilter && (
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Program Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={metrics.programData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="program" stroke="#78716c" />
                    <YAxis stroke="#78716c" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#84cc16" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tasks and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.upcomingPregnancyChecks.map((check) => {
                  const animal = animals.find(a => a.id === check.animalId);
                  if (!animal) return null;
                  const daysUntilDue = Math.floor(
                    (new Date(check.expectedDueDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div key={check.id} className="flex items-center justify-between border-b border-stone-200 pb-3 last:border-0">
                      <div>
                        <p className="text-stone-900">Pregnancy Check - {animal.tagNumber}</p>
                        <p className="text-stone-500">Due in {daysUntilDue} days</p>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {animal.farm}
                      </Badge>
                    </div>
                  );
                })}
                {metrics.upcomingPregnancyChecks.length === 0 && (
                  <p className="text-stone-500">No upcoming tasks</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {metrics.activeWithdrawals.map((record) => {
                  const animal = animals.find(a => a.id === record.animalId);
                  if (!animal) return null;
                  const withdrawalEnd = new Date(record.date);
                  withdrawalEnd.setDate(withdrawalEnd.getDate() + record.withdrawalPeriod!);
                  return (
                    <Alert key={record.id} className="border-amber-200 bg-amber-50">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-amber-900">
                        <span>Milk withdrawal for {animal.tagNumber}</span>
                        <span className="text-amber-700"> - Until {withdrawalEnd.toLocaleDateString()}</span>
                      </AlertDescription>
                    </Alert>
                  );
                })}
                {metrics.activeWithdrawals.length === 0 && (
                  <p className="text-stone-500">No active alerts</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-green-900 mb-2">Dashboard</h1>
        <p className="text-stone-600">Overview of all farms and programs</p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="bg-stone-100 p-1">
          <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Users className="h-4 w-4 mr-2" />
            All
          </TabsTrigger>
          <TabsTrigger value="cattle" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Beef className="h-4 w-4 mr-2" />
            Cattle
          </TabsTrigger>
          <TabsTrigger value="goat" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Mountain className="h-4 w-4 mr-2" />
            Goat
          </TabsTrigger>
          <TabsTrigger value="sheep" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Mountain className="h-4 w-4 mr-2" />
            Sheep
          </TabsTrigger>
          <TabsTrigger value="poultry" className="data-[state=active]:bg-white data-[state=active]:text-green-900">
            <Egg className="h-4 w-4 mr-2" />
            Poultry
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {renderDashboardContent()}
        </TabsContent>

        <TabsContent value="cattle">
          {renderDashboardContent('Cattle', 'Cattle Dashboard')}
        </TabsContent>

        <TabsContent value="goat">
          {renderDashboardContent('Goat', 'Goat Dashboard (SRRP)')}
        </TabsContent>

        <TabsContent value="sheep">
          {renderDashboardContent('Sheep', 'Sheep Dashboard')}
          {animals.filter(a => a.species === 'Sheep').length === 0 && (
            <div className="text-center py-12">
              <Mountain className="h-12 w-12 mx-auto text-stone-300 mb-4" />
              <p className="text-stone-500">No sheep data available yet</p>
              <p className="text-stone-400 text-sm mt-2">Add sheep to the animal registry to see metrics here</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="poultry">
          {renderPoultryDashboard()}
        </TabsContent>
      </Tabs>
    </div>
  );
}
