import { CookieOptions } from "express";

export const AUTH_TIMER = 24;

const isProduction = process.env.NODE_ENV === "production";

/**
 * Options for the accessToken cookie.
 * httpOnly: JavaScript in the browser cannot read the token (protects against XSS token theft).
 * secure + sameSite "none" in production: needed when frontend and backend are on different domains (HTTPS only).
 */
export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: AUTH_TIMER * 3600 * 1000,
};
export const MORGAN_FORMAT = `:method :url  :response-time [:status] \n`;

import mongoose from "mongoose";
export const shapeIntoMongooseObjectId = (target: any) => {
  return typeof target === "string"
    ? new mongoose.Types.ObjectId(target)
    : target;
};
