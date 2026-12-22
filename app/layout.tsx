import "./style.css";
export const metadata = {
  title: "TokenTrim • LLM cost calculator",
  description:
    "Estimate monthly text API costs by model, request volume and token usage.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
