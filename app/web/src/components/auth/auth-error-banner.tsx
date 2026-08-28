export function AuthErrorBanner({ message }: { message: string }) {
  return (
    <p
      className="memora-field-error"
      style={{
        padding: "10px 12px",
        borderRadius: "var(--memora-radius-btn-lg)",
        background: "rgb(176 57 38 / 0.08)",
        border: "1px solid rgb(176 57 38 / 0.25)",
      }}
    >
      {message}
    </p>
  );
}
