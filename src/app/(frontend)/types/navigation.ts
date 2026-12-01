export interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface NavCta {
  label: string;
  href: string;
}

export interface NavigationData {
  brand: {
    name: string;
    href: string;
  };
  links: NavItem[];
  cta: NavCta;
}