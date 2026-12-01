export interface FooterLocation {
  id: string;
  city: string;
  addressLine1: string;
  addressLine2: string;
  timeZone: string;
}

export interface FooterLinkItem {
  id: string;
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterData {
  locationsHeading: string;
  locations: FooterLocation[];
  taglinePrimary: string;
  taglineSecondary: string;
  navLinks: FooterLinkItem[];
  socialLinks: FooterLinkItem[];
  contactLabel: string;
  contactEmail: string;
  legalLinks: FooterLinkItem[];
}