// This is a Server Component by default

import { PaymentFlowOrchestrator } from "./components/PaymentFlowOrchestrator";

export default function PaymentPage() {
  return (
    <main className="max-w-full bg-background min-h-screen flex items-start justify-center py-12"> 
      <div className="w-full max-w-[550px] bg-card rounded-lg shadow-md overflow-hidden p-6"> 
        <h1 className="text-2xl font-bold mb-6 text-foreground">Payment</h1>
        <PaymentFlowOrchestrator />
      </div>
    </main>
  );
}
