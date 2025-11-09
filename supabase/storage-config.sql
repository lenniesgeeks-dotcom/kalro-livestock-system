-- =====================================================
-- KALRO Livestock Management System - Storage Configuration
-- =====================================================
-- Storage buckets and policies for file management
-- =====================================================

-- =====================================================
-- CREATE STORAGE BUCKETS
-- =====================================================

-- Animal Photos Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('animal-photos', 'animal-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Documents Bucket (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

-- Health Records Bucket (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('health-records', 'health-records', false)
ON CONFLICT (id) DO NOTHING;

-- Avatars Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Reports Bucket (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('reports', 'reports', false)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- STORAGE POLICIES
-- =====================================================

-- Animal Photos Policies
CREATE POLICY "Animal photos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'animal-photos');

CREATE POLICY "Authenticated users can upload animal photos"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'animal-photos' 
    AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their uploaded animal photos"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'animal-photos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their uploaded animal photos"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'animal-photos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Documents Policies
CREATE POLICY "Authenticated users can view documents"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'documents' 
    AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'documents' 
    AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their documents"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their documents"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Health Records Policies
CREATE POLICY "Veterinarians and admins can view health records"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'health-records'
    AND auth.role() = 'authenticated'
    AND (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role IN ('Admin', 'Veterinarian')
        )
    )
);

CREATE POLICY "Veterinarians and admins can upload health records"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'health-records'
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
        AND role IN ('Admin', 'Veterinarian')
    )
);

-- Avatars Policies
CREATE POLICY "Avatars are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Reports Policies
CREATE POLICY "Authenticated users can view reports"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'reports'
    AND auth.role() = 'authenticated'
);

CREATE POLICY "Farm managers and admins can upload reports"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'reports'
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
        AND role IN ('Admin', 'Farm Manager')
    )
);

-- =====================================================
-- HELPER FUNCTIONS FOR STORAGE
-- =====================================================

-- Function to get signed URL for private files
CREATE OR REPLACE FUNCTION get_signed_url(
    bucket_name TEXT,
    file_path TEXT,
    expires_in INTEGER DEFAULT 3600
)
RETURNS TEXT AS $$
BEGIN
    -- This is a placeholder - actual implementation would use Supabase client
    RETURN format('https://your-project.supabase.co/storage/v1/object/sign/%s/%s?token=...', bucket_name, file_path);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to delete animal photo and update database
CREATE OR REPLACE FUNCTION delete_animal_photo(animal_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
    photo_path TEXT;
BEGIN
    -- Get current photo URL
    SELECT photo_url INTO photo_path
    FROM public.animals
    WHERE id = animal_uuid;
    
    -- Update animal record
    UPDATE public.animals
    SET photo_url = NULL,
        updated_at = NOW()
    WHERE id = animal_uuid;
    
    -- Note: Actual file deletion would be done via Supabase client
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up orphaned files
CREATE OR REPLACE FUNCTION cleanup_orphaned_documents()
RETURNS TABLE (
    file_path TEXT,
    created_at TIMESTAMPTZ
) AS $$
BEGIN
    -- Find documents in database that don't exist in storage
    -- This is a reference implementation
    RETURN QUERY
    SELECT 
        d.storage_path,
        d.created_at
    FROM public.documents d
    WHERE d.created_at < NOW() - INTERVAL '90 days'
    AND NOT EXISTS (
        SELECT 1 FROM public.animals WHERE id = d.entity_id AND entity_type = 'animal'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STORAGE USAGE TRACKING
-- =====================================================

-- Create a table to track storage usage
CREATE TABLE IF NOT EXISTS public.storage_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bucket_name TEXT NOT NULL,
    user_id UUID REFERENCES public.profiles(id),
    file_count INTEGER DEFAULT 0,
    total_size_bytes BIGINT DEFAULT 0,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Function to update storage usage
CREATE OR REPLACE FUNCTION update_storage_usage()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.storage_usage (bucket_name, user_id, file_count, total_size_bytes)
        VALUES (NEW.bucket_id, auth.uid(), 1, COALESCE(NEW.size, 0))
        ON CONFLICT (bucket_name, user_id) 
        DO UPDATE SET
            file_count = public.storage_usage.file_count + 1,
            total_size_bytes = public.storage_usage.total_size_bytes + COALESCE(NEW.size, 0),
            last_updated = NOW();
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.storage_usage
        SET file_count = file_count - 1,
            total_size_bytes = total_size_bytes - COALESCE(OLD.size, 0),
            last_updated = NOW()
        WHERE bucket_name = OLD.bucket_id 
        AND user_id = auth.uid();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add unique constraint to storage_usage
ALTER TABLE public.storage_usage ADD CONSTRAINT unique_bucket_user UNIQUE (bucket_name, user_id);

-- =====================================================
-- FILE TYPE VALIDATION
-- =====================================================

-- Function to validate file type
CREATE OR REPLACE FUNCTION validate_file_type(
    file_name TEXT,
    allowed_types TEXT[]
)
RETURNS BOOLEAN AS $$
DECLARE
    file_extension TEXT;
BEGIN
    file_extension := LOWER(SUBSTRING(file_name FROM '\.([^.]*)$'));
    RETURN file_extension = ANY(allowed_types);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'Storage Configuration Completed';
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'Buckets Created:';
    RAISE NOTICE '  - animal-photos (public)';
    RAISE NOTICE '  - documents (private)';
    RAISE NOTICE '  - health-records (private)';
    RAISE NOTICE '  - avatars (public)';
    RAISE NOTICE '  - reports (private)';
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'Storage Policies: Configured';
    RAISE NOTICE 'Helper Functions: Created';
    RAISE NOTICE '===================================================';
END $$;
