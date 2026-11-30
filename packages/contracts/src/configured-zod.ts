import { z } from "zod";

// Configure before any dependent module constructs a schema, including new files.
// Firefox reports even a caught code-generation attempt under the strict Web CSP.
z.config({ jitless: true });
export { z };
