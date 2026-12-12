import { ScreenStub } from "../../src/components/screen-stub";

export default function StatsScreen() {
  return (
    <ScreenStub
      title="Stats"
      subtitle="Stub — streak & history later"
      links={[{ href: "/", label: "← Dashboard" }]}
    />
  );
}
