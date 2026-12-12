import { Image, Text, View } from "react-native";

const icon = require("../../../assets/brand/memora-icon.jpg");

type MemoraLogoProps = {
  size?: number;
};

export function MemoraLogo({ size = 36 }: MemoraLogoProps) {
  return (
    <View className="mb-6 flex-row items-center justify-center gap-2.5">
      <Image
        source={icon}
        style={{ width: size, height: size, borderRadius: 8 }}
        accessibilityIgnoresInvertColors
      />
      <Text className="font-display text-3xl text-ink">Memora</Text>
    </View>
  );
}
