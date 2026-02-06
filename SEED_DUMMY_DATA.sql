-- DUMMY SEED DATA FOR TESTING (FIXED FOR FOREIGN KEY CONSTRAINTS)
-- 
-- STEP 1: Sign up these 3 users through your App's Signup UI FIRST:
-- 1. john@example.com (Password: password123)
-- 2. jane@example.com (Password: password123)
-- 3. mike@example.com (Password: password123)
--
-- STEP 2: Once signed up, run this script in the Supabase SQL Editor.
-- It will automatically find their new Auth IDs and populate their profiles/data.

DO $$
DECLARE
    john_id UUID;
    jane_id UUID;
    mike_id UUID;
BEGIN
    -- 1. Correctly fetch real Auth IDs by email from the auth.users table
    SELECT id INTO john_id FROM auth.users WHERE email = 'john@example.com';
    SELECT id INTO jane_id FROM auth.users WHERE email = 'jane@example.com';
    SELECT id INTO mike_id FROM auth.users WHERE email = 'mike@example.com';

    -- 2. Seed John Doe
    IF john_id IS NOT NULL THEN
        RAISE NOTICE 'Seeding data for John Doe...';
        
        -- Profile & Theme
        INSERT INTO public.users (id, full_name, email, theme)
        VALUES (john_id, 'John Doe', 'john@example.com', 'light')
        ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, theme = EXCLUDED.theme;

        -- Budget for current month
        INSERT INTO public.budgets (user_id, month, year, total_budget)
        VALUES (john_id, extract(month from now())::int, extract(year from now())::int, 2500)
        ON CONFLICT (user_id, month, year) DO UPDATE SET total_budget = EXCLUDED.total_budget;

        -- Expenses
        INSERT INTO public.expenses (user_id, title, category, amount, date)
        VALUES
            (john_id, 'Organic Groceries', 'Food', 155.20, current_date - interval '1 day'),
            (john_id, 'Monthly Rent', 'Bills', 1200.00, current_date - interval '5 days'),
            (john_id, 'Uber to Work', 'Transport', 22.50, current_date - interval '2 days'),
            (john_id, 'Netflix Subscription', 'Entertainment', 15.99, current_date - interval '10 days')
        ON CONFLICT DO NOTHING;
    END IF;

    -- 3. Seed Jane Smith (Dark Mode User)
    IF jane_id IS NOT NULL THEN
        RAISE NOTICE 'Seeding data for Jane Smith...';
        
        -- Profile & Theme
        INSERT INTO public.users (id, full_name, email, theme)
        VALUES (jane_id, 'Jane Smith', 'jane@example.com', 'dark')
        ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, theme = EXCLUDED.theme;

        -- Budget
        INSERT INTO public.budgets (user_id, month, year, total_budget)
        VALUES (jane_id, extract(month from now())::int, extract(year from now())::int, 4000)
        ON CONFLICT (user_id, month, year) DO UPDATE SET total_budget = EXCLUDED.total_budget;

        -- Expenses
        INSERT INTO public.expenses (user_id, title, category, amount, date)
        VALUES
            (jane_id, 'Luxury Dinner', 'Food', 85.00, current_date - interval '2 days'),
            (jane_id, 'New Designer Bag', 'Shopping', 450.00, current_date - interval '7 days'),
            (jane_id, 'Health Insurance', 'Health', 300.00, current_date - interval '15 days'),
            (jane_id, 'Gas Station', 'Transport', 65.00, current_date - interval '1 day')
        ON CONFLICT DO NOTHING;
    END IF;

    -- 4. Seed Mike Johnson
    IF mike_id IS NOT NULL THEN
        RAISE NOTICE 'Seeding data for Mike Johnson...';
        
        -- Profile & Theme
        INSERT INTO public.users (id, full_name, email, theme)
        VALUES (mike_id, 'Mike Johnson', 'mike@example.com', 'light')
        ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, theme = EXCLUDED.theme;

        -- Budget
        INSERT INTO public.budgets (user_id, month, year, total_budget)
        VALUES (mike_id, extract(month from now())::int, extract(year from now())::int, 1800)
        ON CONFLICT (user_id, month, year) DO UPDATE SET total_budget = EXCLUDED.total_budget;

        -- Expenses
        INSERT INTO public.expenses (user_id, title, category, amount, date)
        VALUES
            (mike_id, 'Gaming Console', 'Entertainment', 499.00, current_date - interval '12 days'),
            (mike_id, 'Gym Membership', 'Health', 50.00, current_date - interval '20 days'),
            (mike_id, 'Electric Bill', 'Bills', 110.45, current_date - interval '5 days')
        ON CONFLICT DO NOTHING;
    END IF;

    -- 5. Cleanup Notice
    IF john_id IS NULL AND jane_id IS NULL AND mike_id IS NULL THEN
        RAISE WARNING 'No test users found in auth.users. Please sign up john@example.com, jane@example.com, and mike@example.com via your app UI first.';
    END IF;

END $$;
