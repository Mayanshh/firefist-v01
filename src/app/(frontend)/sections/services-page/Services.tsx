import { getServicesData } from "@/lib/getServicesData";
import { ServicesClient } from "./ServicesClient";

export default async function Services() {
  const data = await getServicesData();
  return <ServicesClient data={data} />;
}
