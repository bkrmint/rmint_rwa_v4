'use client';

import { useState } from 'react';
import { Smartphone, Laptop, Info, Trash2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Mock data for registered devices
const mockRegisteredDevices = [
  {
    id: '1',
    name: 'My iPhone',
    type: 'mobile',
    registeredDate: 'Jan 12',
    year: '2025'
  },
  {
    id: '2',
    name: 'My MacBook',
    type: 'laptop',
    registeredDate: 'Jan 14',
    year: '2025'
  }
];

export default function SignerManagement() {
  const [devices, setDevices] = useState(mockRegisteredDevices);

  const handleAddDevice = () => {
    toast.info('Initiating adding a new device/passkey...');
    // This would typically open a modal or start the device registration flow
  };

  const handleViewDeviceInfo = (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (device) {
      toast.info(`Device details for ${device.name}`);
      // This would typically show more details in a modal or tooltip
    }
  };

  const handleRemoveDevice = (deviceId: string) => {
    // In a real implementation, this would call an API to remove the device
    setDevices(devices.filter(d => d.id !== deviceId));
    toast.success('Device removed successfully');
  };

  const handleConfigureRecovery = () => {
    toast.info('Opening recovery configuration options...');
    // This would navigate to recovery configuration page or open a modal
  };

  const handleManageDapps = () => {
    toast.info('Opening dApp connection management...');
    // This would navigate to dApp connection management page or open a modal
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Smart account security & signers</h1>
        
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Manage how you authorize transactions for your Smart Account (0xChefSmartAccountAlex...DEF).
            </p>
          </CardContent>
        </Card>

        {/* Primary Signing Methods Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Primary signing method(s):</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm italic text-muted-foreground mb-4">
              (Content here is highly dependent on Alchemy Account Kit config)
            </p>
            
            <div className="space-y-6">
              <div>
                <p className="font-medium mb-2">Example if passkeys are primary:</p>
                <div>
                  <p className="text-sm text-muted-foreground">Method:</p>
                  <p className="font-medium">Passkey / Device authentication</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-2">Registered devices/passkeys:</p>
                <div className="space-y-3">
                  {devices.map(device => (
                    <div 
                      key={device.id}
                      className="flex items-center justify-between p-3 border rounded-md"
                    >
                      <div className="flex items-center gap-2">
                        {device.type === 'mobile' ? (
                          <Smartphone className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Laptop className="h-5 w-5 text-muted-foreground" />
                        )}
                        <div>
                          <p>{device.name}</p>
                          <p className="text-xs text-muted-foreground">
                            (Registered {device.registeredDate})
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => handleViewDeviceInfo(device.id)}
                        >
                          <Info className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleRemoveDevice(device.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <Button 
                  variant="default" 
                  className="flex gap-2"
                  onClick={handleAddDevice}
                >
                  <span className="text-lg leading-none">+</span>
                  Add new device/passkey for signing
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Recovery Options Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Account recovery options:</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Displays configured recovery methods - e.g., Social Recovery Guardians, Email recovery link via Alchemy/RMINT if set up.
            </p>
            <Button 
              variant="outline" 
              onClick={handleConfigureRecovery}
            >
              Configure recovery methods (If applicable)
            </Button>
          </CardContent>
        </Card>

        {/* Session & dApp Connections Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Session & dApp connections (If applicable):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-4 text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              <p>No active dApp sessions for this Smart Account.</p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleManageDapps}
            >
              Manage connected dApps (Future V2)
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
