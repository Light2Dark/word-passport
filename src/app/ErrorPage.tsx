import { isRouteErrorResponse, useRouteError } from "react-router";

export function ErrorPage() {
  const error = useRouteError();
  let message = "Something went wrong.";
  if (isRouteErrorResponse(error)) {
    message = `${String(error.status)} ${error.statusText}`;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <main className="grid min-h-dvh place-items-center px-6 py-16 text-center">
      <div>
        <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.14em] text-orange-deep uppercase">
          Word Passport · error
        </p>
        <h1 className="mb-4 font-display text-4xl font-bold tracking-tight">We lost the page.</h1>
        <p className="mb-6 text-sm text-ink-soft">{message}</p>
        <a href="/" className="font-bold underline">
          Back to Word Passport
        </a>
      </div>
    </main>
  );
}
