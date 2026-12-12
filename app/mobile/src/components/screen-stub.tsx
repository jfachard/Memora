import { Link, type Href } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/tokens";

type StubLink = {
  href: Href;
  label: string;
  icon?: LucideIcon;
};

type ScreenStubProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  links?: StubLink[];
  children?: ReactNode;
};

export function ScreenStub({
  title,
  subtitle,
  icon: Icon,
  links = [],
  children,
}: ScreenStubProps) {
  return (
    <SafeAreaView className="flex-1 bg-paper">
      <View className="flex-1 px-6 py-8">
        <View className="flex-row items-center gap-2.5">
          {Icon ? <Icon size={28} strokeWidth={1.5} color={colors.ink} /> : null}
          <Text className="font-display text-3xl text-ink">{title}</Text>
        </View>
        {subtitle ? (
          <Text className="mt-2 font-sans text-base text-muted">{subtitle}</Text>
        ) : null}

        {links.length > 0 ? (
          <View className="mt-8 gap-3">
            {links.map((link) => {
              const LinkIcon = link.icon;
              return (
                <Link key={String(link.href)} href={link.href} asChild>
                  <View className="flex-row items-center gap-2">
                    {LinkIcon ? (
                      <LinkIcon
                        size={16}
                        strokeWidth={1.75}
                        color={colors.accent}
                      />
                    ) : null}
                    <Text className="font-sans-medium text-base text-accent">
                      {link.label}
                    </Text>
                  </View>
                </Link>
              );
            })}
          </View>
        ) : null}

        {children}
      </View>
    </SafeAreaView>
  );
}
