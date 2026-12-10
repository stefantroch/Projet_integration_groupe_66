// Gabarit HTML de la version web (export statique Expo).
// lang="fr" : le lecteur d'écran lit le contenu avec une voix française (WCAG 3.1.1).
// Le viewport n'interdit pas le zoom, pour que l'utilisateur puisse agrandir (WCAG 1.4.4).
import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
