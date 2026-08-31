import { StatusPage } from "./status-page";

export default function NotFound() {
  return <StatusPage eyebrow="Route not found" title="This stop is not on the route."><p>Check the address, return home, or start a valet quote request.</p></StatusPage>;
}
