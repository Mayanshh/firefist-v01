import { getAboutPageData } from "@/lib/getAboutPageData";
import AboutHero from "./AboutHero";
import AboutStatement from "./AboutStatement";
import AboutIndustries from "./AboutIndustries";
import AboutMarquee from "./AboutMarquee";
import AboutServices from "./AboutServices";
import AboutTeam from "./AboutTeam";
import AboutRoster from "./AboutRoster";

export default async function AboutPage() {
  const d = await getAboutPageData();
  return (
    <main
      className="bg-surface font-display text-ink"
      // pin the reference's light palette (globals.css currently swaps palettes in light mode)
      style={{ ["--surface" as string]: "#FFFFFF", ["--ink" as string]: "#111111", ["--ink-muted" as string]: "#9b9797", ["--border" as string]: "#E5E5E5" }}
    >
      <AboutHero scenes={d.scenes} />
      <AboutStatement text={d.statement} video={d.statementVideo} />
      <AboutIndustries intro={d.industriesIntro} items={d.industries} />
      <AboutMarquee brands={d.brands} />
      <AboutServices services={d.services} />
      <AboutTeam intro={d.teamIntro} team={d.team} />
      <AboutRoster title={d.rosterTitle} bg={d.rosterBg} items={d.roster} />
    </main>
  );
}
