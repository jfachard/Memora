import { useLocalSearchParams } from "expo-router";
import { ScreenStub } from "../../../src/components/screen-stub";

export default function DeckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenStub
      title="Deck"
      subtitle={`Stub for deck “${id}”`}
      links={[
        { href: "/", label: "← Dashboard" },
        { href: `/review/${id}`, label: "Review this deck →" },
      ]}
    />
  );
}
