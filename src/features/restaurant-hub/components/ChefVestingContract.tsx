"use client";

import React, { useState } from "react";
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Circle, CircleDot, CopyCheck, Clock, Calendar, Clipboard, 
  ChevronsRight, AlertCircle, GasPump, Tag, FileText, Link, User
} from "lucide-react";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

// Import our layout components
import {
  LayoutHero,
  LayoutInfoCards,
  LayoutTwoColumn,
  Column,
  LayoutAction,
  LayoutMainWithSidebar,
  MainColumn,
  SidebarColumn
} from "@/components/layouts";

/**
 * ChefVestingContract Component
 * Implements the chef vesting contract creation and management UI
 */
export const ChefVestingContract: React.FC = () => {
  // Mock data - would come from props or API in real implementation
  const restaurantName = "Sunset Grill";
  const tokenSymbol = "Rmot-Sng";
  const contractAddress = "0xRmot...abc123";
  
  // Form state
  const [chefAddress, setChefAddress] = useState("0xChefSmartAccount...");
  const [tokenAmount, setTokenAmount] = useState("200000");
  const [cliffDuration, setCliffDuration] = useState("6");
  const [vestingDuration, setVestingDuration] = useState("24");
  const [vestingType, setVestingType] = useState("Linear monthly");
  const [termsConfirmed, setTermsConfirmed] = useState(false);
  
  // Mock handlers
  const handleDeploy = () => {
    alert("Deploying contract...");
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Would normally show toast/notification here
  };
  
  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <LayoutHero>
        <Card className="w-full border-2 border-primary/20 shadow-md">
          <CardHeader className="bg-primary/5">
            <CardTitle className="text-xl font-semibold">
              Design & deploy chef vesting contract - {restaurantName} ({tokenSymbol})
            </CardTitle>
            <CardDescription>
              Define the terms and deploy a new vesting contract for a Chef/Co-owner. After deployment, 
              you will need to propose funding from the Restaurant Treasury Safe.
            </CardDescription>
          </CardHeader>
        </Card>
      </LayoutHero>
      
      {/* Info Cards */}
      <LayoutInfoCards columns={4}>
        <Card className="border shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-muted-foreground flex items-center">
                <GasPump size={16} className="mr-1" /> Gas estimate
              </p>
            </div>
            <p className="text-lg font-semibold">0.0045 ETH</p>
            <p className="text-xs text-muted-foreground">For deployment</p>
          </CardContent>
        </Card>
        
        <Card className="border shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-muted-foreground flex items-center">
                <Tag size={16} className="mr-1" /> Token type
              </p>
            </div>
            <p className="text-lg font-semibold">{tokenSymbol}</p>
            <p className="text-xs text-muted-foreground">{restaurantName}</p>
          </CardContent>
        </Card>
        
        <Card className="border shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-muted-foreground flex items-center">
                <FileText size={16} className="mr-1" /> Regulatory lookup
              </p>
            </div>
            <p className="text-lg font-semibold">2024-12-31</p>
            <p className="text-xs text-muted-foreground">From Rmot</p>
          </CardContent>
        </Card>
        
        <Card className="border shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-muted-foreground flex items-center">
                <Link size={16} className="mr-1" /> Linked Rmot
              </p>
            </div>
            <p className="text-lg font-semibold">
              <span className="font-mono text-sm">{contractAddress}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 ml-1"
                onClick={() => copyToClipboard(contractAddress)}
              >
                <Clipboard size={14} />
              </Button>
            </p>
            <p className="text-xs text-muted-foreground">Contract address</p>
          </CardContent>
        </Card>
      </LayoutInfoCards>
      
      {/* Main Content - Step 1 */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center">
            <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-full w-6 h-6 mr-2 text-sm font-medium">
              1
            </div>
            <CardTitle className="text-lg font-semibold">Select chef/beneficiary</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm mb-2">Chef/Co-owner platform user:</p>
              <Select defaultValue="select">
                <SelectTrigger className="w-full bg-muted/40">
                  <SelectValue placeholder="Select existing Kyc'd chef/user" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="select">Select existing Kyc'd chef/user</SelectItem>
                  <SelectItem value="chef1">Jamie Oliver</SelectItem>
                  <SelectItem value="chef2">Gordon Ramsay</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <p className="text-sm mb-2">Beneficiary smart account address:</p>
              <div className="flex">
                <Input 
                  value={chefAddress}
                  onChange={(e) => setChefAddress(e.target.value)}
                  className="font-mono text-sm bg-muted/40"
                />
                <Button variant="ghost" size="icon" className="ml-2" onClick={() => copyToClipboard(chefAddress)}>
                  <Clipboard size={16} />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Select a chef to auto populate their smart account address
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Main Content - Step 2 & 3 */}
      <LayoutTwoColumn ratio="1:1">
        <Column>
          <Card className="border shadow-sm h-full">
            <CardHeader className="pb-4">
              <div className="flex items-center">
                <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-full w-6 h-6 mr-2 text-sm font-medium">
                  2
                </div>
                <CardTitle className="text-lg font-semibold">Rmot allocation & vesting terms</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm mb-2">Total Rmot-Sng to be vested:</p>
                <Input 
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(e.target.value)}
                  className="bg-muted/40"
                />
              </div>
              
              <div>
                <p className="text-sm font-medium mb-3">
                  Vesting terms (start post-restaurant break-even & Rmot regulatory lock-up)
                </p>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm mb-2">Cliff duration (months after effective start):</p>
                    <Input 
                      value={cliffDuration}
                      onChange={(e) => setCliffDuration(e.target.value)}
                      className="bg-muted/40"
                    />
                  </div>
                  
                  <div>
                    <p className="text-sm mb-2">Total vesting duration (months after cliff):</p>
                    <Input 
                      value={vestingDuration}
                      onChange={(e) => setVestingDuration(e.target.value)}
                      className="bg-muted/40"
                    />
                  </div>
                  
                  <div>
                    <p className="text-sm mb-2">Vesting schedule type:</p>
                    <Select defaultValue="linear">
                      <SelectTrigger className="w-full bg-muted/40">
                        <SelectValue placeholder="Select vesting type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="linear">Linear monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Column>
        
        <Column>
          <Card className="border shadow-sm h-full">
            <CardHeader className="pb-4">
              <div className="flex items-center">
                <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-full w-6 h-6 mr-2 text-sm font-medium">
                  3
                </div>
                <CardTitle className="text-lg font-semibold">Review & deploy vesting contract</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>This action will deploy a new ChefVestingContract instance via the factory.</p>
              
              <div className="flex items-start space-x-2">
                <Checkbox 
                  id="terms" 
                  checked={termsConfirmed}
                  onCheckedChange={(checked) => setTermsConfirmed(checked as boolean)}
                />
                <label htmlFor="terms" className="text-sm leading-tight cursor-pointer">
                  I confirm the details for the new vesting contract.
                </label>
              </div>
              
              <Button 
                className="w-full mt-4" 
                disabled={!termsConfirmed}
                onClick={handleDeploy}
              >
                Deploy vesting contract
              </Button>
            </CardContent>
          </Card>
        </Column>
      </LayoutTwoColumn>
      
      {/* Status & Deployment Summary */}
      <LayoutTwoColumn ratio="1:1">
        <Column>
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <CircleDot className="h-4 w-4 text-blue-500" />
                <p>Idle - Ready to deploy when confirmed</p>
              </div>
            </CardContent>
          </Card>
        </Column>
        
        <Column>
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Deployment summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Selected chef:</span>
                  <span>Not selected</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rmot allocation:</span>
                  <span>{tokenAmount || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cliff period:</span>
                  <span>{cliffDuration} months</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vesting period:</span>
                  <span>{vestingDuration} months</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Column>
      </LayoutTwoColumn>
      
      {/* Next Steps */}
      <LayoutAction>
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Next steps after deployment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg border bg-muted/20">
                <div className="flex items-center mb-2">
                  <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-full w-6 h-6 mr-2 text-sm font-medium">
                    1
                  </div>
                  <h3 className="font-medium">Deploy contract</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Create new vesting contract instance
                </p>
              </div>
              
              <div className="p-4 rounded-lg border">
                <div className="flex items-center mb-2">
                  <div className="flex items-center justify-center bg-secondary text-secondary-foreground rounded-full w-6 h-6 mr-2 text-sm font-medium">
                    2
                  </div>
                  <h3 className="font-medium">Propose funding</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Submit treasury safe transaction
                </p>
              </div>
              
              <div className="p-4 rounded-lg border">
                <div className="flex items-center mb-2">
                  <div className="flex items-center justify-center bg-secondary text-secondary-foreground rounded-full w-6 h-6 mr-2 text-sm font-medium">
                    3
                  </div>
                  <h3 className="font-medium">Execute funding</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Complete multisig approval process
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </LayoutAction>
    </div>
  );
};
