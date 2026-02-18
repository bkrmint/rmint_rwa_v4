'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  getSortedRowModel,
  ColumnFiltersState,
  getFilteredRowModel,
  VisibilityState,
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'; // Assuming Shadcn UI table components are here

import { Transaction } from '../types'; // Import the Transaction type
import { Badge } from '@/components/ui/badge'; // For status
import { ArrowUpDown, Copy, ExternalLink } from 'lucide-react'; // For sorting and actions
import { Button } from '@/components/ui/button'; // For actions

interface TransactionTableProps {
  data: Transaction[];
}

// Helper to format currency
const formatCurrency = (amount: number | null, currencyCode: string = 'USD') => {
  if (amount === null || amount === undefined) return '---';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
};

// Helper to format crypto amount
const formatCrypto = (amount: number | null, symbol: string | null) => {
  if (amount === null || amount === undefined || !symbol) return '---';
  // Adjust precision as needed, e.g., based on crypto type
  const precision = symbol === 'BTC' ? 8 : symbol === 'ETH' ? 6 : 4;
  return `${amount.toFixed(precision)} ${symbol.toUpperCase()}`;
};

export const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: 'dateTime',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Date & Time
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const date = new Date(row.getValue('dateTime'));
      return <div className="text-sm">{date.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'asset',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Asset
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="font-medium">{row.getValue('asset')}</div>,
  },
  {
    id: 'typeDescription', // Custom ID as we're combining fields
    header: 'Type / Description',
    cell: ({ row }) => {
      const transaction = row.original;
      return (
        <div className="text-sm">
          <div className="font-medium">{transaction.type}</div>
          {transaction.descriptionLines.map((line, index) => (
            <div key={index} className="text-xs text-muted-foreground">
              {line}
            </div>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: 'amountFiat',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="text-right -mr-4 block w-full"
      >
        Amount (Fiat)
        <ArrowUpDown className="ml-2 h-4 w-4 inline" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-right font-medium">
        {formatCurrency(row.getValue('amountFiat'))}
      </div>
    ),
  },
  {
    id: 'amountCrypto', // Custom ID
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="text-right -mr-4 block w-full"
      >
        Amount (Crypto)
        <ArrowUpDown className="ml-2 h-4 w-4 inline" />
      </Button>
    ),
    cell: ({ row }) => {
      const transaction = row.original;
      return (
        <div className="text-right font-medium">
          {formatCrypto(transaction.amountCrypto, transaction.cryptoSymbol)}
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Status
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const transaction = row.original;
      let badgeVariant: "default" | "secondary" | "destructive" | "outline" = 'default';
      switch (transaction.status) {
        case 'Completed': badgeVariant = 'default'; break; // Or 'success' if you have a success variant
        case 'Pending':
        case 'Pending Wallet Confirmation':
        case 'Funds Clearing': badgeVariant = 'secondary'; break; // Or 'warning'
        case 'Failed': badgeVariant = 'destructive'; break;
      }
      return (
        <div>
          <Badge variant={badgeVariant}>{transaction.status}</Badge>
          {transaction.statusDetails && (
            <div className="text-xs text-muted-foreground mt-1">
              {transaction.statusDetails}
            </div>
          )}
        </div>
      );
    },
  },
  {
    id: 'detailsId',
    header: 'Details / ID',
    cell: ({ row }) => {
      const transaction = row.original;
      const id = transaction.transactionIdOrReference;
      return (
        <div className="text-sm">
          {id ? (
            <div className="flex items-center space-x-1">
              <span className="font-mono text-xs truncate max-w-[100px]" title={id}>{id}</span>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => navigator.clipboard.writeText(id)} title="Copy ID">
                <Copy className="h-3 w-3" />
              </Button>
              {transaction.detailsLink && transaction.detailsLink !== '#' && (
                <a href={transaction.detailsLink} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-6 w-6" title="View Details">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </a>
              )}
            </div>
          ) : (
            '---'
          )}
          {transaction.status === 'Failed' && transaction.detailsLink === '#' && (
             <Button variant="link" size="sm" className="p-0 h-auto text-xs mt-1">
                View Details
             </Button>
          )}
        </div>
      );
    },
  },
  // Optional: Row actions (e.g., view details, repeat transaction)
  // {
  //   id: 'actions',
  //   cell: ({ row }) => {
  //     const transaction = row.original;
  //     return (
  //       <DropdownMenu>
  //         <DropdownMenuTrigger asChild>
  //           <Button variant="ghost" className="h-8 w-8 p-0">
  //             <span className="sr-only">Open menu</span>
  //             <MoreHorizontal className="h-4 w-4" />
  //           </Button>
  //         </DropdownMenuTrigger>
  //         <DropdownMenuContent align="end">
  //           <DropdownMenuLabel>Actions</DropdownMenuLabel>
  //           <DropdownMenuItem onClick={() => navigator.clipboard.writeText(transaction.id)}>
  //             Copy Transaction ID
  //           </DropdownMenuItem>
  //           <DropdownMenuSeparator />
  //           <DropdownMenuItem>View details</DropdownMenuItem>
  //         </DropdownMenuContent>
  //       </DropdownMenu>
  //     );
  //   },
  // },
];

export function TransactionTable({ data }: TransactionTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {/* Pagination will be added here later */}
    </div>
  );
}
