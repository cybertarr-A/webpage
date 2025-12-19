-- Create table for brand persona responses
CREATE TABLE public.brand_persona (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for ideal customer persona responses
CREATE TABLE public.customer_persona (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for Instagram usernames
CREATE TABLE public.instagram_usernames (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.brand_persona ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_persona ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instagram_usernames ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no auth required for this simple form system)
CREATE POLICY "Allow public insert on brand_persona" 
ON public.brand_persona 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public select on brand_persona" 
ON public.brand_persona 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert on customer_persona" 
ON public.customer_persona 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public select on customer_persona" 
ON public.customer_persona 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert on instagram_usernames" 
ON public.instagram_usernames 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public select on instagram_usernames" 
ON public.instagram_usernames 
FOR SELECT 
USING (true);