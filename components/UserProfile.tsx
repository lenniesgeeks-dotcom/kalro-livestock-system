import { 
  User, 
  Calendar, 
  Settings, 
  Key, 
  Mail, 
  LogOut,
  ChevronDown 
} from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface UserProfileProps {
  userName: string;
  userRole: string;
  userInitials: string;
  onLogout: () => void;
  onViewAccount: () => void;
  onViewCalendar: () => void;
  onConfigureDashboard: () => void;
  onChangePassword: () => void;
  onViewMessages: () => void;
}

export default function UserProfile({
  userName,
  userRole,
  userInitials,
  onLogout,
  onViewAccount,
  onViewCalendar,
  onConfigureDashboard,
  onChangePassword,
  onViewMessages,
}: UserProfileProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-3 px-3 hover:bg-stone-100">
          <div className="text-right">
            <p className="text-stone-900 text-sm">{userName}</p>
            <p className="text-stone-500 text-xs">{userRole}</p>
          </div>
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: '#00a652' }}>
            <span>{userInitials}</span>
          </div>
          <ChevronDown className="h-4 w-4 text-stone-500" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onViewAccount} className="cursor-pointer">
          <User className="mr-2 h-4 w-4" />
          <span>My Account</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onViewCalendar} className="cursor-pointer">
          <Calendar className="mr-2 h-4 w-4" />
          <span>My Calendar</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onConfigureDashboard} className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>Configure Dashboard</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onChangePassword} className="cursor-pointer">
          <Key className="mr-2 h-4 w-4" />
          <span>Change Password</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onViewMessages} className="cursor-pointer">
          <Mail className="mr-2 h-4 w-4" />
          <span>My Messages</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="cursor-pointer text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log Off</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
