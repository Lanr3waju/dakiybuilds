-- =====================================================================
-- DakiyX Seed Data: Global Countries, Currencies, Categories, Policies,
-- Platform Settings, and Initial Super Admin (`dakiybuilds@gmail.com`)
-- =====================================================================

-- 1. Global Currencies
insert into public.marketplace_currencies (code, name, symbol) values
  ('USD', 'US Dollar', '$'),
  ('EUR', 'Euro', '€'),
  ('GBP', 'British Pound', '£'),
  ('CAD', 'Canadian Dollar', 'CA$'),
  ('AUD', 'Australian Dollar', 'A$'),
  ('AED', 'UAE Dirham', 'AED '),
  ('SAR', 'Saudi Riyal', 'SAR '),
  ('NGN', 'Nigerian Naira', '₦'),
  ('ZAR', 'South African Rand', 'R'),
  ('KES', 'Kenyan Shilling', 'KES '),
  ('GHS', 'Ghanaian Cedi', 'GH₵'),
  ('INR', 'Indian Rupee', '₹'),
  ('SGD', 'Singapore Dollar', 'S$'),
  ('JPY', 'Japanese Yen', '¥'),
  ('CHF', 'Swiss Franc', 'CHF '),
  ('BRL', 'Brazilian Real', 'R$'),
  ('MXN', 'Mexican Peso', 'MX$')
on conflict (code) do nothing;

-- 2. Global Countries (Worldwide Coverage)
insert into public.marketplace_countries (code, name, default_currency, phone_dial_code) values
  ('US', 'United States', 'USD', '+1'),
  ('GB', 'United Kingdom', 'GBP', '+44'),
  ('CA', 'Canada', 'CAD', '+1'),
  ('AU', 'Australia', 'AUD', '+61'),
  ('DE', 'Germany', 'EUR', '+49'),
  ('FR', 'France', 'EUR', '+33'),
  ('NL', 'Netherlands', 'EUR', '+31'),
  ('ES', 'Spain', 'EUR', '+34'),
  ('IT', 'Italy', 'EUR', '+39'),
  ('CH', 'Switzerland', 'CHF', '+41'),
  ('AE', 'United Arab Emirates', 'AED', '+971'),
  ('SA', 'Saudi Arabia', 'SAR', '+966'),
  ('QA', 'Qatar', 'USD', '+974'),
  ('SG', 'Singapore', 'SGD', '+65'),
  ('IN', 'India', 'INR', '+91'),
  ('JP', 'Japan', 'JPY', '+81'),
  ('NG', 'Nigeria', 'NGN', '+234'),
  ('GH', 'Ghana', 'GHS', '+233'),
  ('KE', 'Kenya', 'KES', '+254'),
  ('ZA', 'South Africa', 'ZAR', '+27'),
  ('EG', 'Egypt', 'USD', '+20'),
  ('MA', 'Morocco', 'USD', '+212'),
  ('BR', 'Brazil', 'BRL', '+55'),
  ('MX', 'Mexico', 'MXN', '+52'),
  ('IE', 'Ireland', 'EUR', '+353'),
  ('NZ', 'New Zealand', 'USD', '+64'),
  ('PH', 'Philippines', 'USD', '+63'),
  ('MY', 'Malaysia', 'USD', '+60')
on conflict (code) do nothing;

-- 3. Dynamic Project Categories (Manageable via /admin/categories)
insert into public.marketplace_project_categories (name, slug, description, sort_order) values
  ('New Building Construction', 'new-building-construction', 'Residential, commercial, or mixed-use ground-up builds.', 1),
  ('Foundation Construction', 'foundation-construction', 'Excavation, piling, rafts, strip footings, and concrete substructure.', 2),
  ('Structural Works', 'structural-works', 'Reinforced concrete frames, steel fabrication, beams, and slabs.', 3),
  ('Septic Tank & Soakaway', 'septic-tank-and-soakaway', 'Wastewater chambers, bio-digesters, soakaway pits, and drainage.', 4),
  ('Roofing', 'roofing', 'Trusses, long-span metal, concrete tiles, waterproofing, and gutters.', 5),
  ('Renovation', 'renovation', 'Full building remodeling, structural upgrades, and restoration.', 6),
  ('Building Extension', 'building-extension', 'Horizontal or vertical room, wing, and annex additions.', 7),
  ('Interior Finishing', 'interior-finishing', 'Drywall, ceilings, cabinetry, joinery, and fit-out works.', 8),
  ('Electrical Installation', 'electrical-installation', 'Conduit wiring, DB panels, solar/backup integration, and lighting.', 9),
  ('Plumbing', 'plumbing', 'Piping, sanitary fixtures, bore-to-tank distribution, and heating.', 10),
  ('Painting', 'painting', 'Interior and exterior wall prep, priming, screeding, and coatings.', 11),
  ('Tiling', 'tiling', 'Floor, wall, porcelain, marble, and wet-area waterproofing tile work.', 12),
  ('Landscaping', 'landscaping', 'Paving, retaining walls, boundary fencing, drainage, and outdoor works.', 13),
  ('Demolition', 'demolition', 'Controlled structure teardown, site clearance, and debris haulage.', 14),
  ('Other Construction Works', 'other-construction-works', 'Specialized civil, MEP, surveying, or custom site works.', 99)
on conflict (slug) do nothing;

-- 4. Dynamic Professional Categories
insert into public.marketplace_professional_categories (name, slug, description, sort_order) values
  ('Architect', 'architect', 'Building design, spatial planning, CAD/BIM, and permitting drawings.', 1),
  ('Civil Engineer', 'civil-engineer', 'Site infrastructure, drainage, foundations, roads, and earthworks.', 2),
  ('Structural Engineer', 'structural-engineer', 'Load analysis, concrete/steel design, and structural inspections.', 3),
  ('Mechanical Engineer', 'mechanical-engineer', 'Building mechanical systems, piping layouts, and thermal equipment.', 4),
  ('Electrical Engineer', 'electrical-engineer', 'Power distribution, earthing, lighting load plans, and inspection.', 5),
  ('Quantity Surveyor', 'quantity-surveyor', 'Bills of quantities (BOQs), cost estimating, valuations, and tendering.', 6),
  ('Builder', 'builder', 'End-to-end residential and small commercial site construction.', 7),
  ('General Contractor', 'general-contractor', 'Full project execution, trade coordination, and site delivery.', 8),
  ('Plumber', 'plumber', 'Water supply piping, drainage, fixtures, and pressure testing.', 9),
  ('Electrician', 'electrician', 'Site wiring, panels, breakers, fixtures, and safety testing.', 10),
  ('Carpenter', 'carpenter', 'Formwork, roof framing, doors, bespoke joinery, and timber finishes.', 11),
  ('Mason', 'mason', 'Blockwork, brickwork, stonework, plastering, and concrete pours.', 12),
  ('Painter', 'painter', 'Surface preparation, POP/screeding, interior and facade finishes.', 13),
  ('Tiler', 'tiler', 'Ceramic, porcelain, stone, and terrazzo floor & wall installation.', 14),
  ('Roofer', 'roofer', 'Roof carcassing, sheet/tile cladding, flashing, and leak sealing.', 15),
  ('HVAC Specialist', 'hvac-specialist', 'Air conditioning, ventilation ductwork, and climate systems.', 16),
  ('Construction Company', 'construction-company', 'Multi-disciplinary contracting and design-build corporate firms.', 17),
  ('Other Construction Professional', 'other-construction-professional', 'Surveyors, safety officers, estimators, and specialty trades.', 99)
on conflict (slug) do nothing;

-- 5. Default Verification Policies per Professional Category
insert into public.marketplace_verification_policies (professional_category_id, required_credential_types, min_required_count, policy_notes)
select
  id,
  case
    when slug in ('architect', 'civil-engineer', 'structural-engineer', 'mechanical-engineer', 'electrical-engineer', 'quantity-surveyor')
      then '["license", "registration_certificate"]'::jsonb
    when slug = 'construction-company'
      then '["company_registration", "license"]'::jsonb
    else '["trade_certification"]'::jsonb
  end,
  case
    when slug in ('architect', 'civil-engineer', 'structural-engineer', 'mechanical-engineer', 'electrical-engineer', 'quantity-surveyor', 'construction-company') then 2
    else 1
  end,
  'Policy checks verify submitted document authenticity only; verification does not substitute for local statutory sign-off.'
from public.marketplace_professional_categories
on conflict (professional_category_id) do nothing;

-- 6. Default Platform Settings
insert into public.marketplace_platform_settings (setting_key, setting_value) values
  ('project_expiry_days', '{"days": 45}'::jsonb),
  ('moderation_policy', '{"require_pre_publish_moderation": true, "allow_auto_publish_verified_clients": false}'::jsonb),
  ('upload_limits', '{"public_image_max_mb": 5, "private_doc_max_mb": 20, "max_project_attachments": 10}'::jsonb),
  ('public_announcement', '{"enabled": false, "message": "", "severity": "info"}'::jsonb)
on conflict (setting_key) do nothing;

-- 7. Seed Super Admin Role for Existing Supabase User (`dakiybuilds@gmail.com`)
insert into public.marketplace_accounts (
  auth_user_id, full_name, email, account_type, account_status, country, preferred_currency
)
select
  id,
  coalesce(raw_user_meta_data ->> 'full_name', 'DakiyX Super Administrator'),
  email,
  'admin',
  'active',
  'GB',
  'USD'
from auth.users
where lower(email) = 'dakiybuilds@gmail.com'
on conflict (auth_user_id) do update set
  account_type = 'admin',
  account_status = 'active',
  updated_at = now();

insert into public.marketplace_admin_roles (user_id, role_name, is_active, assigned_by)
select id, 'super_admin', true, id
from auth.users
where lower(email) = 'dakiybuilds@gmail.com'
on conflict (user_id) do update set
  role_name = 'super_admin',
  is_active = true;
