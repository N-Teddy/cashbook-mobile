/// <reference types="expo/types" />

declare module '*.module.css' {
  export const unstable_styles: { readonly [key: string]: object };
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module '*.css';
