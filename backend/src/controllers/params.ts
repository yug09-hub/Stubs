import { Request } from 'express';

/** Reads the ":id" part of the URL as a plain string (Express types allow string | string[]). */
export const idParam = (req: Request): string => String(req.params.id);
