import type { MathfieldElement } from "mathlive";

declare global {
  interface Window {
    mathVirtualKeyboard?: {
      show: () => void;
      hide: () => void;
    };
  }

  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<
        React.HTMLAttributes<MathfieldElement>,
        MathfieldElement
      >;
    }
  }
}

export {};
