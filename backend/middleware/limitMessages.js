const MINUTE = 60 * 1000;

/**
 * Lets each visitor send a few messages, and the site a set number a day in all,
 * so a script cannot flood the inbox or use up the email allowance.
 * The counts are kept in memory and start again when the server does.
 */
export const limitMessages = ({ each = 5, every = 15 * MINUTE, perDay = 80 } = {}) => {
  const visitors = new Map(); // address -> times of its recent messages
  let today = [];

  return (req, res, next) => {
    const now = Date.now();
    // Cloudflare, in front of Render, sets this header itself, so a visitor cannot fake it
    const visitor = req.get('cf-connecting-ip') || req.socket.remoteAddress;

    for (const [address, times] of visitors) {
      if (now - times[times.length - 1] > every) visitors.delete(address);
    }
    today = today.filter((time) => now - time < 24 * 60 * MINUTE);
    const recent = (visitors.get(visitor) || []).filter((time) => now - time < every);

    if (recent.length >= each) {
      const wait = Math.ceil((recent[0] + every - now) / 1000);
      res.set('Retry-After', String(wait));
      return res.status(429).json({ success: false, message: `Too many messages. Please try again in ${Math.ceil(wait / 60)} minutes` });
    }
    if (today.length >= perDay) {
      return res.status(429).json({ success: false, message: 'The form is busy today' });
    }

    visitors.set(visitor, [...recent, now]);
    today.push(now);
    next();
  };
};
