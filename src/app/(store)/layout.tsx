import React, { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Suspense fallback={
        <header className="h-16 border-b border-zinc-100 bg-white" />
      }>
        <Header />
      </Suspense>
      <main className="flex-grow">{children}</main>
      <Footer />
    </>
  );
}
