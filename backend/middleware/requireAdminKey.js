import { createHash, timingSafeEqual } from "crypto";

const hash = (value) => createHash("sha256").update(value).digest();

// Only lets a request through if its x-admin-key header matches ADMIN_API_KEY.
// With no ADMIN_API_KEY set, every request is refused.
const requireAdminKey = (req, res, next) => {
  const expected = process.env.ADMIN_API_KEY;
  const provided = req.get("x-admin-key");

  if (!expected || !provided || !timingSafeEqual(hash(provided), hash(expected))) {
    return res.status(401).json({ success: false, message: "A valid admin key is required" });
  }
  next();
};

export default requireAdminKey;
