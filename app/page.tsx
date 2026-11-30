import { DiscoverView } from "@/components/DiscoverView";
import { curatedPicks } from "@/lib/curated";

export default function Home() {
  return <DiscoverView curatedPicks={curatedPicks} />;
}