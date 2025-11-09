import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Lock, Mail, Leaf } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock authentication - in production this would validate credentials
    if (email && password) {
      onLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-stone-50 to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title Section */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-24 h-24 bg-green-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Leaf className="h-14 w-14 text-white" />
            </div>
          </div>
          <h1 className="text-green-900 mb-2">KALRO DRI</h1>
          <h2 className="text-green-800 mb-2">Livestock Management System</h2>
          <p className="text-stone-600">Kenya Agricultural and Livestock Research Organization</p>
          <p className="text-stone-500 text-sm mt-2">Dairy Research Institute - Naivasha</p>
        </div>

        {/* Login Card */}
        <Card className="shadow-xl border-stone-200">
          <CardHeader>
            <CardTitle className="text-center text-green-900">Sign In to Your Account</CardTitle>
            <p className="text-center text-stone-600 mt-2">Enter your credentials to access the system</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-stone-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="user@kalro.go.ke"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 border-stone-300 focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-stone-700">
                    Password
                  </Label>
                  <a href="#" className="text-green-700 hover:text-green-800 text-sm">
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 border-stone-300 focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-green-700 hover:bg-green-800 h-12"
              >
                Sign In
              </Button>

              <div className="text-center text-stone-500 text-sm">
                <p>Demo Credentials:</p>
                <p className="mt-1">Email: admin@kalro.go.ke</p>
                <p>Password: (any password)</p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-stone-500 text-sm">
          <p className="text-xs text-stone-400">© 2024 KALRO. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
