-- Create table to store complete Instagram collection data
CREATE TABLE IF NOT EXISTS public.instagram_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  username TEXT NOT NULL,
  followers_count INTEGER,
  engagement_rate DECIMAL(5,2),
  bio TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  profile_url TEXT,
  last_analyzed TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(session_id, username)
);

-- Create index for faster queries
CREATE INDEX idx_instagram_data_session_id ON public.instagram_data(session_id);
CREATE INDEX idx_instagram_data_username ON public.instagram_data(username);
CREATE INDEX idx_instagram_data_created_at ON public.instagram_data(created_at);

-- Create table to store session metadata
CREATE TABLE IF NOT EXISTS public.session_metadata (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL UNIQUE,
  brand_persona_completed BOOLEAN DEFAULT FALSE,
  customer_persona_completed BOOLEAN DEFAULT FALSE,
  instagram_collection_completed BOOLEAN DEFAULT FALSE,
  content_generated BOOLEAN DEFAULT FALSE,
  total_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for session lookup
CREATE INDEX idx_session_metadata_session_id ON public.session_metadata(session_id);
