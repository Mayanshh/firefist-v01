import { getNavigationData } from '@/lib/getNavigation';
import { NavbarClient } from './NavbarClient';

export async function Navbar() {
  const navData = await getNavigationData();
  return <NavbarClient data={navData} />;
}