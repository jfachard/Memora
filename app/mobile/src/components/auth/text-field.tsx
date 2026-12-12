import { Text, TextInput, View, type TextInputProps } from "react-native";

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  return (
    <View className="gap-1.5">
      <Text className="font-sans-medium text-sm text-ink">{label}</Text>
      <TextInput
        placeholderTextColor="#8c8578"
        autoCapitalize="none"
        autoCorrect={false}
        className={`rounded-btn border bg-surface px-3.5 py-3 font-sans text-base text-ink ${
          error ? "border-danger" : "border-chrome"
        }`}
        {...inputProps}
      />
      {error ? (
        <Text className="font-sans text-sm text-danger">{error}</Text>
      ) : null}
    </View>
  );
}
