const { getPlanLimits } = require("./planLimits");

async function getPlanForUser(queryFn, userId) {
  const result = await queryFn(
    `SELECT u.id, u.email, u.name, c.plan, c.plan_expires_at, c.plan_updated_at
     FROM users u
     JOIN companies c ON u.company_id = c.id
     WHERE u.id = $1`,
    [userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      plan_expires_at: user.plan_expires_at,
      plan_updated_at: user.plan_updated_at,
    },
    limits: getPlanLimits(user.plan),
  };
}

async function updatePlanForUser(queryFn, userId, plan, planExpiresAt) {
  const result = await queryFn(
    `WITH user_company AS (
       SELECT u.id, u.email, u.name, c.id AS company_id
       FROM users u
       JOIN companies c ON u.company_id = c.id
       WHERE u.id = $3
     ),
     updated_company AS (
       UPDATE companies c
       SET plan = $1,
           plan_expires_at = $2,
           plan_updated_at = CURRENT_TIMESTAMP
       FROM user_company uc
       WHERE c.id = uc.company_id
       RETURNING c.plan, c.plan_expires_at, c.plan_updated_at
     )
     SELECT uc.id, uc.email, uc.name, up.plan, up.plan_expires_at, up.plan_updated_at
     FROM user_company uc
     CROSS JOIN updated_company up`,
    [plan, planExpiresAt || null, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      plan_expires_at: user.plan_expires_at,
      plan_updated_at: user.plan_updated_at,
    },
    limits: getPlanLimits(user.plan),
  };
}

module.exports = {
  getPlanForUser,
  updatePlanForUser,
};
