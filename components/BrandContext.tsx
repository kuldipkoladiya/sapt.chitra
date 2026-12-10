"use client";

import { createContext, useContext } from "react";

const BrandContext = createContext<{ logoImage: string }>({
  logoImage: "/images/logo.png",
});

export function BrandProvider({
  logoImage,
  children,
}: {
  logoImage: string;
  children: React.ReactNode;
}) {
  return (
    <BrandContext.Provider value={{ logoImage }}>
      {children}
    </BrandContext.Provider>
  );
}

export function useBrandLogo(): string {
  return useContext(BrandContext).logoImage;
}
