# Supabase Setup Guide for ADL Budget Dashboard

This guide will walk you through setting up Supabase for your Next.js budget dashboard.

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub (recommended) or email

### Step 2: Create New Project

1. Click "New Project"
2. Choose your organization (or create one)
3. Fill in project details:
   - **Name**: `adl-budget-dashboard`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your location
   - **Pricing Plan**: Free (perfect for this project)
4. Click "Create new project"
5. Wait 2-3 minutes for setup to complete

### Step 3: Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **Anon public key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### Step 4: Configure Environment Variables

1. In your project root (`adl-budget-nextjs/`), create `.env.local`:

   ```bash
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` and add your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### Step 5: Set Up Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy and paste the entire contents of `supabase/schema.sql`
4. Click "Run" to execute the SQL
5. You should see "Success. No rows returned" message

### Step 6: Test the Integration

1. Start your Next.js development server:
   ```bash
   npm run dev
   ```
2. Open [http://localhost:3000](http://localhost:3000)
3. Try the "Save" button - it should work without errors
4. Check your Supabase dashboard → **Table Editor** → `budget_scenarios` to see saved data

## 🎯 Verification Checklist

- [ ] Supabase project created successfully
- [ ] Environment variables configured in `.env.local`
- [ ] Database schema executed without errors
- [ ] Next.js app runs without console errors
- [ ] Save/Load functionality works in the dashboard
- [ ] Data appears in Supabase Table Editor

## 📊 Database Structure

Your database will have these tables:

### `budget_scenarios`

- Stores complete budget scenarios with metadata
- Includes currency, timeline, and budget breakdown
- Automatically tracks creation/update timestamps

### `budget_categories` (Optional)

- More structured approach for detailed category tracking
- Links to budget scenarios via foreign key

## 🔧 Troubleshooting

### Common Issues:

**1. "Invalid API key" error**

- Double-check your `.env.local` file
- Ensure no extra spaces in the environment variables
- Restart your development server after changing `.env.local`

**2. "Failed to fetch" errors**

- Verify your Project URL is correct
- Check if your Supabase project is active (not paused)
- Ensure you're using the correct anon key (not service role key)

**3. Database connection issues**

- Confirm the SQL schema was executed successfully
- Check Supabase dashboard → **Settings** → **Database** for connection status
- Verify Row Level Security policies are set up correctly

**4. CORS errors**

- This shouldn't happen with Supabase, but if it does:
- Check your domain is allowed in Supabase → **Settings** → **API** → **URL Configuration**

### Getting Help:

- Check the [Supabase Documentation](https://supabase.com/docs)
- Visit [Supabase Discord](https://discord.supabase.com) for community support
- Review the browser console for specific error messages

## 🚀 Next Steps

Once everything is working:

1. **Customize the schema**: Modify `supabase/schema.sql` if you need additional fields
2. **Add authentication**: Supabase provides built-in auth if you want user accounts
3. **Set up backups**: Configure automated backups in Supabase dashboard
4. **Monitor usage**: Keep an eye on your free tier limits in the dashboard

## 📈 Free Tier Limits

Supabase free tier includes:

- **Database**: 500MB storage
- **API requests**: 50,000 per month
- **Bandwidth**: 2GB per month
- **File storage**: 1GB

This is more than enough for a single-user budget dashboard!

## 🔒 Security Notes

- Never commit `.env.local` to version control (it's in `.gitignore`)
- The anon key is safe to use in client-side code
- Row Level Security is enabled for additional protection
- Consider adding authentication for production use

---

**Need help?** The setup should take less than 10 minutes. If you run into issues, check the troubleshooting section above or reach out for assistance.
