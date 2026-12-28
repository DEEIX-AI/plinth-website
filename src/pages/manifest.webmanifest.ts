export function GET() {
  return Response.json({
    name: "Plinth",
    short_name: "Plinth",
    description: "Write and format Markdown in your local folders with Plinth.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#4c50fa",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  });
}
