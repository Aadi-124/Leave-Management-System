import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models";

// ================================================================
// HOW LOGIN WORKS (read this first)
//
// 1. The employee logs in with email and password.
// 2. The server creates a "token": a signed text that contains the user's id.
//    (createToken below)
// 3. The browser saves the token and sends it with every request, like this:
//       Authorization: Bearer <token>
// 4. Before a protected route runs, requireAuth (below) checks the token.
//    If it is good, the route knows WHO is asking and can trust it.
//    If it is not good, the request is stopped with a 401 error.
// ================================================================

// A normal Express request, plus the signed-in employee.
// requireAuth fills in "user". Routes read it as req.user.
export interface AuthRequest extends Request {
  user?: {
    id: string;
    teamId: string | null;
  };
}

// The secret key used to sign and check tokens. It comes from server/.env.
// Only our server knows it, so nobody else can make a valid token.
const secret = process.env.JWT_ACCESS_SECRET as string;

// ----------------------------------------------------------------
// STEP 2: make a token for an employee (called when they log in)
// ----------------------------------------------------------------
export function createToken(userId: string) {
  const payload = { sub: userId }; // "sub" is the standard name for "who this token is for"
  const options = { expiresIn: "7d" } as const; // after 7 days they must log in again

  return jwt.sign(payload, secret, options);
}

// ----------------------------------------------------------------
// STEP 4: check the token before a route runs
// Use it like:  router.get("/leaves", requireAuth, (req, res) => { ... })
// ----------------------------------------------------------------
export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {

  // 1. Find the token in the "Authorization" header.
  //    The header looks like "Bearer abc123", so we remove the word "Bearer ".
  const authorizationHeader = req.headers.authorization || "";
  const token = authorizationHeader.replace("Bearer ", "");

  // 2. No token at all: the employee is not logged in.
  if (token === "") {
    return res.status(401).json({ message: "Please sign in" });
  }

  // 3. Check that the token is real and not expired.
  //    jwt.verify throws an error if the token is fake, changed or too old.
  let userId: string;

  try {
    const payload = jwt.verify(token, secret) as { sub: string };
    userId = payload.sub;
  } catch (error) {
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }

  // 4. Load the employee from the database.
  //    We do this so a deleted or disabled account stops working right away,
  //    even if its token has not expired yet.
  const user = await User.findById(userId);

  if (!user) {
    return res.status(401).json({ message: "Account not found" });
  }

  if (!user.active) {
    return res.status(401).json({ message: "Account is disabled" });
  }

  // 5. All good. Remember who is asking, so the route can use req.user.id.
  //    Routes always use this id, never an id sent by the browser.
  req.user = {
    id: user.id,
    teamId: user.teamId ? String(user.teamId) : null,
  };

  // 6. Continue to the actual route.
  next();
}
