import { Link, type Href } from "expo-router";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type StubLink = {
  href: Href;
  label: string;
};

type ScreenStubProps = {
  title: string;
  subtitle?: string;
  links?: StubLink[];
  children?: ReactNode;
};

export function ScreenStub({
  title,
  subtitle,
  links = [],
  children,
}: ScreenStubProps) {
  return (
    <SafeAreaView className="flex-1 bg-paper">
      <View className="flex-1 px-6 py-8">
        <Text className="font-display text-3xl text-ink">{title}</Text>
        {subtitle ? (
          <Text className="mt-2 font-sans text-base text-muted">{subtitle}</Text>
        ) : null}

        {links.length > 0 ? (
          <View className="mt-8 gap-3">
            {links.map((link) => (
              <Link
                key={String(link.href)}
                href={link.href}
                className="font-sans-medium text-base text-accent"
              >
                {link.label}
              </Link>
            ))}
          </View>
        ) : null}

        {children}
      </View>
    </SafeAreaView>
  );
}
