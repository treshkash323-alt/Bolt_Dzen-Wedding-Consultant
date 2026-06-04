/** Только для подсветки в VS Code. На Supabase Edge выполняется в Deno. */
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve: (
    handler: (req: Request) => Response | Promise<Response>,
  ) => void;
};
