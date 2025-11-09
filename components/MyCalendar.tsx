import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Calendar } from './ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Plus,
  AlertCircle,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  X,
  Filter,
  Search
} from 'lucide-react';
import DockableForm from './DockableForm';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  time: string;
  location: string;
  type: 'meeting' | 'vaccination' | 'breeding' | 'inspection' | 'other';
  attendees?: string[];
  status: 'upcoming' | 'completed' | 'cancelled';
  description?: string;
  farm?: string;
}

interface MyCalendarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MyCalendar({ isOpen, onClose }: MyCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  
  // New Event Form
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [newEventTime, setNewEventTime] = useState('09:00');
  const [newEventType, setNewEventType] = useState<CalendarEvent['type']>('meeting');
  const [newEventLocation, setNewEventLocation] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventFarm, setNewEventFarm] = useState('Main Farm');

  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Cattle Vaccination Schedule',
      date: new Date(2025, 9, 28),
      time: '09:00 AM',
      location: 'Main Farm - Cattle Barn',
      type: 'vaccination',
      attendees: ['Dr. Kamau', 'John Mwangi'],
      status: 'upcoming',
      description: 'Routine vaccination for the entire cattle herd. Ensure all animals are prepared.',
      farm: 'Main Farm'
    },
    {
      id: '2',
      title: 'Monthly Health Inspection',
      date: new Date(2025, 9, 30),
      time: '10:30 AM',
      location: 'All Farms',
      type: 'inspection',
      attendees: ['Dr. Omondi', 'Farm Managers'],
      status: 'upcoming',
      description: 'Comprehensive health inspection across all farm facilities.',
      farm: 'All Farms'
    },
    {
      id: '3',
      title: 'AI Breeding Session',
      date: new Date(2025, 9, 29),
      time: '08:00 AM',
      location: 'Top Farm',
      type: 'breeding',
      attendees: ['AI Technician', 'Mary Wanjiku'],
      status: 'upcoming',
      description: 'Artificial insemination session for selected cows.',
      farm: 'Top Farm'
    },
    {
      id: '4',
      title: 'Research Team Meeting',
      date: new Date(2025, 10, 1),
      time: '02:00 PM',
      location: 'Admin Office',
      type: 'meeting',
      attendees: ['All Staff'],
      status: 'upcoming',
      description: 'Monthly review of research progress and planning.',
      farm: 'Admin Office'
    },
    {
      id: '5',
      title: 'Herd Assessment',
      date: new Date(2025, 9, 25),
      time: '09:00 AM',
      location: 'Lower Farm',
      type: 'inspection',
      status: 'completed',
      description: 'Quarterly herd performance assessment completed.',
      farm: 'Lower Farm'
    },
    {
      id: '6',
      title: 'Feed Quality Check',
      date: new Date(2025, 9, 28),
      time: '02:00 PM',
      location: 'Ol Magogo',
      type: 'inspection',
      status: 'upcoming',
      description: 'Check feed storage and quality across facilities.',
      farm: 'Ol Magogo'
    }
  ]);

  const eventTypeColors = {
    meeting: 'bg-blue-100 text-blue-800 border-blue-200',
    vaccination: 'bg-green-100 text-green-800 border-green-200',
    breeding: 'bg-purple-100 text-purple-800 border-purple-200',
    inspection: 'bg-amber-100 text-amber-800 border-amber-200',
    other: 'bg-stone-100 text-stone-800 border-stone-200'
  };

  const statusIcons = {
    upcoming: <Circle className="h-4 w-4 text-blue-500" />,
    completed: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    cancelled: <AlertCircle className="h-4 w-4 text-red-500" />
  };

  const getFilteredEvents = () => {
    let filtered = events;
    
    if (filterType !== 'all') {
      filtered = filtered.filter(event => event.type === filterType);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  };

  const todaysEvents = getFilteredEvents().filter(
    event => event.date.toDateString() === (selectedDate || new Date()).toDateString()
  );

  const upcomingEvents = getFilteredEvents()
    .filter(event => event.status === 'upcoming' && event.date >= new Date())
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 8);

  const handleAddEvent = () => {
    if (!newEventTitle || !newEventDate || !newEventTime || !newEventLocation) {
      toast.error('Required Fields Missing', {
        description: 'Please fill in all required fields.'
      });
      return;
    }

    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      title: newEventTitle,
      date: new Date(newEventDate),
      time: newEventTime,
      location: newEventLocation,
      type: newEventType,
      status: 'upcoming',
      description: newEventDescription,
      farm: newEventFarm
    };

    setEvents([...events, newEvent]);
    setShowAddEvent(false);
    
    // Reset form
    setNewEventTitle('');
    setNewEventDescription('');
    setNewEventLocation('');
    
    toast.success('Event Created!', {
      description: `${newEventTitle} has been added to your calendar.`,
      icon: <CheckCircle2 className="h-5 w-5" />
    });
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents(events.filter(e => e.id !== eventId));
    setSelectedEvent(null);
    toast.success('Event Deleted', {
      description: 'The event has been removed from your calendar.'
    });
  };

  const handleMarkComplete = (eventId: string) => {
    setEvents(events.map(e => 
      e.id === eventId ? { ...e, status: 'completed' as const } : e
    ));
    setSelectedEvent(null);
    toast.success('Event Completed', {
      description: 'Event marked as completed.',
      icon: <CheckCircle2 className="h-5 w-5" />
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <DockableForm
        trigger={null}
        isOpen={isOpen}
        onClose={onClose}
        title="My Calendar"
        description="View and manage your schedule and appointments"
        footer={
          <div className="flex justify-between items-center w-full">
            <Button 
              className="text-white hover:opacity-90" 
              style={{ backgroundColor: '#00a652' }}
              onClick={() => setShowAddEvent(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Search and Filter Bar */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input 
                    placeholder="Search events..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Events</SelectItem>
                    <SelectItem value="meeting">Meetings</SelectItem>
                    <SelectItem value="vaccination">Vaccinations</SelectItem>
                    <SelectItem value="breeding">Breeding</SelectItem>
                    <SelectItem value="inspection">Inspections</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'calendar' | 'list')} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="calendar">Calendar View</TabsTrigger>
              <TabsTrigger value="list">List View</TabsTrigger>
            </TabsList>

            {/* Calendar View */}
            <TabsContent value="calendar" className="mt-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Calendar */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                      <CalendarIcon className="inline h-4 w-4 mr-2" />
                      Calendar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      className="rounded-md border"
                    />
                    <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: '#f0f9f4' }}>
                      <p className="text-sm" style={{ color: '#006b37' }}>
                        {selectedDate?.toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                      <p className="text-xs text-stone-600 mt-1">
                        {todaysEvents.length} event{todaysEvents.length !== 1 ? 's' : ''} scheduled
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Events List */}
                <div className="space-y-4">
                  {/* Today's Events */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                        Events for Selected Date
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[250px]">
                        {todaysEvents.length === 0 ? (
                          <div className="text-center py-8 text-stone-500">
                            <CalendarIcon className="h-12 w-12 mx-auto mb-2 opacity-20" />
                            <p className="text-sm">No events scheduled for this date</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {todaysEvents.map((event) => (
                              <div 
                                key={event.id}
                                className="p-3 border rounded-lg hover:shadow-md transition-all cursor-pointer"
                                onClick={() => setSelectedEvent(event)}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-start gap-2 flex-1">
                                    {statusIcons[event.status]}
                                    <div className="flex-1">
                                      <h4 className="text-sm text-stone-900">{event.title}</h4>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Clock className="h-3 w-3 text-stone-400" />
                                        <span className="text-xs text-stone-600">{event.time}</span>
                                      </div>
                                    </div>
                                  </div>
                                  <Badge variant="outline" className={eventTypeColors[event.type]}>
                                    {event.type}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-stone-600 mt-2">
                                  <MapPin className="h-3 w-3" />
                                  <span>{event.location}</span>
                                </div>
                                {event.attendees && (
                                  <div className="flex items-center gap-2 text-xs text-stone-600 mt-1">
                                    <Users className="h-3 w-3" />
                                    <span>{event.attendees.join(', ')}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  {/* Upcoming Events */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                        Upcoming Events
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px]">
                        <div className="space-y-2">
                          {upcomingEvents.map((event) => (
                            <div 
                              key={event.id}
                              className="p-2 border rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
                              onClick={() => setSelectedEvent(event)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <p className="text-sm text-stone-900">{event.title}</p>
                                  <p className="text-xs text-stone-500">
                                    {event.date.toLocaleDateString()} • {event.time}
                                  </p>
                                </div>
                                <Badge variant="outline" className={`${eventTypeColors[event.type]} text-xs`}>
                                  {event.type}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* List View */}
            <TabsContent value="list" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm" style={{ color: '#006b37' }}>
                    All Events ({getFilteredEvents().length})
                  </CardTitle>
                  <CardDescription>Complete list of your calendar events</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[600px]">
                    <div className="space-y-3">
                      {getFilteredEvents()
                        .sort((a, b) => a.date.getTime() - b.date.getTime())
                        .map((event) => (
                        <div 
                          key={event.id}
                          className="p-4 border rounded-lg hover:shadow-md transition-all cursor-pointer"
                          onClick={() => setSelectedEvent(event)}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-start gap-3 flex-1">
                              {statusIcons[event.status]}
                              <div className="flex-1">
                                <h4 className="text-sm text-stone-900">{event.title}</h4>
                                <div className="flex flex-wrap items-center gap-3 mt-2">
                                  <div className="flex items-center gap-1">
                                    <CalendarIcon className="h-3 w-3 text-stone-400" />
                                    <span className="text-xs text-stone-600">
                                      {event.date.toLocaleDateString('en-US', { 
                                        month: 'short', 
                                        day: 'numeric', 
                                        year: 'numeric' 
                                      })}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3 text-stone-400" />
                                    <span className="text-xs text-stone-600">{event.time}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3 text-stone-400" />
                                    <span className="text-xs text-stone-600">{event.location}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <Badge variant="outline" className={eventTypeColors[event.type]}>
                              {event.type}
                            </Badge>
                          </div>
                          {event.description && (
                            <p className="text-xs text-stone-500 mt-2 pl-7">{event.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Event Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl" style={{ color: '#00a652' }}>
                  {events.filter(e => e.status === 'upcoming').length}
                </p>
                <p className="text-xs text-stone-500 mt-1">Upcoming</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl text-green-600">
                  {events.filter(e => e.status === 'completed').length}
                </p>
                <p className="text-xs text-stone-500 mt-1">Completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl text-blue-600">
                  {events.filter(e => e.type === 'meeting').length}
                </p>
                <p className="text-xs text-stone-500 mt-1">Meetings</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl text-purple-600">
                  {events.filter(e => e.type === 'breeding').length}
                </p>
                <p className="text-xs text-stone-500 mt-1">Breeding</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </DockableForm>

      {/* Add Event Dialog */}
      <Dialog open={showAddEvent} onOpenChange={setShowAddEvent}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle style={{ color: '#006b37' }}>Add New Event</DialogTitle>
            <DialogDescription>Create a new calendar event or appointment</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="eventTitle">Event Title *</Label>
              <Input 
                id="eventTitle"
                placeholder="Enter event title"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="eventDate">Date *</Label>
                <Input 
                  id="eventDate"
                  type="date"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="eventTime">Time *</Label>
                <Input 
                  id="eventTime"
                  type="time"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventType">Event Type *</Label>
              <Select value={newEventType} onValueChange={(v) => setNewEventType(v as CalendarEvent['type'])}>
                <SelectTrigger id="eventType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meeting">Meeting</SelectItem>
                  <SelectItem value="vaccination">Vaccination</SelectItem>
                  <SelectItem value="breeding">Breeding</SelectItem>
                  <SelectItem value="inspection">Inspection</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventFarm">Farm/Location *</Label>
              <Select value={newEventFarm} onValueChange={setNewEventFarm}>
                <SelectTrigger id="eventFarm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Main Farm">Main Farm</SelectItem>
                  <SelectItem value="Top Farm">Top Farm</SelectItem>
                  <SelectItem value="Lower Farm">Lower Farm</SelectItem>
                  <SelectItem value="Ol Magogo">Ol Magogo</SelectItem>
                  <SelectItem value="Admin Office">Admin Office</SelectItem>
                  <SelectItem value="All Farms">All Farms</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventLocation">Specific Location *</Label>
              <Input 
                id="eventLocation"
                placeholder="e.g., Cattle Barn, Conference Room"
                value={newEventLocation}
                onChange={(e) => setNewEventLocation(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventDescription">Description</Label>
              <Textarea 
                id="eventDescription"
                placeholder="Add event details, notes, or instructions"
                value={newEventDescription}
                onChange={(e) => setNewEventDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddEvent(false)}>Cancel</Button>
            <Button 
              className="text-white" 
              style={{ backgroundColor: '#00a652' }}
              onClick={handleAddEvent}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Event Details Dialog */}
      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <DialogTitle className="pr-8" style={{ color: '#006b37' }}>
                    {selectedEvent.title}
                  </DialogTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className={eventTypeColors[selectedEvent.type]}>
                      {selectedEvent.type}
                    </Badge>
                    <Badge variant="outline" className={
                      selectedEvent.status === 'completed' ? 'bg-green-100 text-green-800' :
                      selectedEvent.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }>
                      {selectedEvent.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 text-stone-700">
                <CalendarIcon className="h-5 w-5 text-stone-400" />
                <span>{selectedEvent.date.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>

              <div className="flex items-center gap-3 text-stone-700">
                <Clock className="h-5 w-5 text-stone-400" />
                <span>{selectedEvent.time}</span>
              </div>

              <div className="flex items-center gap-3 text-stone-700">
                <MapPin className="h-5 w-5 text-stone-400" />
                <span>{selectedEvent.location}</span>
              </div>

              {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                <div className="flex items-start gap-3 text-stone-700">
                  <Users className="h-5 w-5 text-stone-400 mt-0.5" />
                  <div>
                    <p className="text-sm">Attendees:</p>
                    <p className="text-sm mt-1">{selectedEvent.attendees.join(', ')}</p>
                  </div>
                </div>
              )}

              {selectedEvent.description && (
                <div className="p-3 bg-stone-50 rounded-lg border">
                  <p className="text-sm text-stone-700">{selectedEvent.description}</p>
                </div>
              )}
            </div>

            <DialogFooter className="flex gap-2 sm:gap-0">
              {selectedEvent.status === 'upcoming' && (
                <Button 
                  variant="outline"
                  onClick={() => handleMarkComplete(selectedEvent.id)}
                  className="text-green-600 hover:bg-green-50"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Mark Complete
                </Button>
              )}
              <Button 
                variant="outline"
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                className="text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
