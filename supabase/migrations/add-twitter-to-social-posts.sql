-- Migration: Add 'twitter' and 'x' to allowed platforms in social_posts check constraint
-- Run this in your Supabase SQL Editor:
ALTER TABLE public.social_posts DROP CONSTRAINT IF EXISTS social_posts_platform_check;

ALTER TABLE public.social_posts ADD CONSTRAINT social_posts_platform_check 
  CHECK (platform IN ('instagram', 'linkedin', 'facebook', 'twitter', 'x'));
