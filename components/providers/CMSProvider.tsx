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

export interface FooterProjectLink {
  name: string;
  href: string;
}

interface CMSContextValue {
  navbar: NavbarThemeItem;
  footer: FooterSettings;
  footerProjects: FooterProjectLink[];
}

const CMSContext = createContext<CMSContextValue>({
  navbar: EMPTY_NAVBAR,
  footer: EMPTY_FOOTER,
  footerProjects: [],
});

export function CMSProvider({
  children,
  navbar,
  footer,
  footerProjects,
}: {
  children: React.ReactNode;
  navbar?: NavbarThemeItem;
  footer?: FooterSettings;
  footerProjects?: FooterProjectLink[];
}) {
  return (
    <CMSContext.Provider
      value={{
        navbar: navbar || EMPTY_NAVBAR,
        footer: footer || EMPTY_FOOTER,
        footerProjects: footerProjects || [],
      }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  return useContext(CMSContext);
}
