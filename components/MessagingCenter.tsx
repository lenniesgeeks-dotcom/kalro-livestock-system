import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { 
  Mail, 
  MessageSquare, 
  Send, 
  Paperclip, 
  Users,
  Circle,
  Search,
  Bell
} from 'lucide-react';
import DockableForm from './DockableForm';

interface Message {
  id: string;
  from: string;
  to: string;
  subject?: string;
  content: string;
  timestamp: string;
  read: boolean;
  type: 'email' | 'chat';
}

interface OnlineUser {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'away' | 'offline';
}

const mockEmails: Message[] = [
  {
    id: '1',
    from: 'Dr. Sarah Njeri',
    to: 'me',
    subject: 'Health Alert: Animal KAL-001 requires attention',
    content: 'The animal tagged KAL-001 has shown signs of elevated temperature. Please schedule a veterinary check.',
    timestamp: '2024-10-28 09:30',
    read: false,
    type: 'email'
  },
  {
    id: '2',
    from: 'System Notification',
    to: 'me',
    subject: 'Breeding Event Reminder',
    content: 'Pregnancy check scheduled for 3 animals tomorrow at Top Farm.',
    timestamp: '2024-10-28 08:15',
    read: true,
    type: 'email'
  }
];

const mockChats: Message[] = [
  {
    id: 'c1',
    from: 'Peter Omondi',
    to: 'me',
    content: 'Are you available for the milk collection review?',
    timestamp: '2024-10-28 11:45',
    read: false,
    type: 'chat'
  }
];

const onlineUsers: OnlineUser[] = [
  { id: '1', name: 'Dr. Sarah Njeri', role: 'Veterinarian', status: 'online' },
  { id: '2', name: 'Peter Omondi', role: 'Farm Manager', status: 'online' },
  { id: '3', name: 'Jane Muthoni', role: 'Data Clerk', status: 'away' },
  { id: '4', name: 'Moses Kipchoge', role: 'Technician', status: 'offline' }
];

export default function MessagingCenter() {
  const [emails] = useState<Message[]>(mockEmails);
  const [chats] = useState<Message[]>(mockChats);
  const [selectedUser, setSelectedUser] = useState<OnlineUser | null>(null);
  const [chatMessage, setChatMessage] = useState('');

  const unreadEmails = emails.filter(e => !e.read).length;
  const unreadChats = chats.filter(c => !c.read).length;

  const getStatusColor = (status: OnlineUser['status']) => {
    switch (status) {
      case 'online': return 'text-green-500';
      case 'away': return 'text-amber-500';
      case 'offline': return 'text-stone-400';
    }
  };

  return (
    <DockableForm
      trigger={
        <Button variant="ghost" size="icon" className="relative">
          <Mail className="h-5 w-5 text-stone-600" />
          {(unreadEmails + unreadChats) > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              style={{ backgroundColor: '#00a652' }}
            >
              {unreadEmails + unreadChats}
            </Badge>
          )}
        </Button>
      }
      title="Messages & Communication"
      description="Send emails and chat with online users"
      footer={null}
    >
      <Tabs defaultValue="emails" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="emails">
            Emails {unreadEmails > 0 && <Badge className="ml-2" variant="secondary">{unreadEmails}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="chat">
            Chat {unreadChats > 0 && <Badge className="ml-2" variant="secondary">{unreadChats}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="compose">
            Compose
          </TabsTrigger>
        </TabsList>

        <TabsContent value="emails" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
            <Input placeholder="Search emails..." className="pl-10" />
          </div>
          
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {emails.map((email) => (
                <Card key={email.id} className={!email.read ? 'border-2' : ''} style={{ borderColor: !email.read ? '#00a652' : undefined }}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-stone-900">{email.from}</span>
                          {!email.read && <Circle className="h-2 w-2 fill-current" style={{ color: '#00a652' }} />}
                        </div>
                        <p className="font-medium text-sm">{email.subject}</p>
                      </div>
                      <span className="text-xs text-stone-500">{email.timestamp}</span>
                    </div>
                    <p className="text-sm text-stone-600">{email.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Card className="col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Online Users</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-2">
                    {onlineUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => setSelectedUser(user)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          selectedUser?.id === user.id 
                            ? 'bg-stone-100' 
                            : 'hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Circle className={`h-2 w-2 fill-current ${getStatusColor(user.status)}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{user.name}</p>
                            <p className="text-xs text-stone-500 truncate">{user.role}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">
                  {selectedUser ? `Chat with ${selectedUser.name}` : 'Select a user to chat'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedUser ? (
                  <div className="space-y-4">
                    <ScrollArea className="h-64 border rounded-lg p-4 bg-stone-50">
                      <div className="space-y-3">
                        {chats
                          .filter(c => c.from === selectedUser.name)
                          .map((chat) => (
                            <div key={chat.id} className="bg-white p-3 rounded-lg shadow-sm">
                              <p className="text-sm">{chat.content}</p>
                              <p className="text-xs text-stone-500 mt-1">{chat.timestamp}</p>
                            </div>
                          ))}
                      </div>
                    </ScrollArea>
                    
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type your message..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            setChatMessage('');
                          }
                        }}
                      />
                      <Button size="icon" style={{ backgroundColor: '#00a652' }} className="hover:opacity-90">
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="h-80 flex items-center justify-center text-stone-400">
                    <div className="text-center">
                      <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Select a user to start chatting</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compose" className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>To</Label>
              <Input placeholder="Select recipient..." />
            </div>
            
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input placeholder="Email subject..." />
            </div>
            
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea 
                placeholder="Write your message..." 
                rows={8}
              />
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline">
                <Paperclip className="h-4 w-4 mr-2" />
                Attach File
              </Button>
              <Button className="ml-auto" style={{ backgroundColor: '#00a652' }}>
                <Send className="h-4 w-4 mr-2" />
                Send Email
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </DockableForm>
  );
}
