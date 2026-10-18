// Ambient type declarations for Supabase Edge Functions in VS Code / TypeScript editor

declare const Deno: {
  serve: (
    handler: (req: Request) => Promise<Response> | Response,
    options?: {
      port?: number;
      hostname?: string;
      onListen?: (params: { hostname: string; port: number }) => void;
      [key: string]: any;
    }
  ) => void;
  env: {
    get: (key: string) => string | undefined;
    set: (key: string, value: string) => void;
    has: (key: string) => boolean;
    delete: (key: string) => void;
    toObject: () => Record<string, string>;
    [key: string]: any;
  };
  [key: string]: any;
};

declare module "jsr:@supabase/functions-js/edge-runtime.d.ts" {}

declare module "jsr:@supabase/supabase-js@2" {
  export * from "@supabase/supabase-js";
}
