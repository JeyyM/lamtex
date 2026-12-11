-- =============================================================================
-- Seed: Quezon (QZN) truck drivers — 3 logins, same pattern as seed_driver_users.sql
-- Dashboard role: Driver. Job title: Truck Driver.
-- Password: Lamtex@2026
--
-- Requires: branch QZN (seed_quezon_branch_employees.sql)
-- Run in: Supabase SQL Editor. Re-runnable (upsert on email).
-- =============================================================================

DO $$
DECLARE
  b_quezon UUID;
  inst UUID := '00000000-0000-0000-0000-000000000000';
  em TEXT;
  uid UUID;
  qzn_driver_emails TEXT[] := ARRAY[
    'roel.mendoza.drv.quezon@lamtex.com',
    'vicente.alcantara.drv.quezon@lamtex.com',
    'nestor.villanueva.drv.quezon@lamtex.com'
  ];
BEGIN
  SELECT id INTO b_quezon FROM branches WHERE code = 'QZN' LIMIT 1;
  IF b_quezon IS NULL THEN
    RAISE EXCEPTION 'seed_quezon_drivers: branch QZN not found (run seed_quezon_branch_employees.sql)';
  END IF;

  FOREACH em IN ARRAY qzn_driver_emails
  LOOP
    SELECT id INTO uid FROM auth.users WHERE email = em LIMIT 1;
    IF uid IS NULL THEN
      uid := gen_random_uuid();
      INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password,
        email_confirmed_at, created_at, updated_at,
        raw_app_meta_data, raw_user_meta_data,
        is_super_admin,
        confirmation_token, recovery_token,
        email_change_token_current, email_change_token_new, email_change,
        phone_change_token, phone_change,
        reauthentication_token
      )
      VALUES (
        uid, inst, 'authenticated', 'authenticated', em, crypt('Lamtex@2026', gen_salt('bf')),
        now(), now(), now(),
        '{"provider":"email","providers":["email"]}', '{}',
        false,
        '', '', '', '', '', '', '', ''
      );
    END IF;
  END LOOP;

  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
  SELECT
    u.id,
    u.id,
    jsonb_build_object('sub', u.id::text, 'email', u.email),
    'email',
    u.id::text,
    now(),
    now(),
    now()
  FROM auth.users u
  WHERE u.email = ANY (qzn_driver_emails)
    AND NOT EXISTS (
      SELECT 1 FROM auth.identities i WHERE i.user_id = u.id AND i.provider = 'email'
    );

  INSERT INTO employees (
    employee_id, employee_name, email, phone, role, department, branch_id, status, user_role, auth_user_id, join_date
  )
  VALUES
    (
      'DRV-QZN-001', 'Roel Mendoza', 'roel.mendoza.drv.quezon@lamtex.com',
      '+63 917 000 4001', 'Truck Driver', 'Logistics', b_quezon, 'active', 'Driver',
      (SELECT id FROM auth.users WHERE email = 'roel.mendoza.drv.quezon@lamtex.com' LIMIT 1),
      CURRENT_DATE
    ),
    (
      'DRV-QZN-002', 'Vicente Alcantara', 'vicente.alcantara.drv.quezon@lamtex.com',
      '+63 917 000 4002', 'Truck Driver', 'Logistics', b_quezon, 'active', 'Driver',
      (SELECT id FROM auth.users WHERE email = 'vicente.alcantara.drv.quezon@lamtex.com' LIMIT 1),
      CURRENT_DATE
    ),
    (
      'DRV-QZN-003', 'Nestor Villanueva', 'nestor.villanueva.drv.quezon@lamtex.com',
      '+63 917 000 4003', 'Truck Driver', 'Logistics', b_quezon, 'active', 'Driver',
      (SELECT id FROM auth.users WHERE email = 'nestor.villanueva.drv.quezon@lamtex.com' LIMIT 1),
      CURRENT_DATE
    )
  ON CONFLICT (email) DO UPDATE SET
    employee_id   = EXCLUDED.employee_id,
    employee_name = EXCLUDED.employee_name,
    phone         = EXCLUDED.phone,
    role          = EXCLUDED.role,
    department    = EXCLUDED.department,
    branch_id     = EXCLUDED.branch_id,
    status        = EXCLUDED.status,
    user_role     = EXCLUDED.user_role,
    auth_user_id  = EXCLUDED.auth_user_id;

  RAISE NOTICE 'seed_quezon_drivers: upserted 3 Quezon truck drivers (DRV-QZN-001 to 003).';
END $$;
