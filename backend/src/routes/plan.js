const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { checkAdmin } = require('../adminMiddleware');
const { getPlanForUser, updatePlanForUser } = require('../planService');

// Get user plan
router.get('/:id/plan', async (req, res) => {
  try {
    const { id } = req.params;
    const planData = await getPlanForUser(pool.query.bind(pool), id);

    if (!planData) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(planData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user plan (admin only)
router.put('/:id/plan', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { plan, plan_expires_at } = req.body;
    
    if (!plan || !['free', 'pro', 'team'].includes(plan)) {
      return res.status(400).json({ error: 'Invalid plan. Must be free, pro, or team' });
    }
    
    const planData = await updatePlanForUser(pool.query.bind(pool), id, plan, plan_expires_at);

    if (!planData) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Plan updated successfully',
      user: planData.user,
      limits: planData.limits,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
