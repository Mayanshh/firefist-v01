import { getHeroData } from '@/lib/getHeroData';
import { HeroClient } from './HeroClient';

export async function Hero() {
  const heroData = await getHeroData();
  return <HeroClient data={heroData} />;
}