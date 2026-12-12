import { useLocalSearchParams } from "expo-router";
import { ArrowLeft, Layers, Sparkles } from "lucide-react-native";
import { ScreenStub } from "../../../src/components/screen-stub";

export default function ReviewScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();

  return (
    <ScreenStub
      title="Review"
      subtitle={`Stub session for deck “${deckId}” — #16`}
      icon={Sparkles}
      links={[
        { href: "/", label: "Dashboard", icon: ArrowLeft },
        { href: `/decks/${deckId}`, label: "Back to deck", icon: Layers },
      ]}
    />
  );
}
