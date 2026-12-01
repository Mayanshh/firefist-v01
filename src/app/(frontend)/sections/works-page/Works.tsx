import { getWorksData } from "@/lib/getWorksPageData";
import { WorksClient } from "./WorksClient";

export default async function Works() {
  const data = await getWorksData();

  return (
    <>
      {/* One full-screen, non-scrolling view: no footer below it. */}
      <style>{`body:has([data-immersive]) footer{display:none}`}</style>
      <WorksClient data={data} />
    </>
  );
}
