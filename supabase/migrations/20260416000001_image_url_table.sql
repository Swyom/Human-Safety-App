-- =================================================================================
-- IMAGE_URL TABLE FOR STORING IMAGES DIRECTLY IN DATABASE
-- =================================================================================

-- Create images table for storing image data directly
CREATE TABLE IF NOT EXISTS public.image_url (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    module_type TEXT NOT NULL,
    emp_id TEXT NOT NULL,
    user_name TEXT,
    file_name TEXT,
    image_data TEXT NOT NULL,
    mime_type TEXT DEFAULT 'image/jpeg',
    file_size INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_image_url_module_type ON public.image_url(module_type);
CREATE INDEX IF NOT EXISTS idx_image_url_emp_id ON public.image_url(emp_id);
CREATE INDEX IF NOT EXISTS idx_image_url_created_at ON public.image_url(created_at DESC);

-- =================================================================================
-- ROW LEVEL SECURITY POLICIES
-- =================================================================================
ALTER TABLE public.image_url ENABLE ROW LEVEL SECURITY;

-- Allow public read access
DROP POLICY IF EXISTS "Public read access for image_url" ON public.image_url;
CREATE POLICY "Public read access for image_url"
  ON public.image_url FOR SELECT
  USING (true);

-- Allow public insert
DROP POLICY IF EXISTS "Public insert for image_url" ON public.image_url;
CREATE POLICY "Public insert for image_url"
  ON public.image_url FOR INSERT
  WITH CHECK (true);

-- Allow public update (if needed)
DROP POLICY IF EXISTS "Public update for image_url" ON public.image_url;
CREATE POLICY "Public update for image_url"
  ON public.image_url FOR UPDATE
  USING (true);

-- =================================================================================
-- TRIGGER FOR UPDATED_AT
-- =================================================================================
CREATE OR REPLACE FUNCTION update_image_url_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_image_url_updated_at ON public.image_url;
CREATE TRIGGER update_image_url_updated_at 
  BEFORE UPDATE ON public.image_url 
  FOR EACH ROW EXECUTE PROCEDURE update_image_url_updated_at();
