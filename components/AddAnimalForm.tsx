import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent } from './ui/card';
import { Plus, Upload } from 'lucide-react';
import { animals } from '../lib/data';
import DockableForm from './DockableForm';

interface AddAnimalFormProps {
  trigger?: React.ReactNode;
}

export default function AddAnimalForm({ trigger }: AddAnimalFormProps) {
  const [currentTab, setCurrentTab] = useState('basic');
  const [selectedSpecies, setSelectedSpecies] = useState<'Cattle' | 'Goat' | 'Sheep' | 'Poultry'>('Cattle');

  // Get potential dams and sires (females and males from animals list)
  const potentialDams = animals.filter(a => a.sex === 'Female');
  const potentialSires = animals.filter(a => a.sex === 'Male');

  // Breed options by species
  const breedsBySpecies = {
    Cattle: [
      { value: 'FRSN', label: 'FRSN - Friesian' },
      { value: 'AYRS', label: 'AYRS - Ayrshire' },
      { value: 'JRSY', label: 'JRSY - Jersey' },
      { value: 'GRNS', label: 'GRNS - Guernsey' },
      { value: 'SSSS', label: 'SSSS - Sahiwal' },
      { value: 'BRAN', label: 'BRAN - Boran' },
      { value: 'ANKL', label: 'ANKL - Ankole' },
    ],
    Goat: [
      { value: 'TOGB', label: 'TOGB - Toggenburg' },
      { value: 'SAAN', label: 'SAAN - Saanen' },
      { value: 'ALPN', label: 'ALPN - Alpine' },
      { value: 'GALA', label: 'GALA - Galla' },
      { value: 'SMEJ', label: 'SMEJ - Small East African' },
    ],
    Sheep: [
      { value: 'DRPR', label: 'DRPR - Dorper' },
      { value: 'RDMS', label: 'RDMS - Red Maasai' },
      { value: 'MERINO', label: 'MERINO - Merino' },
      { value: 'BLKH', label: 'BLKH - Blackhead Persian' },
    ],
    Poultry: [
      { value: 'RIR', label: 'RIR - Rhode Island Red' },
      { value: 'LGHM', label: 'LGHM - Leghorn' },
      { value: 'COBB', label: 'COBB - Cobb 500' },
      { value: 'ROSS', label: 'ROSS - Ross 308' },
      { value: 'KURO', label: 'KURO - Kuroiler' },
    ],
  };

  // Programs by species
  const programsBySpecies = {
    Cattle: [
      { value: 'NSS', label: 'NSS - National Sahiwal Stud' },
      { value: 'DCRS', label: 'DCRS - Dairy Cattle Research Station' },
    ],
    Goat: [
      { value: 'SRRP', label: 'SRRP - Small Ruminant Research Program' },
    ],
    Sheep: [
      { value: 'SHEEP', label: 'SHEEP - Sheep Production and Research' },
    ],
    Poultry: [
      { value: 'NSS', label: 'NSS - National Sahiwal Stud' },
      { value: 'DCRS', label: 'DCRS - Dairy Cattle Research Station' },
      { value: 'SRRP', label: 'SRRP - Small Ruminant Research Program' },
    ],
  };

  const tabs = [
    { id: 'basic', label: 'Basic Information' },
    { id: 'family', label: 'Family & Genetics' },
    { id: 'growth', label: 'Growth & Reproduction' },
    { id: 'origin', label: 'Origin & Exit' },
    { id: 'reporting', label: 'Reporting' },
  ];

  return (
    <DockableForm
      trigger={
        trigger || (
          <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Animal
          </Button>
        )
      }
      title="Add New Animal"
      description="Register a new animal in the system with complete information."
      footer={
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="text-sm text-stone-500">
            Step {tabs.findIndex(t => t.id === currentTab) + 1} of {tabs.length}
          </div>
          <div className="flex gap-2">
            {tabs.findIndex(t => t.id === currentTab) > 0 && (
              <Button 
                variant="outline"
                onClick={() => {
                  const currentIndex = tabs.findIndex(t => t.id === currentTab);
                  if (currentIndex > 0) {
                    setCurrentTab(tabs[currentIndex - 1].id);
                  }
                }}
              >
                Back
              </Button>
            )}
            {currentTab !== 'reporting' ? (
              <Button 
                className="text-white hover:opacity-90"
                style={{ backgroundColor: '#00a652' }}
                onClick={() => {
                  const currentIndex = tabs.findIndex(t => t.id === currentTab);
                  if (currentIndex < tabs.length - 1) {
                    setCurrentTab(tabs[currentIndex + 1].id);
                  }
                }}
              >
                Next
              </Button>
            ) : (
              <Button className="text-white hover:opacity-90" style={{ backgroundColor: '#00a652' }}>
                Register Animal
              </Button>
            )}
          </div>
        </div>
      }
    >
      {/* Vertical Tab Navigation - All Tabs Visible */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-64 flex-shrink-0">
          <nav className="space-y-1 lg:sticky lg:top-0">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  currentTab === tab.id
                    ? 'text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
                style={currentTab === tab.id ? { backgroundColor: '#00a652' } : undefined}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    currentTab === tab.id
                      ? 'bg-white'
                      : 'bg-stone-300 text-stone-600'
                  }`}
                  style={currentTab === tab.id ? { color: '#00a652' } : undefined}>
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium">{tab.label}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Form Content */}
        <div className="flex-1 min-w-0">
          {/* Tab 1: Basic Information */}
          {currentTab === 'basic' && (
            <Card>
              <CardContent className="pt-6 pb-0">
                <div className="max-h-[calc(100vh-300px)] overflow-y-auto pr-2 pb-6 space-y-4">
                  <h3 className="text-green-900 mb-4">Basic Information</h3>
                  
                  {/* Species Selector - Primary Selection */}
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
                    <Label htmlFor="species" className="text-base mb-3 block">
                      Species <span className="text-red-600">*</span>
                    </Label>
                    <Select value={selectedSpecies} onValueChange={(value) => setSelectedSpecies(value as any)}>
                      <SelectTrigger id="species" className="bg-white">
                        <SelectValue placeholder="Select species" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cattle">Cattle</SelectItem>
                        <SelectItem value="Goat">Goat</SelectItem>
                        <SelectItem value="Sheep">Sheep</SelectItem>
                        <SelectItem value="Poultry">Poultry</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-green-700 mt-2">
                      {selectedSpecies === 'Cattle' && '📋 Programs: NSS, DCRS'}
                      {selectedSpecies === 'Goat' && '📋 Program: SRRP'}
                      {selectedSpecies === 'Sheep' && '📋 Program: SHEEP'}
                      {selectedSpecies === 'Poultry' && '📋 Programs: NSS, DCRS, SRRP'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="animalName">Animal Name</Label>
                      <Input id="animalName" placeholder="e.g., Bella" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sex">Sex</Label>
                      <Select>
                        <SelectTrigger id="sex">
                          <SelectValue placeholder="Select sex" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="birthDate">Birth Date</Label>
                      <Input id="birthDate" type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="breed">
                        Breed <span className="text-xs text-stone-500">({selectedSpecies} breeds only)</span>
                      </Label>
                      <Select>
                        <SelectTrigger id="breed">
                          <SelectValue placeholder="Select breed" />
                        </SelectTrigger>
                        <SelectContent>
                          {breedsBySpecies[selectedSpecies].map((breed) => (
                            <SelectItem key={breed.value} value={breed.value}>
                              {breed.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="earTagId">Ear Tag ID</Label>
                      <Input id="earTagId" placeholder="e.g., NSS-24-001" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="partTagged">Part Tagged</Label>
                      <Select>
                        <SelectTrigger id="partTagged">
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Left Ear">Left Ear</SelectItem>
                          <SelectItem value="Right Ear">Right Ear</SelectItem>
                          <SelectItem value="Both Ears">Both Ears</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="brandNo">Brand No / Tattoo</Label>
                      <Input id="brandNo" placeholder="e.g., BR-2024-123" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="partTattooed">Part Tattooed</Label>
                      <Select>
                        <SelectTrigger id="partTattooed">
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Left Ear">Left Ear</SelectItem>
                          <SelectItem value="Right Ear">Right Ear</SelectItem>
                          <SelectItem value="Flank">Flank</SelectItem>
                          <SelectItem value="None">None</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tattooingDate">Tattooing Date</Label>
                    <Input id="tattooingDate" type="date" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="colourMarkings">Colour and Markings</Label>
                    <Textarea 
                      id="colourMarkings" 
                      placeholder="Describe the animal's color and distinctive markings"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="photo">Photo Upload</Label>
                    <div className="border-2 border-dashed border-stone-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors cursor-pointer">
                      <Upload className="h-8 w-8 mx-auto text-stone-400 mb-2" />
                      <p className="text-sm text-stone-600">Click to upload or drag and drop</p>
                      <p className="text-xs text-stone-500 mt-1">PNG, JPG up to 10MB</p>
                      <Input id="photo" type="file" className="hidden" accept="image/*" />
                    </div>
                  </div>
                </div>

                {/* Sticky Action Buttons */}
                <div className="sticky bottom-0 bg-white border-t border-stone-200 pt-4 pb-4 mt-4 flex justify-end gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      // Close form or reset
                      setCurrentTab('basic');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="text-white hover:opacity-90"
                    style={{ backgroundColor: '#00a652' }}
                    onClick={() => {
                      setCurrentTab('family');
                    }}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tab 2: Family & Genetics */}
          {currentTab === 'family' && (
            <Card>
              <CardContent className="pt-6 pb-0">
                <div className="max-h-[calc(100vh-300px)] overflow-y-auto pr-2 pb-6 space-y-4">
                  <h3 className="text-green-900 mb-4">Family & Genetics</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="dam">Animal's Dam (Mother)</Label>
                    <Select>
                      <SelectTrigger id="dam">
                        <SelectValue placeholder="Select dam" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None / Unknown</SelectItem>
                        {potentialDams.map((animal) => (
                          <SelectItem key={animal.id} value={animal.id}>
                            {animal.tagNumber} - {animal.name || animal.breed}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sire">Animal's Sire (Father)</Label>
                    <Select>
                      <SelectTrigger id="sire">
                        <SelectValue placeholder="Select sire" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None / Unknown</SelectItem>
                        {potentialSires.map((animal) => (
                          <SelectItem key={animal.id} value={animal.id}>
                            {animal.tagNumber} - {animal.name || animal.breed}
                          </SelectItem>
                        ))}
                        <SelectItem value="ai">AI - See Breeding Records</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="parity">Parity</Label>
                      <Input id="parity" type="number" placeholder="0" min="0" />
                      <p className="text-xs text-stone-500">Number of times given birth</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="registered">Registered</Label>
                      <Select>
                        <SelectTrigger id="registered">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Yes">Yes</SelectItem>
                          <SelectItem value="No">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="herdbook">Herdbook</Label>
                    <Input id="herdbook" placeholder="e.g., Kenya Sahiwal Stud Book" />
                    <p className="text-xs text-stone-500">Official registry or herdbook name</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade</Label>
                    <Select>
                      <SelectTrigger id="grade">
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Purebred">Purebred</SelectItem>
                        <SelectItem value="Grade 1">Grade 1</SelectItem>
                        <SelectItem value="Grade 2">Grade 2</SelectItem>
                        <SelectItem value="Grade 3">Grade 3</SelectItem>
                        <SelectItem value="Crossbred">Crossbred</SelectItem>
                        <SelectItem value="Indigenous">Indigenous</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Sticky Action Buttons */}
                <div className="sticky bottom-0 bg-white border-t border-stone-200 pt-4 pb-4 mt-4 flex justify-between gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setCurrentTab('basic');
                    }}
                  >
                    Back
                  </Button>
                  <Button 
                    className="text-white hover:opacity-90"
                    style={{ backgroundColor: '#00a652' }}
                    onClick={() => {
                      setCurrentTab('growth');
                    }}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tab 3: Growth & Reproduction */}
          {currentTab === 'growth' && (
            <Card>
              <CardContent className="pt-6 pb-0">
                <div className="max-h-[calc(100vh-300px)] overflow-y-auto pr-2 pb-6 space-y-4">
                  <h3 className="text-green-900 mb-4">Growth & Reproduction</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="birthWeight">Birth Weight (Kg)</Label>
                      <Input id="birthWeight" type="number" placeholder="e.g., 35" step="0.1" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="joinGroup">Join to Group</Label>
                      <Select>
                        <SelectTrigger id="joinGroup">
                          <SelectValue placeholder="Select group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Group</SelectItem>
                          <SelectItem value="lactating-main">Lactating Cows - Main</SelectItem>
                          <SelectItem value="heifers-top">Heifers - Top</SelectItem>
                          <SelectItem value="bulls-main">Bulls - Main</SelectItem>
                          <SelectItem value="calves-main">Calves - Main</SelectItem>
                          <SelectItem value="does-lower">Does - Lower</SelectItem>
                          <SelectItem value="bucks-lower">Bucks - Lower</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Reproductive Status</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 border border-stone-200 rounded-lg bg-stone-50">
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="reproStatus" value="Open" className="text-green-600" />
                        <span className="text-sm">Open</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="reproStatus" value="Pregnant" className="text-green-600" />
                        <span className="text-sm">Pregnant</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="reproStatus" value="Served" className="text-green-600" />
                        <span className="text-sm">Served</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="reproStatus" value="Lactating" className="text-green-600" />
                        <span className="text-sm">Lactating</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="reproStatus" value="Dry" className="text-green-600" />
                        <span className="text-sm">Dry</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="reproStatus" value="Exposed" className="text-green-600" />
                        <span className="text-sm">Exposed</span>
                      </label>
                    </div>
                    <p className="text-xs text-stone-500">Breeding status will be auto-linked to breeding module records</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="program">
                      Research Program <span className="text-xs text-stone-500">(Based on {selectedSpecies})</span>
                    </Label>
                    <Select>
                      <SelectTrigger id="program">
                        <SelectValue placeholder="Select program" />
                      </SelectTrigger>
                      <SelectContent>
                        {programsBySpecies[selectedSpecies].map((program) => (
                          <SelectItem key={program.value} value={program.value}>
                            {program.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="farm">Farm Location</Label>
                    <Select>
                      <SelectTrigger id="farm">
                        <SelectValue placeholder="Select farm" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Main">Main Farm</SelectItem>
                        <SelectItem value="Top">Top Farm</SelectItem>
                        <SelectItem value="Lower">Lower Farm</SelectItem>
                        <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Sticky Action Buttons */}
                <div className="sticky bottom-0 bg-white border-t border-stone-200 pt-4 pb-4 mt-4 flex justify-between gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setCurrentTab('family');
                    }}
                  >
                    Back
                  </Button>
                  <Button 
                    className="text-white hover:opacity-90"
                    style={{ backgroundColor: '#00a652' }}
                    onClick={() => {
                      setCurrentTab('origin');
                    }}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tab 4: Origin & Exit */}
          {currentTab === 'origin' && (
            <Card>
              <CardContent className="pt-6 pb-0">
                <div className="max-h-[calc(100vh-300px)] overflow-y-auto pr-2 pb-6 space-y-4">
                  <h3 className="text-green-900 mb-4">Origin & Exit</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="source">Source</Label>
                      <Select>
                        <SelectTrigger id="source">
                          <SelectValue placeholder="Select source" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Born on Farm">Born on Farm</SelectItem>
                          <SelectItem value="Purchased">Purchased</SelectItem>
                          <SelectItem value="Transfer">Transfer from Another Farm</SelectItem>
                          <SelectItem value="Donation">Donation</SelectItem>
                          <SelectItem value="Exchange">Exchange</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="origin">Origin</Label>
                      <Input id="origin" placeholder="e.g., Main Farm, External Supplier" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="purchasedFrom">Purchased / Transferred From</Label>
                    <Input id="purchasedFrom" placeholder="Name of seller or source farm" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="entryDate">Entry Date</Label>
                      <Input id="entryDate" type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="exitDate">Exit Date</Label>
                      <Input id="exitDate" type="date" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="exitReason">Exit Reason</Label>
                    <Select>
                      <SelectTrigger id="exitReason">
                        <SelectValue placeholder="Select reason (if applicable)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None - Animal Still Active</SelectItem>
                        <SelectItem value="Sale">Sale</SelectItem>
                        <SelectItem value="Transfer">Transfer</SelectItem>
                        <SelectItem value="Death">Death</SelectItem>
                        <SelectItem value="Culling">Culling</SelectItem>
                        <SelectItem value="Slaughter">Slaughter</SelectItem>
                        <SelectItem value="Theft">Theft/Loss</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="exitRemarks">Exit Remarks</Label>
                    <Textarea 
                      id="exitRemarks" 
                      placeholder="Additional details about exit/disposal"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="locationOfDeath">Location of Death</Label>
                    <Input id="locationOfDeath" placeholder="If applicable" />
                  </div>
                </div>

                {/* Sticky Action Buttons */}
                <div className="sticky bottom-0 bg-white border-t border-stone-200 pt-4 pb-4 mt-4 flex justify-between gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setCurrentTab('growth');
                    }}
                  >
                    Back
                  </Button>
                  <Button 
                    className="text-white hover:opacity-90"
                    style={{ backgroundColor: '#00a652' }}
                    onClick={() => {
                      setCurrentTab('reporting');
                    }}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tab 5: Reporting */}
          {currentTab === 'reporting' && (
            <Card>
              <CardContent className="pt-6 pb-0">
                <div className="max-h-[calc(100vh-300px)] overflow-y-auto pr-2 pb-6 space-y-4">
                  <h3 className="text-green-900 mb-4">Reporting</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="reportingDate">Reporting Date</Label>
                    <Input id="reportingDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                    <p className="text-xs text-stone-500">Date when this animal was registered in the system</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reportingPerson">Reporting Person</Label>
                    <Select>
                      <SelectTrigger id="reportingPerson">
                        <SelectValue placeholder="Select user" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="john">John Kamau - Farm Manager</SelectItem>
                        <SelectItem value="sarah">Dr. Sarah Njeri - Veterinary Officer</SelectItem>
                        <SelectItem value="peter">Dr. Peter Omondi - Breeding Officer</SelectItem>
                        <SelectItem value="jane">Jane Muthoni - Data Entry Clerk</SelectItem>
                        <SelectItem value="moses">Moses Kipchoge - Farm Assistant</SelectItem>
                        <SelectItem value="mary">Mary Wanjiru - Administrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900">Auto-Generated Information</h4>
                    <div className="text-sm text-blue-700 space-y-1">
                      <p><span className="font-medium">Animal ID:</span> Auto-generated on save</p>
                      <p><span className="font-medium">Registration Number:</span> Generated based on program and year</p>
                      <p><span className="font-medium">QR Code:</span> Will be generated after registration</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="additionalNotes">Additional Notes</Label>
                    <Textarea 
                      id="additionalNotes" 
                      placeholder="Any other relevant information about this animal"
                      rows={4}
                    />
                  </div>
                </div>

                {/* Sticky Action Buttons */}
                <div className="sticky bottom-0 bg-white border-t border-stone-200 pt-4 pb-4 mt-4 flex justify-between gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setCurrentTab('origin');
                    }}
                  >
                    Back
                  </Button>
                  <Button 
                    className="text-white hover:opacity-90"
                    style={{ backgroundColor: '#00a652' }}
                  >
                    Register Animal
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DockableForm>
  );
}
