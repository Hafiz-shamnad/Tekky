import { Router } from "express";
import { auth } from "../middleware/auth.middleware.js";
import prisma from "../config/db.js";
import { DAILY_XP, calculateLevel } from "../utils/xp.utils.js";

const router = Router();

/**
 * GET /api/xp/me
 * Returns: XP, level, lastDailyXP
 */
router.get("/me", auth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: {
      xp: true,
      level: true,
      lastDailyXP: true,
    },
  });

  res.json(user);
});

/**
 * POST /api/xp/claim-daily
 * Gives the daily reward, once per day (UTC)
 */
router.post("/claim-daily", auth, async (req, res) => {
  const userId = req.user.userId;

  const now = new Date();
  const startOfDay = new Date(now.toISOString().split("T")[0]);

  // One conditional update, so two requests at the same moment can't both claim
  const claimed = await prisma.user.updateMany({
    where: { id: userId, OR: [{ lastDailyXP: null }, { lastDailyXP: { lt: startOfDay } }] },
    data: { xp: { increment: DAILY_XP }, lastDailyXP: now },
  });

  if (claimed.count === 0) {
    return res.json({ xpGained: 0, alreadyClaimed: true });
  }

  const updated = await prisma.user.findUnique({ where: { id: userId } });
  const newLevel = calculateLevel(updated.xp);

  if (newLevel !== updated.level) {
    await prisma.user.update({
      where: { id: userId },
      data: { level: newLevel },
    });
  }

  res.json({
    xpGained: DAILY_XP,
    alreadyClaimed: false,
    xp: updated.xp,
    level: newLevel,
  });
});

export default router;
