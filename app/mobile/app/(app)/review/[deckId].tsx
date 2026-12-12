import { useLocalSearchParams } from "expo-router";
import { ScreenStub } from "../../../src/components/screen-stub";

export default function ReviewScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();

  return (
    <ScreenStub
      title="Review"
      subtitle={`Stub session for deck “${deckId}” — #16`}
      links={[
        { href: "/", label: "← Dashboard" },
        { href: `/decks/${deckId}`, label: "Back to deck →" },
      ]}
    />
  );
}
