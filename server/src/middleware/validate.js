// Validates part of the request against a zod schema. The cleaned,
// typed values go to req.valid (Express 5 makes req.query read-only),
// and anything that doesn't match becomes a 400 with field-level messages.
import { badRequest } from "../utils/httpError.js";

export const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source] ?? {});

  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join(".") || source;
      fields[key] ??= issue.message;
    }
    return next(badRequest("Some fields need attention.", fields));
  }

  req.valid = { ...req.valid, [source]: result.data };
  next();
};
