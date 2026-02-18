"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Search,
  PlusCircle,
  Utensils,
  Flame,
  Pizza
} from "lucide-react";

type Restaurant = {
  id: string;
  icon: React.ElementType;
  iconBg: string;
  name: string;
  cuisine: string;
  rmotSymbol: string;
  status: "Active" | "Funding" | "Setup";
  aiHealthScore: number | null;
  aiHealthScoreText: string | null;
  totalRaised: number;
  goal: number;
};

const sampleRestaurants: Restaurant[] = [
  {
    id: "1",
    icon: Utensils,
    iconBg: "bg-blue-500",
    name: "Bistro Nouveau",
    cuisine: "French Cuisine",
    rmotSymbol: "RMOT-BNM",
    status: "Active",
    aiHealthScore: 85,
    aiHealthScoreText: "(Good)",
    totalRaised: 250000,
    goal: 300000,
  },
  {
    id: "2",
    icon: Flame,
    iconBg: "bg-orange-500",
    name: "Sunset Grill",
    cuisine: "American BBQ",
    rmotSymbol: "RMOT-SNG",
    status: "Funding",
    aiHealthScore: 78,
    aiHealthScoreText: "(Fair)",
    totalRaised: 325000,
    goal: 500000,
  },
  {
    id: "3",
    icon: Pizza,
    iconBg: "bg-red-500",
    name: "La Pizzeria Divina",
    cuisine: "Italian Pizza",
    rmotSymbol: "RMOT-LPD",
    status: "Setup",
    aiHealthScore: null,
    aiHealthScoreText: null,
    totalRaised: 0,
    goal: 500000,
  },
];

const ITEMS_PER_PAGE = 3;

export function ListOfRestaurants() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [healthScoreFilter, setHealthScoreFilter] = React.useState("all");
  const [currentPage, setCurrentPage] = React.useState(1);

  const filteredRestaurants = sampleRestaurants
    .filter((restaurant) =>
      restaurant.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(
      (restaurant) => statusFilter === "all" || restaurant.status.toLowerCase() === statusFilter.toLowerCase()
    );

  const totalPages = Math.ceil(filteredRestaurants.length / ITEMS_PER_PAGE);
  const paginatedRestaurants = filteredRestaurants.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusBadgeInfo = (status: Restaurant["status"]) => {
    switch (status) {
      case "Active":
        return { dot: "bg-green-500", textAndBorder: "bg-green-100 text-green-700 border-green-300" };
      case "Funding":
        return { dot: "bg-yellow-500", textAndBorder: "bg-yellow-100 text-yellow-700 border-yellow-300" };
      case "Setup":
        return { dot: "bg-blue-500", textAndBorder: "bg-blue-100 text-blue-700 border-blue-300" };
      default:
        return { dot: "bg-gray-500", textAndBorder: "bg-gray-100 text-gray-700 border-gray-300" };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Utensils className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-semibold">Restaurant Portfolio</h1>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Onboard New
        </Button>
      </div>

      <div className="bg-card p-4 sm:p-6 rounded-lg shadow space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search restaurants..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => {setStatusFilter(value); setCurrentPage(1);}}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Funding">Funding</SelectItem>
              <SelectItem value="Setup">Setup</SelectItem>
            </SelectContent>
          </Select>
          <Select value={healthScoreFilter} onValueChange={(value) => {setHealthScoreFilter(value); setCurrentPage(1);}}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Filter by AI Health Score" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Health Scores</SelectItem>
              <SelectItem value="good">Good (80+)</SelectItem>
              <SelectItem value="fair">Fair (60-79)</SelectItem>
              <SelectItem value="poor">Poor (&lt;60)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px] min-w-[200px]">Restaurant Name</TableHead>
              <TableHead>RMOT Symbol</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>AI Health Score</TableHead>
              <TableHead>Total Raised</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedRestaurants.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                  No restaurants found.
                </TableCell>
              </TableRow>
            )}
            {paginatedRestaurants.map((restaurant) => {
              const IconComponent = restaurant.icon;
              const statusInfo = getStatusBadgeInfo(restaurant.status);
              return (
                <TableRow key={restaurant.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${restaurant.iconBg}`}>
                        <IconComponent className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <div className="font-medium">{restaurant.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {restaurant.cuisine}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{restaurant.rmotSymbol}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${statusInfo.textAndBorder} font-medium`}>
                       <span className={`inline-block w-2 h-2 rounded-full mr-2 ${statusInfo.dot}`}></span>
                      {restaurant.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {restaurant.aiHealthScore !== null ? (
                      <span className={`font-medium ${restaurant.aiHealthScore >= 80 ? 'text-green-600' : restaurant.aiHealthScore >=60 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {restaurant.aiHealthScore}{' '}
                        {restaurant.aiHealthScoreText && <span className="text-xs text-muted-foreground font-normal">
                          {restaurant.aiHealthScoreText}
                        </span>}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {`$${(restaurant.totalRaised / 1000).toFixed(0)}k`} /
                        {` $${(restaurant.goal / 1000).toFixed(0)}k`}
                      </span>
                      <Progress
                        value={(restaurant.totalRaised / restaurant.goal) * 100}
                        className="h-1.5 mt-1 bg-muted"
                        indicatorClassName={statusInfo.dot}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="default" size="sm" onClick={() => router.push(`/admin/restaurants/${restaurant.id}/overview`)}>
                      Manage Hub
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {totalPages > 0 && (
         <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredRestaurants.length)} of{' '}
            {filteredRestaurants.length} restaurants
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    if (currentPage > 1) handlePageChange(currentPage - 1);
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
                  isActive={false}
                />
              </PaginationItem>
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                const isCurrent = currentPage === pageNum;
                const showPageLink = totalPages <= 5 || 
                                     pageNum === 1 || 
                                     pageNum === totalPages || 
                                     (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);
                const showEllipsisStart = pageNum === currentPage - 2 && currentPage > 3 && totalPages > 5;
                const showEllipsisEnd = pageNum === currentPage + 2 && currentPage < totalPages - 2 && totalPages > 5;

                if (showPageLink) {
                    return (
                        <PaginationItem key={pageNum}>
                        <PaginationLink
                            href="#"
                            onClick={(e: React.MouseEvent) => {
                            e.preventDefault();
                            handlePageChange(pageNum);
                            }}
                            isActive={isCurrent}
                        >
                            {pageNum}
                        </PaginationLink>
                        </PaginationItem>
                    );
                } else if (showEllipsisStart || showEllipsisEnd) {
                    return <PaginationEllipsis key={`ellipsis-${pageNum}`} />;
                }
                return null;
              })}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    if (currentPage < totalPages) handlePageChange(currentPage + 1);
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined}
                  isActive={false}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}

export default ListOfRestaurants;
