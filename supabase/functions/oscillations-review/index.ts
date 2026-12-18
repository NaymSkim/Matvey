import { handle } from "../_shared/portal.ts";

Deno.serve((request) => handle(request, "oscillations-review"));
