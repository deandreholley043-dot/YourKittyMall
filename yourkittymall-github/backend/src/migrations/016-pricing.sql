-- Migration: 016-Create-Pricing-Tables
-- Description: Dynamic pricing system with regional rates and admin control

-- ============================================================================
-- 1. SUBSCRIPTION PLANS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE, -- '1_month', '3_month', '6_month', '12_month'
  duration_days INT NOT NULL,
  duration_months INT NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default plans
INSERT INTO subscription_plans (name, duration_days, duration_months, description) VALUES
  ('1_month', 30, 1, '1 Month Individual Plan'),
  ('3_month', 90, 3, '3 Months - 5% Discount'),
  ('6_month', 180, 6, '6 Months - 10% Discount'),
  ('12_month', 365, 12, '12 Months - 15% Discount')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- 2. REGIONAL PRICING TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS regional_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region VARCHAR(100) NOT NULL,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
  base_price DECIMAL(10, 2) NOT NULL,
  discount_percent INT DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  currency VARCHAR(3) DEFAULT 'USD',
  active BOOLEAN DEFAULT true,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_by UUID REFERENCES users(id),
  UNIQUE(region, plan_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_regional_pricing_region ON regional_pricing(region);
CREATE INDEX IF NOT EXISTS idx_regional_pricing_plan ON regional_pricing(plan_id);
CREATE INDEX IF NOT EXISTS idx_regional_pricing_active ON regional_pricing(active);

-- Insert default regional pricing
INSERT INTO regional_pricing (region, plan_id, base_price, discount_percent) 
SELECT 'Los Angeles', id, 39.00, discount FROM (
  VALUES 
    ('1_month'::varchar, 0),
    ('3_month'::varchar, 5),
    ('6_month'::varchar, 10),
    ('12_month'::varchar, 15)
) AS t(plan_name, discount)
JOIN subscription_plans sp ON sp.name = t.plan_name
ON CONFLICT DO NOTHING;

INSERT INTO regional_pricing (region, plan_id, base_price, discount_percent) 
SELECT 'San Diego', id, 39.00, discount FROM (
  VALUES 
    ('1_month'::varchar, 0),
    ('3_month'::varchar, 5),
    ('6_month'::varchar, 10),
    ('12_month'::varchar, 15)
) AS t(plan_name, discount)
JOIN subscription_plans sp ON sp.name = t.plan_name
ON CONFLICT DO NOTHING;

INSERT INTO regional_pricing (region, plan_id, base_price, discount_percent) 
SELECT 'Orange County', id, 39.00, discount FROM (
  VALUES 
    ('1_month'::varchar, 0),
    ('3_month'::varchar, 5),
    ('6_month'::varchar, 10),
    ('12_month'::varchar, 15)
) AS t(plan_name, discount)
JOIN subscription_plans sp ON sp.name = t.plan_name
ON CONFLICT DO NOTHING;

INSERT INTO regional_pricing (region, plan_id, base_price, discount_percent) 
SELECT 'Inland Empire', id, 35.00, discount FROM (
  VALUES 
    ('1_month'::varchar, 0),
    ('3_month'::varchar, 5),
    ('6_month'::varchar, 10),
    ('12_month'::varchar, 15)
) AS t(plan_name, discount)
JOIN subscription_plans sp ON sp.name = t.plan_name
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 3. PAYMENT SYSTEM FEES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS payment_system_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_method VARCHAR(50) NOT NULL UNIQUE,
  fee_percent DECIMAL(5, 2) NOT NULL DEFAULT 2.9 CHECK (fee_percent >= 0),
  fixed_fee DECIMAL(10, 2) DEFAULT 0.00 CHECK (fixed_fee >= 0),
  active BOOLEAN DEFAULT true,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_by UUID REFERENCES users(id)
);

-- Create index
CREATE INDEX IF NOT EXISTS idx_payment_system_fees_method ON payment_system_fees(payment_method);

-- Insert payment system fees
INSERT INTO payment_system_fees (payment_method, fee_percent, fixed_fee) VALUES
  ('nowpayments', 2.0, 0.00),
  ('stripe', 2.9, 0.30),
  ('paypal', 3.49, 0.49)
ON CONFLICT (payment_method) DO NOTHING;

-- ============================================================================
-- 4. USER SUBSCRIPTIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id),
  region VARCHAR(100) NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  discount_percent INT DEFAULT 0,
  final_price DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50),
  payment_fee DECIMAL(10, 2),
  total_with_fee DECIMAL(10, 2),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'pending')),
  start_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  end_date TIMESTAMP NOT NULL,
  auto_renew BOOLEAN DEFAULT true,
  last_payment_date TIMESTAMP,
  next_renewal_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_end_date ON user_subscriptions(end_date);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_active ON user_subscriptions(user_id, status) WHERE status = 'active';

-- ============================================================================
-- 5. PRICING AUDIT LOG TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS pricing_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region VARCHAR(100) NOT NULL,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id),
  old_price DECIMAL(10, 2),
  new_price DECIMAL(10, 2) NOT NULL,
  old_discount INT,
  new_discount INT,
  change_type VARCHAR(50), -- 'price_update', 'discount_update', 'region_added'
  changed_by UUID NOT NULL REFERENCES users(id),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_pricing_audit_region ON pricing_audit_log(region);
CREATE INDEX IF NOT EXISTS idx_pricing_audit_changed_at ON pricing_audit_log(changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_pricing_audit_plan ON pricing_audit_log(plan_id);

-- ============================================================================
-- 6. PRICING REGIONS TABLE (Track available regions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS pricing_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert regions
INSERT INTO pricing_regions (name, description) VALUES
  ('Los Angeles', 'Los Angeles, CA'),
  ('San Diego', 'San Diego, CA'),
  ('Orange County', 'Orange County, CA'),
  ('Inland Empire', 'Inland Empire, CA')
ON CONFLICT (name) DO NOTHING;

-- Create index
CREATE INDEX IF NOT EXISTS idx_pricing_regions_active ON pricing_regions(active);

