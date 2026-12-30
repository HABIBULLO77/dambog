import cors from "cors";
import express from "express";
import path from "path";
import router from "./router";
import routerAdmin from "./router-admin";
import morgan from "morgan";
import { MORGAN_FORMAT } from "./libs/config";

import session from "express-session";
import ConnectMongoDB from "connect-mongodb-session";
import { T } from "./libs/types/common";
import cookieParser from "cookie-parser";

const MongoDBStore = ConnectMongoDB(session);
const store = new MongoDBStore({
  uri: String(process.env.MONGO_URL),
  collection: "sessions",
});

/** 1-Entrance **/
const app = express();
// Render, Railway etc. put the app behind a proxy: trust it so secure cookies work
app.set("trust proxy", 1);

// Health check for the hosting platform (and a quick way to see the server is up)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static("./uploads"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// Only allow the frontend URL(s) from .env to send cookies; any origin in development
app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true,
  })
);
app.use(cookieParser());
app.use(morgan(MORGAN_FORMAT));
/** 2-Sessions **/
app.use(
  session({
    secret: String(process.env.SESSION_SECRET),
    cookie: {
      maxAge: 1000 * 3600 * 6, // 6 hours
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
    },
    store: store,
    resave: true, // refreshes the session expiry
    saveUninitialized: true,
  })
);

app.use(function (req, res, next) {
  const sessionInstance = req.session as T;
  res.locals.member = sessionInstance.member;
  next();
});

/** 3-Views **/
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

/** 4-Routers **/
app.use("/admin", routerAdmin); // SSR: EJS
app.use("/", router); // Middleware Design Pattern SPA: REACT

export default app;
