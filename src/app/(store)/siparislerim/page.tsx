import { Suspense } from "react";
import OrdersClient from "./OrdersClient";

export default function OrdersHistoryPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-600" />
      </div>
    }>
      <OrdersClient />
    </Suspense>
  );
}
