// src/api/pricing/routes.js
// Dynamic pricing system API endpoints

const express = require('express');
const router = express.Router();
const pool = require('../../db');
const { requireAuth, requireAdmin } = require('../../middleware/auth');

// ============================================================================
// PUBLIC ENDPOINTS
// ============================================================================

/**
 * GET /api/pricing/plans
 * Get all subscription plans with pricing for a region
 * Query params: region (optional)
 */
router.get('/plans', async (req, res) => {
  try {
    const { region } = req.query;

    const query = `
      SELECT 
        sp.id,
        sp.name,
        sp.duration_months,
        sp.duration_days,
        sp.description,
        rp.region,
        rp.base_price,
        rp.discount_percent,
        ROUND(
          rp.base_price * sp.duration_months * (1 - rp.discount_percent::float / 100),
          2
        )::float as final_price
      FROM subscription_plans sp
      JOIN regional_pricing rp ON sp.id = rp.plan_id
      WHERE rp.active = true
      ${region ? `AND rp.region = $1` : ''}
      ORDER BY sp.duration_months ASC
    `;

    const params = region ? [region] : [];
    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No pricing found for region' });
    }

    // Group by region and format response
    const regions = {};
    result.rows.forEach(row => {
      if (!regions[row.region]) regions[row.region] = [];
      regions[row.region].push({
        id: row.id,
        name: row.name,
        duration_months: row.duration_months,
        duration_days: row.duration_days,
        base_price: parseFloat(row.base_price),
        discount_percent: row.discount_percent,
        final_price: parseFloat(row.final_price),
        description: row.description || `${row.duration_months} Month${row.duration_months > 1 ? 's' : ''} ${row.discount_percent > 0 ? `- Save ${row.discount_percent}%` : ''}`
      });
    });

    res.json({
      plans: region ? regions[region] : result.rows.map(row => ({
        id: row.id,
        name: row.name,
        region: row.region,
        duration_months: row.duration_months,
        base_price: parseFloat(row.base_price),
        discount_percent: row.discount_percent,
        final_price: parseFloat(row.final_price)
      })),
      regions: Object.keys(regions),
      currency: 'USD'
    });
  } catch (error) {
    console.error('Error fetching pricing plans:', error);
    res.status(500).json({ error: 'Failed to fetch pricing' });
  }
});

/**
 * GET /api/pricing/regions
 * Get all available regions
 */
router.get('/regions', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, description FROM pricing_regions WHERE active = true ORDER BY name'
    );

    res.json({
      regions: result.rows
    });
  } catch (error) {
    console.error('Error fetching regions:', error);
    res.status(500).json({ error: 'Failed to fetch regions' });
  }
});

/**
 * GET /api/pricing/payment-fees
 * Get payment system fees
 */
router.get('/payment-fees', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, payment_method, fee_percent, fixed_fee 
       FROM payment_system_fees 
       WHERE active = true 
       ORDER BY payment_method`
    );

    res.json({
      fees: result.rows.map(row => ({
        id: row.id,
        payment_method: row.payment_method,
        fee_percent: parseFloat(row.fee_percent),
        fixed_fee: parseFloat(row.fixed_fee)
      }))
    });
  } catch (error) {
    console.error('Error fetching payment fees:', error);
    res.status(500).json({ error: 'Failed to fetch payment fees' });
  }
});

/**
 * GET /api/pricing/calculate
 * Calculate final price with all fees
 * Query params: region, plan, payment_method
 */
router.get('/calculate', async (req, res) => {
  try {
    const { region, plan, payment_method } = req.query;

    if (!region || !plan || !payment_method) {
      return res.status(400).json({ error: 'Missing required parameters: region, plan, payment_method' });
    }

    // Get plan pricing
    const pricingQuery = `
      SELECT 
        sp.id as plan_id,
        sp.name,
        sp.duration_months,
        rp.base_price,
        rp.discount_percent,
        ROUND(
          rp.base_price * sp.duration_months * (1 - rp.discount_percent::float / 100),
          2
        )::float as final_price
      FROM subscription_plans sp
      JOIN regional_pricing rp ON sp.id = rp.plan_id
      WHERE sp.name = $1 AND rp.region = $2 AND rp.active = true
    `;

    const pricingResult = await pool.query(pricingQuery, [plan, region]);

    if (pricingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Plan or region not found' });
    }

    const pricing = pricingResult.rows[0];

    // Get payment fees
    const feesResult = await pool.query(
      'SELECT fee_percent, fixed_fee FROM payment_system_fees WHERE payment_method = $1 AND active = true',
      [payment_method]
    );

    if (feesResult.rows.length === 0) {
      return res.status(404).json({ error: 'Payment method not found' });
    }

    const fees = feesResult.rows[0];

    // Calculate payment fee
    const paymentFee = parseFloat(
      (pricing.final_price * fees.fee_percent / 100 + fees.fixed_fee).toFixed(2)
    );
    const totalWithFee = parseFloat((pricing.final_price + paymentFee).toFixed(2));

    res.json({
      plan: pricing.name,
      region,
      payment_method,
      base_price: parseFloat(pricing.base_price),
      duration_months: pricing.duration_months,
      discount_percent: pricing.discount_percent,
      subtotal: parseFloat(pricing.final_price),
      payment_fee_percent: parseFloat(fees.fee_percent),
      payment_fee_fixed: parseFloat(fees.fixed_fee),
      payment_fee: paymentFee,
      total: totalWithFee
    });
  } catch (error) {
    console.error('Error calculating price:', error);
    res.status(500).json({ error: 'Failed to calculate price' });
  }
});

// ============================================================================
// ADMIN ENDPOINTS
// ============================================================================

/**
 * GET /api/admin/pricing/all
 * Admin: Get all regional pricing
 */
router.get('/all', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        rp.id,
        rp.region,
        sp.name as plan_name,
        sp.duration_months,
        rp.base_price,
        rp.discount_percent,
        ROUND(
          rp.base_price * sp.duration_months * (1 - rp.discount_percent::float / 100),
          2
        )::float as final_price,
        rp.active,
        rp.updated_at
      FROM regional_pricing rp
      JOIN subscription_plans sp ON rp.plan_id = sp.id
      ORDER BY rp.region ASC, sp.duration_months ASC
    `);

    const regions = {};
    result.rows.forEach(row => {
      if (!regions[row.region]) {
        regions[row.region] = {
          region: row.region,
          plans: []
        };
      }
      regions[row.region].plans.push({
        id: row.id,
        plan_name: row.plan_name,
        duration_months: row.duration_months,
        base_price: parseFloat(row.base_price),
        discount_percent: row.discount_percent,
        final_price: parseFloat(row.final_price),
        active: row.active,
        updated_at: row.updated_at
      });
    });

    res.json({
      regions: Object.values(regions)
    });
  } catch (error) {
    console.error('Error fetching admin pricing:', error);
    res.status(500).json({ error: 'Failed to fetch pricing' });
  }
});

/**
 * PUT /api/admin/pricing/regional
 * Admin: Update regional price
 * Body: { region, plan, base_price, discount_percent }
 */
router.put('/regional', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { region, plan, base_price, discount_percent } = req.body;

    // Validate input
    if (!region || !plan || base_price === undefined || discount_percent === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (base_price < 0 || discount_percent < 0 || discount_percent > 100) {
      return res.status(400).json({ error: 'Invalid price or discount values' });
    }

    // Get plan ID
    const planResult = await pool.query(
      'SELECT id, duration_months FROM subscription_plans WHERE name = $1',
      [plan]
    );

    if (planResult.rows.length === 0) {
      return res.status(404).json({ error: 'Plan not found' });
    }

    const { id: plan_id, duration_months } = planResult.rows[0];
    const finalPrice = parseFloat(base_price) * duration_months * (1 - discount_percent / 100);

    // Get old values for audit
    const oldResult = await pool.query(
      'SELECT base_price, discount_percent FROM regional_pricing WHERE region = $1 AND plan_id = $2',
      [region, plan_id]
    );

    const oldData = oldResult.rows[0];

    // Update pricing
    const updateResult = await pool.query(
      `UPDATE regional_pricing 
       SET base_price = $1, discount_percent = $2, updated_at = NOW(), updated_by = $3
       WHERE region = $4 AND plan_id = $5
       RETURNING id`,
      [base_price, discount_percent, req.user.id, region, plan_id]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Pricing not found for region and plan' });
    }

    // Log audit
    await pool.query(
      `INSERT INTO pricing_audit_log (region, plan_id, old_price, new_price, old_discount, new_discount, change_type, changed_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [region, plan_id, oldData?.base_price || 0, base_price, oldData?.discount_percent || 0, discount_percent, 'price_update', req.user.id]
    );

    res.json({
      success: true,
      message: `${region} pricing updated for ${plan}`,
      region,
      plan,
      base_price: parseFloat(base_price),
      discount_percent,
      final_price: parseFloat(finalPrice.toFixed(2))
    });
  } catch (error) {
    console.error('Error updating pricing:', error);
    res.status(500).json({ error: 'Failed to update pricing' });
  }
});

/**
 * PUT /api/admin/pricing/payment-fee
 * Admin: Update payment system fee
 * Body: { payment_method, fee_percent, fixed_fee }
 */
router.put('/payment-fee', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { payment_method, fee_percent, fixed_fee } = req.body;

    if (!payment_method || fee_percent === undefined || fixed_fee === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (fee_percent < 0 || fixed_fee < 0) {
      return res.status(400).json({ error: 'Invalid fee values' });
    }

    const result = await pool.query(
      `UPDATE payment_system_fees 
       SET fee_percent = $1, fixed_fee = $2, updated_at = NOW(), updated_by = $3
       WHERE payment_method = $4
       RETURNING id`,
      [fee_percent, fixed_fee, req.user.id, payment_method]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment method not found' });
    }

    res.json({
      success: true,
      message: `${payment_method} fees updated`,
      payment_method,
      fee_percent: parseFloat(fee_percent),
      fixed_fee: parseFloat(fixed_fee)
    });
  } catch (error) {
    console.error('Error updating payment fee:', error);
    res.status(500).json({ error: 'Failed to update payment fee' });
  }
});

/**
 * GET /api/admin/pricing/history
 * Admin: Get pricing change history
 * Query params: region (optional), limit (optional, default 50)
 */
router.get('/history', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { region, limit = 50 } = req.query;

    const query = `
      SELECT 
        pal.id,
        pal.region,
        sp.name as plan_name,
        pal.old_price,
        pal.new_price,
        pal.old_discount,
        pal.new_discount,
        pal.change_type,
        u.name as changed_by,
        pal.changed_at
      FROM pricing_audit_log pal
      JOIN subscription_plans sp ON pal.plan_id = sp.id
      JOIN users u ON pal.changed_by = u.id
      ${region ? 'WHERE pal.region = $1' : ''}
      ORDER BY pal.changed_at DESC
      LIMIT $${region ? 2 : 1}
    `;

    const params = region ? [region, Math.min(parseInt(limit), 1000)] : [Math.min(parseInt(limit), 1000)];
    const result = await pool.query(query, params);

    res.json({
      history: result.rows.map(row => ({
        id: row.id,
        region: row.region,
        plan: row.plan_name,
        old_price: row.old_price ? parseFloat(row.old_price) : null,
        new_price: parseFloat(row.new_price),
        old_discount: row.old_discount,
        new_discount: row.new_discount,
        change_type: row.change_type,
        changed_by: row.changed_by,
        changed_at: row.changed_at
      }))
    });
  } catch (error) {
    console.error('Error fetching pricing history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

module.exports = router;
