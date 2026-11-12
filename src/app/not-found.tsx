import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24">
      <h1 className="text-5xl font-extrabold">This page does not exist</h1>
      <p className="mt-4 text-lg text-ink-soft">
        The link may be out of date, or the page may not be built yet. The home page has everything that is ready.
      </p>
      <ButtonLink href="/" size="lg" className="mt-8">
        Go to the home page
      </ButtonLink>
    </div>
  );
}
