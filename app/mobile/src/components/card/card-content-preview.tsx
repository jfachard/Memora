import { useMemo, useState } from "react";
import { Image, Text, useWindowDimensions, View } from "react-native";
import RenderHTML from "react-native-render-html";
import { WebView } from "react-native-webview";
import {
  buildCardPreviewDocument,
  hasMathContent,
  htmlToPlainPreview,
  isHtmlContent,
  renderCardHtml,
  toEditorContent,
} from "../../lib/card-content";
import { colors } from "../../theme/tokens";

type CardContentPreviewProps = {
  text: string;
  imageUrl?: string | null;
  emptyLabel?: string;
  compact?: boolean;
};

export function CardContentPreview({
  text,
  imageUrl,
  emptyLabel = "Empty",
  compact = false,
}: CardContentPreviewProps) {
  const { width: windowWidth } = useWindowDimensions();
  const trimmed = text.trim();
  const [webHeight, setWebHeight] = useState(compact ? 36 : 72);

  const useKatexWebView = useMemo(() => {
    if (!trimmed) return false;
    // KaTeX HTML needs a real WebView; also use it for full review HTML.
    return hasMathContent(trimmed) || (!compact && isHtmlContent(trimmed));
  }, [compact, trimmed]);

  const bodyHtml = useMemo(() => {
    if (!trimmed) return "";
    if (isHtmlContent(trimmed)) return renderCardHtml(trimmed);
    return renderCardHtml(toEditorContent(trimmed));
  }, [trimmed]);

  const documentHtml = useMemo(() => {
    if (!useKatexWebView || !trimmed) return "";
    return buildCardPreviewDocument(trimmed, {
      fontSize: compact ? 15 : 22,
      color: colors.ink,
      textAlign: compact ? "left" : "center",
    });
  }, [compact, trimmed, useKatexWebView]);

  const empty = trimmed.length === 0 || htmlToPlainPreview(trimmed).length === 0;
  const contentWidth = Math.max(180, windowWidth - (compact ? 72 : 96));
  const fontSize = compact ? 15 : 22;

  return (
    <View className="w-full">
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{
            width: "100%",
            height: compact ? 96 : 140,
            borderRadius: 10,
            marginBottom: 10,
          }}
          resizeMode="contain"
        />
      ) : null}

      {empty ? (
        <Text
          className={`font-sans text-muted ${compact ? "text-base" : "text-lg"}`}
          style={{ textAlign: compact ? "left" : "center" }}
        >
          {emptyLabel}
        </Text>
      ) : useKatexWebView ? (
        <WebView
          originWhitelist={["*"]}
          source={{ html: documentHtml }}
          style={{
            width: "100%",
            height: webHeight,
            backgroundColor: "transparent",
          }}
          containerStyle={{ backgroundColor: "transparent" }}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          setBuiltInZoomControls={false}
          setDisplayZoomControls={false}
          androidLayerType="hardware"
          onMessage={(event) => {
            const next = Number(event.nativeEvent.data);
            if (Number.isFinite(next) && next > 0) {
              setWebHeight(Math.ceil(next));
            }
          }}
        />
      ) : (
        <RenderHTML
          contentWidth={contentWidth}
          source={{ html: bodyHtml }}
          baseStyle={{
            color: colors.ink,
            fontSize,
            lineHeight: fontSize * 1.45,
            textAlign: compact ? "left" : "center",
            fontFamily: "HankenGrotesk_400Regular",
          }}
          tagsStyles={{
            p: { marginTop: 0, marginBottom: compact ? 6 : 10 },
            strong: { fontFamily: "HankenGrotesk_700Bold" },
            b: { fontFamily: "HankenGrotesk_700Bold" },
            em: { fontStyle: "italic" },
            i: { fontStyle: "italic" },
            code: {
              fontFamily: "Menlo",
              fontSize: fontSize * 0.9,
              backgroundColor: colors.chrome,
              borderRadius: 6,
              paddingHorizontal: 4,
              paddingVertical: 1,
            },
            ul: { marginVertical: 6, paddingLeft: 18, textAlign: "left" },
            ol: { marginVertical: 6, paddingLeft: 18, textAlign: "left" },
            li: { marginBottom: 4, textAlign: "left" },
          }}
          defaultTextProps={{
            selectable: false,
          }}
        />
      )}
    </View>
  );
}
