"use client"

import { Copy, ExternalLink, Upload } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { type Address, formatUnits } from "viem"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRMOTToken, type TokenInfo } from "@/hooks/useRMOTToken";

interface RMOTContractProps {
  restaurantName: string
  contractAddress: string
  network?: string
}

interface RoleItem {
  id: string;
  name: string;
  address: string;
}

const BASESCAN_URL = 'https://sepolia.basescan.org';

const RMOTContract = ({
  restaurantName,
  contractAddress,
  network = "Base Sepolia"
}: RMOTContractProps) => {
  const [activeTab, setActiveTab] = useState("access-control")
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const { getTokenInfo, loading: tokenLoading } = useRMOTToken(
    contractAddress as Address | undefined
  );

  useEffect(() => {
    if (contractAddress && contractAddress !== "0x0000000000000000000000000000000000000000") {
      getTokenInfo().then(setTokenInfo);
    }
  }, [contractAddress, getTokenInfo]);

  const tokenData = {
    name: tokenInfo?.name ?? restaurantName,
    symbol: tokenInfo?.symbol ?? "RMOT",
    restaurantId: "—",
    tokenSupply: tokenInfo
      ? `${Number(formatUnits(tokenInfo.totalSupply, 18)).toLocaleString()} ${tokenInfo.symbol}`
      : "—",
    currentSupply: tokenInfo
      ? `${Number(formatUnits(tokenInfo.totalSupply, 18)).toLocaleString()} ${tokenInfo.symbol}`
      : "—",
    lockEndDate: "—",
    treasuryAddress: tokenInfo?.spvEntity ?? "—",
    isTransferable: tokenInfo ? !tokenInfo.paused : false,
  }
  
  const breakEvenData = {
    status: "Pending",
    profitableMonths: "2 / 3",
    cashFlow: "Yes",
    healthScore: "76/100 (Fair)"
  }
  
  const eventLogs = [
    {
      type: "Transfer",
      action: "MINT",
      details: "Initial minted 1,000,000 RMOT-SNG",
      block: "18,224,967",
      date: "2024-01-15 15:26:21"
    },
    {
      type: "Role/Granted",
      action: "ACCESS",
      details: "MINTER_ROLE granted to 0xAccountOwner...",
      block: "18,224,967",
      date: "2024-01-15 15:26:21"
    },
    {
      type: "AddressWhitelisted/ForTransfer",
      action: "WHITELIST",
      details: "0xAd053E8Fa... whitelisted for transfers",
      block: "18,224,967",
      date: "2024-01-15 15:26:21"
    }
  ]
  
  const currentRolesData: RoleItem[] = [
    { id: "1", name: "DEFAULT_ADMIN_ROLE", address: "0xAdminWallet..." },
    { id: "2", name: "PAUSER_ROLE", address: "0xPauserWallet..." },
    { id: "3", name: "COMPLIANCE_ADMIN_ROLE", address: "0xComplianceWallet..." },
    { id: "4", name: "BREAK_EVEN_ORACLE_ROLE", address: "0xOracleAddress..." },
    { id: "5", name: "MINTER_ROLE", address: "0xMinterAddress..." }, // Added Minter role as it was in the shorter list
  ];
  
  // Helper function to truncate address
  const truncateAddress = (address: string) => {
    if (!address) return "";
    return address.length > 16 
      ? `${address.substring(0, 10)}...${address.substring(address.length - 6)}`
      : address;
  }
  
  // Copy to clipboard function
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add toast notification here
  }

  return (
    <div className="w-full max-w-5xl mx-auto py-8">
      <div className="space-y-6 p-4 md:p-6 bg-background text-foreground">
        {/* Main heading */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground mb-2">RMOT Contract Overview</h1>
          <p className="text-muted-foreground">Manage token settings and operations for {restaurantName}</p>
        </div>
        
        {/* Token identity, Supply & Contract Details */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground">RMOT Token</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Contract Address Info */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base text-foreground">
                Contract Address: <span className="font-mono">{truncateAddress(contractAddress)}</span>
              </h3>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-8 px-2 border-border" 
                  onClick={() => copyToClipboard(contractAddress)}
                >
                  <Copy className="h-3.5 w-3.5 mr-1" />
                  <span className="text-xs">Copy</span>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-8 px-2 border-border"
                  asChild
                >
                  <Link href={`${BASESCAN_URL}/address/${contractAddress}`} target="_blank" rel="noopener noreferrer">
                    <span className="text-xs mr-1">Network: {network}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
            {/* Existing Token Identity & Supply Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Token name:</p>
                  <p className="font-medium">{tokenData.name}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Symbol:</p>
                  <p className="font-medium">{tokenData.symbol}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total planned supply:</p>
                  <p className="font-medium">{tokenData.tokenSupply}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Rmint Ownership - Sunset Grill</p>
                  <p className="font-medium">Restaurant ID: {tokenData.restaurantId}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Currently minted supply:</p>
                  <p className="font-medium">{tokenData.currentSupply}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Regulatory lock-up ends:</p>
                  <p className="font-medium">{tokenData.lockEndDate}</p>
                </div>

                <div className="flex items-center justify-between py-1">
                  <p className="text-sm text-muted-foreground">Transfers currently paused:</p>
                  <Badge
                    className={
                      tokenData.isTransferable // If true, transfers are active (NOT paused)
                        ? "bg-orange-100 text-orange-800 hover:bg-orange-100 font-normal" // Display "No"
                        : "bg-red-100 text-red-800 hover:bg-red-100 font-normal"         // Display "Yes"
                    }
                  >
                    {tokenData.isTransferable ? "No" : "Yes"}
                  </Badge>
                </div>
              </div>
              
              <div className="col-span-1 md:col-span-2 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Initial mint recipient (Treasury):</p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 px-2"
                    onClick={() => copyToClipboard(tokenData.treasuryAddress)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <p className="font-medium"><span className="font-mono">{tokenData.treasuryAddress}</span></p>
                  <Badge variant="outline">Transfers currently paused.</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      
        {/* Primary Business Lifecycle Actions */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground">Primary Business Lifecycle Actions</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            {/* Initial Token Minting */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <span className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-sm font-medium">1</span>
                <h3 className="font-medium">Initial Token Minting</h3>
              </div>
              
              <div className="rounded-md bg-muted/50 p-4 border border-border">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-sm">Available to mint: 1,000,000 Rmot-Sng</p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="space-x-2 flex-shrink-0">
                      <span className="text-sm">Mint</span>
                      <Input 
                        type="number" 
                        placeholder="Enter amount" 
                        className="w-32 h-8 inline-block"
                      />
                      <span className="text-sm">tokens to Treasury Safe address</span>
                    </div>
                    
                    <div className="flex-grow w-full sm:w-auto">
                      <Button className="w-full sm:w-auto bg-primary" size="sm">
                        Mint Rmot Tokens
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Break-even status management */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <span className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-sm font-medium">2</span>
                <h3 className="font-medium">Break-even status management</h3>
              </div>
              
              <div className="rounded-md bg-muted/50 p-4 border border-border">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-sm">Current status:</p>
                    <Badge variant="outline" className="bg-amber-100 text-amber-800 hover:bg-amber-100">Pending</Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Consecutive profitable months:</p>
                      <div className="flex items-center gap-2">
                        <Progress value={67} className="h-2" />
                        <p className="text-sm font-medium">{breakEvenData.profitableMonths}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Positive operating cash flow:</p>
                      <p className="font-medium">{breakEvenData.cashFlow}</p>
                    </div>
                    
                    <div className="space-y-1 md:col-span-2">
                      <p className="text-sm text-muted-foreground">AI restaurant health score:</p>
                      <p className="font-medium">{breakEvenData.healthScore}</p>
                    </div>
                  </div> {/* Closes the grid div */}
                  
                  <Button className="w-button-lg bg-amber-500 hover:bg-amber-600 text-white">
                    Achieved
                  </Button>
                </div> {/* Closes space-y-4 div */}
              </div> {/* Closes rounded-md div */}
            </div> {/* Closes the main div for "Break-even status management" section (starts at line 245) */}
          </CardContent> {/* Closes CardContent for "Primary Business Lifecycle Actions" card */}
        </Card> {/* Closes "Primary Business Lifecycle Actions" card */}
      
        {/* Contract Settings & Advanced Controls */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground">Contract Settings & Advanced Controls</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="access-control" value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="access-control">Access Control</TabsTrigger>
                <TabsTrigger value="whitelist">Whitelist</TabsTrigger>
                <TabsTrigger value="global-halt">Global HALT</TabsTrigger>
              </TabsList>

              <TabsContent value="access-control" className="space-y-6">
                {/* Access Control Role Management Section Content */}
                <h3 className="text-lg font-medium text-foreground">Access Control Role Management</h3>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Select defaultValue="pauser_role">
                    <SelectTrigger className="w-full sm:w-[280px]">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin_role">DEFAULT_ADMIN_ROLE</SelectItem>
                      <SelectItem value="pauser_role">PAUSER_ROLE</SelectItem>
                      <SelectItem value="minter_role">MINTER_ROLE</SelectItem>
                      <SelectItem value="compliance_role">COMPLIANCE_ADMIN_ROLE</SelectItem>
                      <SelectItem value="oracle_role">BREAK_EVEN_ORACLE_ROLE</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="0xNewAccount..."
                    className="flex-grow"
                  />
                  <Button variant="default" className="w-button-lg">
                    Grant Role
                  </Button>
                  <Button variant="destructive" className="w-button-lg">
                    Revoke Role
                  </Button>
                </div>
                <div className="space-y-4">
                  <h4 className="text-md font-medium text-foreground">Current Role Holders</h4>
                  <div className="space-y-3">
                    {currentRolesData.map((roleItem: RoleItem) => (
                      <div key={roleItem.id} className="p-3 rounded-md border border-border bg-muted/20">
                        <p className="text-sm font-semibold text-foreground">{roleItem.name}</p>
                        <p className="text-xs text-muted-foreground"><span className="font-mono">{roleItem.address}</span></p>
                      </div>
                    ))}
                    {currentRolesData.length === 0 && (
                      <p className="text-sm text-muted-foreground">No roles assigned yet.</p>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="whitelist" className="space-y-6">
                {/* Whitelist Management Section Content */}
                <h3 className="text-lg font-medium text-foreground">Transfer Whitelist Management</h3>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Input
                    placeholder="0xUserWallet..."
                    className="flex-grow"
                  />
                  <Select defaultValue="yes">
                    <SelectTrigger className="w-full sm:w-[220px]">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Whitelisted: Yes</SelectItem>
                      <SelectItem value="no">Whitelisted: No</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="default" className="w-button-lg">
                    Update Whitelist Status
                  </Button>
                </div>
                <div>
                  <Button variant="default" className="w-button-lg">
                    <Upload className="mr-2 h-4 w-4" />
                    Batch Update Whitelist
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="global-halt" className="space-y-4">
                {/* Global HALT Section Content */}
                <h3 className="text-lg font-medium text-foreground">Global HALT Configuration</h3>
                <div className="rounded-md bg-red-50 p-4 border border-red-200">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-destructive">Warning</p>
                      <p className="text-sm text-muted-foreground">Pausing stops all RMOT transfers, including sales and swaps. This can impact investor payments.</p>
                    </div>
                    <Button variant="destructive" className="w-button-lg">
                      Pause all
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        {/* Contract Event Log */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground">Contract Event Log</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {eventLogs.map((event, index) => (
                <div 
                  key={index} 
                  className="p-4 rounded-md border border-border bg-card"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="text-sm font-medium mr-2">{event.type}</span>
                      <Badge variant="outline" className={
                        event.action === "MINT" 
                          ? "bg-green-100 text-green-800 hover:bg-green-100" 
                          : event.action === "ACCESS" 
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-100"
                            : "bg-blue-100 text-blue-800 hover:bg-blue-100"
                      }>
                        {event.action}
                      </Badge>
                    </div>
                    
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  
                  <p className="text-sm mt-1">{event.details}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Block: <span className="font-mono">{event.block}</span> | {event.date}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default RMOTContract
