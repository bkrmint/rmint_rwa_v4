'use client'; // Required for Tanstack Table and potential client-side interactions

import React from 'react';
import { TransactionTable } from './components/TransactionTable'; // Import the table component
import { sampleTransactions } from './data'; // Import sample data

export default function TransactionHistoryPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Transaction History
        </h1>
        {/* Filters will go here later based on the image provided */}
      </header>
      <main>
        <TransactionTable data={sampleTransactions} />
        {/* <p className="text-center text-muted-foreground">
          Transaction table will be displayed here once implemented.
        </p> */}
      </main>
    </div>
  );
}