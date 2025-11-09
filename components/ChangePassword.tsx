import { useState } from 'react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Key, 
  Eye, 
  EyeOff, 
  Check, 
  X,
  ShieldCheck,
  AlertCircle 
} from 'lucide-react';
import DockableForm from './DockableForm';
import { toast } from 'sonner';

interface ChangePasswordProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePassword({ isOpen, onClose }: ChangePasswordProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Password strength criteria
  const passwordCriteria = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
  };

  const passwordsMatch = newPassword === confirmPassword && confirmPassword !== '';
  const allCriteriaMet = Object.values(passwordCriteria).every(Boolean);
  const canSubmit = currentPassword && allCriteriaMet && passwordsMatch;

  const handleSave = () => {
    if (!canSubmit) return;

    // Simulate password change
    console.log('Changing password...');
    toast.success('Password changed successfully!', {
      description: 'Your password has been updated. Please use your new password for future logins.'
    });
    
    // Reset form
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <DockableForm
      trigger={null}
      isOpen={isOpen}
      onClose={onClose}
      title="Change Password"
      description="Update your account password for security"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            className="text-white hover:opacity-90" 
            style={{ backgroundColor: '#00a652' }}
            onClick={handleSave}
            disabled={!canSubmit}
          >
            <Key className="h-4 w-4 mr-2" />
            Update Password
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Security Notice */}
        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertDescription>
            For your security, choose a strong password that you haven't used before. 
            You'll be logged out after changing your password.
          </AlertDescription>
        </Alert>

        {/* Current Password */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm" style={{ color: '#006b37' }}>
              Current Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Enter your current password</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4 text-stone-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-stone-500" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* New Password */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm" style={{ color: '#006b37' }}>
              New Password
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Enter your new password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4 text-stone-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-stone-500" />
                  )}
                </Button>
              </div>
            </div>

            {/* Password Strength Indicator */}
            {newPassword && (
              <div className="space-y-2">
                <p className="text-sm text-stone-600">Password must contain:</p>
                <div className="space-y-1">
                  <PasswordCriterion 
                    met={passwordCriteria.length}
                    text="At least 8 characters"
                  />
                  <PasswordCriterion 
                    met={passwordCriteria.uppercase}
                    text="One uppercase letter (A-Z)"
                  />
                  <PasswordCriterion 
                    met={passwordCriteria.lowercase}
                    text="One lowercase letter (a-z)"
                  />
                  <PasswordCriterion 
                    met={passwordCriteria.number}
                    text="One number (0-9)"
                  />
                  <PasswordCriterion 
                    met={passwordCriteria.special}
                    text="One special character (!@#$%...)"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Confirm Password */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm" style={{ color: '#006b37' }}>
              Confirm New Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Re-enter your new password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-stone-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-stone-500" />
                  )}
                </Button>
              </div>

              {/* Password Match Indicator */}
              {confirmPassword && (
                <div className="flex items-center gap-2 text-sm mt-2">
                  {passwordsMatch ? (
                    <>
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-green-600">Passwords match</span>
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4 text-red-600" />
                      <span className="text-red-600">Passwords do not match</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Additional Security Tips */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Security Tips:</strong>
            <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
              <li>Never share your password with anyone</li>
              <li>Use a unique password for this account</li>
              <li>Consider using a password manager</li>
              <li>Change your password regularly</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </DockableForm>
  );
}

function PasswordCriterion({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {met ? (
        <Check className="h-4 w-4 text-green-600" />
      ) : (
        <X className="h-4 w-4 text-stone-400" />
      )}
      <span className={met ? 'text-green-600' : 'text-stone-500'}>{text}</span>
    </div>
  );
}
