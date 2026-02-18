"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { LifecycleEvent } from "../../types";

interface LifecycleEventLogTabProps {
  rmotContractAddress: string;
}

export default function LifecycleEventLogTab({ rmotContractAddress }: LifecycleEventLogTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  
  // Mock data - in a real implementation, this would come from API calls based on the rmotContractAddress
  const events: LifecycleEvent[] = [
    {
      date: "Jun 15, 2025",
      time: "08:35 AM",
      event: "RMOT-SNG Deployed",
      details: "Contract successfully deployed to Polygon",
      transaction: "0x23f8b...d45fa",
      initiator: "Dr. AdminUser",
    },
    {
      date: "Jun 15, 2025",
      time: "09:10 AM",
      event: "Treasury Safe Deployed",
      details: "MultiSig treasury wallet created and funded",
      transaction: "0x34fd9...a12cb",
      initiator: "Dr. AdminUser",
    },
    {
      date: "Jun 15, 2025",
      time: "10:35 AM",
      event: "Initial RMOT Supply Minted",
      details: "500,000 RMOT-SNG tokens minted to Treasury",
      transaction: "0x87e2c...f98b1",
      initiator: "Dr. AdminUser",
    },
  ];

  // Filter events based on search query
  const filteredEvents = events.filter(event => 
    event.event.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.transaction.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.initiator.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search events..."
          className="pl-8"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px]">DATE & TIME</TableHead>
              <TableHead>EVENT</TableHead>
              <TableHead>DETAILS</TableHead>
              <TableHead>TRANSACTION</TableHead>
              <TableHead>INITIATOR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event, index) => (
                <TableRow key={index}>
                  <TableCell className="font-mono text-xs">
                    {event.date}
                    <br />
                    {event.time}
                  </TableCell>
                  <TableCell className="font-medium">{event.event}</TableCell>
                  <TableCell>{event.details}</TableCell>
                  <TableCell>
                    <a 
                      href={`https://polygonscan.com/tx/${event.transaction}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {event.transaction}
                    </a>
                  </TableCell>
                  <TableCell>{event.initiator}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No events found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
