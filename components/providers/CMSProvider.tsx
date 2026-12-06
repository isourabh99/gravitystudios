"use client";

import React, { createContext, useContext } from "react";
import { FooterSettings, NavbarThemeItem } from "@/lib/cms/types";

const EMPTY_NAVBAR: NavbarThemeItem = {
  id: "default-navbar",
  name: "",
  isActive: true,
  columns: [],
  menuBoxes: [],
  logoType: "text",
  textLogo: {
    brandName: "",
    subText: "",
    fontWeight: "regular",
    uppercase: false,
    letterSpacing: "0.05em",
    orbitingDot: false,
  },
  imageLogo: { url: "", alt: "", height: 28 },
  menuBoxLabel: "",
  menuBoxCtaText: "",
  menuBoxCtaHref: "",
  showScrambleEffect: true,
  updatedAt: "",
};

const EMPTY_FOOTER: FooterSettings = {
  tagline: "",
  email: "",
  phone: "",
  linkedinUrl: "",
  githubUrl: "",
  twitterUrl: "",
  copyrightText: "",
};

interface CMSContextValue {
  navbar: NavbarThemeItem;
  footer: FooterSettings;
}

const CMSContext = createContext<CMSContextValue>({
  navbar: EMPTY_NAVBAR,
  footer: EMPTY_FOOTER,
});

export function CMSProvider({
  children,
  navbar,
  footer,
}: {
  children: React.ReactNode;
  navbar?: NavbarThemeItem;
  footer?: FooterSettings;
}) {
  return (
    <CMSContext.Provider
      value={{
        navbar: navbar || EMPTY_NAVBAR,
        footer: footer || EMPTY_FOOTER,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  return useContext(CMSContext);
}
