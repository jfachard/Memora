import type { ReactNode } from "react";
import { MemoraLogo } from "./logo";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="memora-auth-page">
      <div className="memora-auth-card">
        <header className="memora-auth-header">
          <MemoraLogo />
          <h1 className="memora-auth-title">{title}</h1>
          <p className="memora-auth-subtitle">{subtitle}</p>
        </header>
        {children}
        <footer className="memora-auth-footer">{footer}</footer>
      </div>
    </div>
  );
}
