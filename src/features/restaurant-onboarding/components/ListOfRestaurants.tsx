"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
  Loader2,
  TrendingUp,
  TrendingDown,
  AlertCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type RestaurantStatus = "PROVISIONING" | "BUILDOUT" | "OPERATING" | "PAUSED" | "ARCHIVED";

type RestaurantRow = {
  id: string;
  name: string;
  location: string;
  status: RestaurantStatus;
  revenue: number;
  netProfit: number;
  margin: number;
  rmintFees: number;
  createdAt: string;
};

type PortfolioTotals = {
  totalRestaurants: number;
  operatingCount: number;
  revenue: number;
  netProfit: number;
  rmintFees: number;
};

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_DISPLAY: Record<RestaurantStatus, { label: string; dot: string; badge: string }> = {
  OPERATING: { label: "Active", dot: "bg-green-500", badge: "bg-green-100 text-green-700 border-green-300" },
  BUILDOUT:  { label: "Buildout", dot: "bg-blue-500", badge: "bg-blue-100 text-blue-700 border-blue-300" },
  PROVISIONING: { label: "Setup", dot: "bg-yellow-500", badge: "bg-yellow-100 text-yellow-700 border-yellow-300" },
  PAUSED:    { label: "Paused", dot: "bg-orange-400", badge: "bg-orange-100 text-orange-700 border-orange-300" },
  ARCHIVED:  { label: "Archived", dot: "bg-gray-400", badge: "bg-gray-100 text-gray-600 border-gray-300" },
};

const ITEMS_PER_PAGE = 5;

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ListOfRestaurants() {
  const router = useRouter();
  const [restaurants, setRestaurants] = React.useState<RestaurantRow[]>([]);
  const [totals, setTotals] = React.useState<PortfolioTotals | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [currentPage, setCurrentPage] = React.useState(1);

  React.useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/restaurants", { credentials: "include" });
        if (!res.ok) throw new Error(`Failed to load restaurants (${res.status})`);
        const data = await res.json();
        setRestaurants(data.restaurants ?? []);
        setTotals(data.totals ?? null);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const filtered = React.useMemo(
    () =>
      restaurants
        .filter((r) => r.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter((r) => statusFilter === "all" || r.status === statusFilter),
    [restaurants, searchTerm, statusFilter]
  );

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-destructive">
        <AlertCircle className="h-8 w-8" />
        <p className="text-sm">{error}</p>
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Utensils className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-semibold">Restaurant Portfolio</h1>
        </div>
        <Button onClick={() => router.push("/admin/restaurants/onboard")}>
          <PlusCircle className="mr-2 h-4 w-4" /> Onboard New
        </Button>
      </div>

      {/* Portfolio summary cards */}
      {totals && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg border p-4">
            <p className="text-xs text-muted-foreground mb-1">Restaurants</p>
            <p className="text-2xl font-bold">{totals.totalRestaurants}</p>
            <p className="text-xs text-muted-foreground">{totals.operatingCount} operating</p>
          </div>
          <div className="bg-card rounded-lg border p-4">
            <p className="text-xs text-muted-foreground mb-1">MTD Revenue</p>
            <p className="text-2xl font-bold text-green-600">{fmt(totals.revenue)}</p>
          </div>
          <div className="bg-card rounded-lg border p-4">
            <p className="text-xs text-muted-foreground mb-1">MTD Net Profit</p>
            <p className={`text-2xl font-bold ${totals.netProfit >= 0 ? "text-green-600" : "text-destructive"}`}>
              {totals.netProfit >= 0 ? <TrendingUp className="inline h-4 w-4 mr-1" /> : <TrendingDown className="inline h-4 w-4 mr-1" />}
              {fmt(totals.netProfit)}
            </p>
          </div>
          <div className="bg-card rounded-lg border p-4">
            <p className="text-xs text-muted-foreground mb-1">RMINT Fees MTD</p>
            <p className="text-2xl font-bold text-primary">{fmt(totals.rmintFees)}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-card p-4 sm:p-6 rounded-lg shadow space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search restaurants..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); setCurrentPage(1); }}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="OPERATING">Active</SelectItem>
              <SelectItem value="BUILDOUT">Buildout</SelectItem>
              <SelectItem value="PROVISIONING">Setup</SelectItem>
              <SelectItem value="PAUSED">Paused</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[220px] min-w-[180px]">Restaurant</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">MTD Revenue</TableHead>
              <TableHead className="text-right">Net Profit</TableHead>
              <TableHead className="text-right">Margin</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                  {restaurants.length === 0
                    ? "No restaurants yet. Onboard your first restaurant to get started."
                    : "No restaurants match your filters."}
                </TableCell>
              </TableRow>
            )}
            {paginated.map((r) => {
              const statusInfo = STATUS_DISPLAY[r.status] ?? STATUS_DISPLAY.PROVISIONING;
              const isOperating = r.status === "OPERATING" || r.status === "PAUSED";
              return (
                <TableRow key={r.id} className="cursor-pointer hover:bg-muted/40" onClick={() => router.push(`/admin/restaurants/${r.id}/overview`)}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Utensils className="h-4 w-4 text-primary" />
                      </div>
                      <div className="font-medium truncate max-w-[140px]">{r.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.location}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${statusInfo.badge} font-medium`}>
                      <span className={`inline-block w-2 h-2 rounded-full mr-2 ${statusInfo.dot}`} />
                      {statusInfo.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {isOperating ? (
                      <span className="text-green-600">{fmt(r.revenue)}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {isOperating ? (
                      <span className={r.netProfit >= 0 ? "text-green-600" : "text-destructive"}>
                        {fmt(r.netProfit)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {isOperating && r.revenue > 0 ? (
                      <span className={`text-sm font-medium ${r.margin >= 15 ? "text-green-600" : r.margin >= 5 ? "text-yellow-600" : "text-destructive"}`}>
                        {r.margin.toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => router.push(`/admin/restaurants/${r.id}/overview`)}
                    >
                      Manage Hub
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
            {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} restaurants
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e: React.MouseEvent) => { e.preventDefault(); if (currentPage > 1) setCurrentPage(currentPage - 1); }}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
                  isActive={false}
                />
              </PaginationItem>
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                const show = totalPages <= 5 || pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);
                const ellipsisStart = pageNum === currentPage - 2 && currentPage > 3 && totalPages > 5;
                const ellipsisEnd = pageNum === currentPage + 2 && currentPage < totalPages - 2 && totalPages > 5;
                if (show) {
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink href="#" onClick={(e: React.MouseEvent) => { e.preventDefault(); setCurrentPage(pageNum); }} isActive={currentPage === pageNum}>
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }
                if (ellipsisStart || ellipsisEnd) return <PaginationEllipsis key={`e-${pageNum}`} />;
                return null;
              })}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e: React.MouseEvent) => { e.preventDefault(); if (currentPage < totalPages) setCurrentPage(currentPage + 1); }}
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
