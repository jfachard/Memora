import { useLocalSearchParams } from "expo-router";
import { ReviewSession } from "../../../src/components/review/review-session";

export default function ReviewScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();

  return <ReviewSession deckId={deckId} />;
}
