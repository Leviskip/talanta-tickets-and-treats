import { createFileRoute } from "@tanstack/react-router";
import kenyanFlag from "@/assets/kenyan-flag.png.asset.json";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Talanta Sports City" },
      { name: "description", content: "Talanta Sports City." },
      { property: "og:title", content: "Talanta Sports City" },
      { property: "og:description", content: "Talanta Sports City." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: "#fcfbf8" }}
    >
      <main className="flex flex-1 items-center justify-center">
        <img
          data-lovable-blank-page-placeholder="REMOVE_THIS"
          src="https://cdn.gpteng.co/blank-app-v1.svg"
          alt="Your app will live here!"
        />
      </main>
      <footer className="flex w-full justify-center border-t border-border bg-white px-6 py-3">
        <img
          src={kenyanFlag.url}
          alt="Kenyan flag"
          width={200}
          height={250}
          className="h-12 w-auto object-contain"
        />
      </footer>
    </div>
  );
}
