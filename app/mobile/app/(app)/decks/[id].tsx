import { useLocalSearchParams } from "expo-router";
import { ArrowLeft, Layers, Play } from "lucide-react-native";
import { ScreenStub } from "../../../src/components/screen-stub";

export default function DeckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenStub
      title="Deck"
      subtitle={`Stub for deck “${id}”`}
      icon={Layers}
      links={[
        { href: "/", label: "Dashboard", icon: ArrowLeft },
        { href: `/review/${id}`, label: "Review this deck", icon: Play },
      ]}
    />
  );
}
