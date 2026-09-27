import { COMPANY_NAME } from "../../content/defaults";
import { StatusPage } from "../status-page";

export default function MarketingNotFound() {
  return (
    <StatusPage withinMain eyebrow="Route not found" title="This stop is not on the route.">
      <p>Check the address, return home, or contact {COMPANY_NAME}.</p>
    </StatusPage>
  );
}
