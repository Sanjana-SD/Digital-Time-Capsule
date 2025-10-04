-- Add new columns to capsules table for media, recipients, and AI features
ALTER TABLE capsules
ADD COLUMN IF NOT EXISTS media_urls JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS intended_for_email TEXT,
ADD COLUMN IF NOT EXISTS collaboration_emails JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS public_after_unlock BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS sentiment_analysis JSONB,
ADD COLUMN IF NOT EXISTS ai_summary TEXT;

-- Create storage bucket for capsule media
INSERT INTO storage.buckets (id, name, public)
VALUES ('capsule-media', 'capsule-media', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for capsule media
CREATE POLICY "Users can upload their own capsule media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'capsule-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own capsule media"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'capsule-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own capsule media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'capsule-media' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Update RLS policies to allow access to capsules intended for user's email
CREATE POLICY "Users can view capsules intended for them"
ON capsules FOR SELECT
TO authenticated
USING (
  intended_for_email = (SELECT email FROM profiles WHERE id = auth.uid())
  OR user_id = auth.uid()
  OR privacy = 'public'
  OR (privacy = 'shared' AND auth.uid()::text = ANY(SELECT jsonb_array_elements_text(collaboration_emails)))
);
