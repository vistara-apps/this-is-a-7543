-- KnowYourRights AI Database Schema
-- This file contains the complete database schema for Supabase

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    subscription_status VARCHAR(20) DEFAULT 'free' CHECK (subscription_status IN ('free', 'premium')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- State legal information table
CREATE TABLE public.state_legal_info (
    state_abbreviation VARCHAR(2) PRIMARY KEY,
    state_name VARCHAR(50) NOT NULL,
    rights_summary JSONB NOT NULL,
    do_not_say_scripts JSONB NOT NULL,
    do_say_scripts JSONB NOT NULL,
    contact_info JSONB NOT NULL,
    state_specific_laws JSONB,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User location history table
CREATE TABLE public.user_location_history (
    location_history_id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    state_abbreviation VARCHAR(2) REFERENCES public.state_legal_info(state_abbreviation),
    city VARCHAR(100),
    address TEXT,
    accuracy_meters INTEGER
);

-- Recordings table
CREATE TABLE public.recordings (
    recording_id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    audio_url TEXT,
    video_url TEXT,
    ipfs_hash VARCHAR(100),
    location_data JSONB,
    shared_with JSONB DEFAULT '[]'::jsonb,
    duration_seconds INTEGER,
    file_size_bytes BIGINT,
    recording_type VARCHAR(20) DEFAULT 'interaction' CHECK (recording_type IN ('interaction', 'evidence', 'practice')),
    is_encrypted BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Alert logs table
CREATE TABLE public.alert_logs (
    alert_log_id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('emergency', 'check_in', 'panic')),
    recipients JSONB NOT NULL,
    location_sent JSONB,
    message_sent TEXT,
    delivery_status JSONB DEFAULT '{}'::jsonb,
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Saved scripts table (for user customizations)
CREATE TABLE public.saved_scripts (
    script_id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    language VARCHAR(5) DEFAULT 'en',
    category VARCHAR(50),
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emergency contacts table
CREATE TABLE public.emergency_contacts (
    contact_id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    relationship VARCHAR(50),
    is_primary BOOLEAN DEFAULT false,
    notification_preferences JSONB DEFAULT '{"sms": true, "call": false, "email": false}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription history table
CREATE TABLE public.subscription_history (
    subscription_history_id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
    stripe_subscription_id VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    status VARCHAR(20) NOT NULL,
    plan_id VARCHAR(50) NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences table
CREATE TABLE public.user_preferences (
    user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE PRIMARY KEY,
    preferred_language VARCHAR(5) DEFAULT 'en',
    auto_location_detection BOOLEAN DEFAULT true,
    emergency_auto_record BOOLEAN DEFAULT false,
    notification_settings JSONB DEFAULT '{"alerts": true, "updates": true, "marketing": false}'::jsonb,
    privacy_settings JSONB DEFAULT '{"share_location": false, "anonymous_usage": true}'::jsonb,
    ui_preferences JSONB DEFAULT '{"theme": "dark", "compact_mode": false}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_subscription_status ON public.users(subscription_status);
CREATE INDEX idx_users_created_at ON public.users(created_at);

CREATE INDEX idx_location_history_user_id ON public.user_location_history(user_id);
CREATE INDEX idx_location_history_timestamp ON public.user_location_history(timestamp);
CREATE INDEX idx_location_history_state ON public.user_location_history(state_abbreviation);

CREATE INDEX idx_recordings_user_id ON public.recordings(user_id);
CREATE INDEX idx_recordings_timestamp ON public.recordings(timestamp);
CREATE INDEX idx_recordings_type ON public.recordings(recording_type);

CREATE INDEX idx_alert_logs_user_id ON public.alert_logs(user_id);
CREATE INDEX idx_alert_logs_timestamp ON public.alert_logs(timestamp);
CREATE INDEX idx_alert_logs_type ON public.alert_logs(alert_type);

CREATE INDEX idx_saved_scripts_user_id ON public.saved_scripts(user_id);
CREATE INDEX idx_saved_scripts_category ON public.saved_scripts(category);

CREATE INDEX idx_emergency_contacts_user_id ON public.emergency_contacts(user_id);
CREATE INDEX idx_emergency_contacts_primary ON public.emergency_contacts(is_primary);

CREATE INDEX idx_subscription_history_user_id ON public.subscription_history(user_id);
CREATE INDEX idx_subscription_history_stripe_sub ON public.subscription_history(stripe_subscription_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_scripts_updated_at BEFORE UPDATE ON public.saved_scripts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_emergency_contacts_updated_at BEFORE UPDATE ON public.emergency_contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscription_history_updated_at BEFORE UPDATE ON public.subscription_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON public.user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = user_id);

-- Location history policies
CREATE POLICY "Users can view own location history" ON public.user_location_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own location history" ON public.user_location_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Recordings policies
CREATE POLICY "Users can view own recordings" ON public.recordings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recordings" ON public.recordings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recordings" ON public.recordings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own recordings" ON public.recordings
    FOR DELETE USING (auth.uid() = user_id);

-- Alert logs policies
CREATE POLICY "Users can view own alert logs" ON public.alert_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alert logs" ON public.alert_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Saved scripts policies
CREATE POLICY "Users can manage own saved scripts" ON public.saved_scripts
    FOR ALL USING (auth.uid() = user_id);

-- Emergency contacts policies
CREATE POLICY "Users can manage own emergency contacts" ON public.emergency_contacts
    FOR ALL USING (auth.uid() = user_id);

-- Subscription history policies
CREATE POLICY "Users can view own subscription history" ON public.subscription_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription history" ON public.subscription_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User preferences policies
CREATE POLICY "Users can manage own preferences" ON public.user_preferences
    FOR ALL USING (auth.uid() = user_id);

-- State legal info is public (read-only)
ALTER TABLE public.state_legal_info ENABLE ROW LEVEL SECURITY;
CREATE POLICY "State legal info is public" ON public.state_legal_info
    FOR SELECT TO public USING (true);

-- Insert initial state legal information
INSERT INTO public.state_legal_info (state_abbreviation, state_name, rights_summary, do_not_say_scripts, do_say_scripts, contact_info) VALUES
('CA', 'California', 
 '["You have the right to remain silent", "You have the right to refuse searches without a warrant", "You have the right to ask if you are free to leave", "You have the right to record police interactions in public", "You have the right to an attorney"]'::jsonb,
 '["Do not admit guilt or wrongdoing", "Do not argue or become confrontational", "Do not resist physically", "Do not lie or provide false information", "Do not consent to searches without understanding your rights"]'::jsonb,
 '["Am I free to leave?", "I am exercising my right to remain silent", "I do not consent to any searches", "I want to speak to an attorney", "I am recording this interaction for my safety"]'::jsonb,
 '{"police": "911", "legal_aid": "1-800-520-2356", "aclu": "1-415-621-2493"}'::jsonb),

('NY', 'New York',
 '["You have the right to remain silent", "You have the right to refuse searches without a warrant", "You have the right to ask if you are free to leave", "You have the right to record police interactions in public", "You have the right to an attorney"]'::jsonb,
 '["Do not admit guilt or wrongdoing", "Do not argue or become confrontational", "Do not resist physically", "Do not lie or provide false information", "Do not consent to searches without understanding your rights"]'::jsonb,
 '["Am I free to leave?", "I am exercising my right to remain silent", "I do not consent to any searches", "I want to speak to an attorney", "I am recording this interaction for my safety"]'::jsonb,
 '{"police": "911", "legal_aid": "1-212-577-3300", "aclu": "1-212-549-2500"}'::jsonb),

('TX', 'Texas',
 '["You have the right to remain silent", "You have the right to refuse searches without a warrant", "You have the right to ask if you are free to leave", "You have the right to record police interactions in public", "You have the right to an attorney"]'::jsonb,
 '["Do not admit guilt or wrongdoing", "Do not argue or become confrontational", "Do not resist physically", "Do not lie or provide false information", "Do not consent to searches without understanding your rights"]'::jsonb,
 '["Am I free to leave?", "I am exercising my right to remain silent", "I do not consent to any searches", "I want to speak to an attorney", "I am recording this interaction for my safety"]'::jsonb,
 '{"police": "911", "legal_aid": "1-800-504-7030", "aclu": "1-713-942-8146"}'::jsonb);

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (user_id, email)
    VALUES (NEW.id, NEW.email);
    
    INSERT INTO public.user_preferences (user_id)
    VALUES (NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create user profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to clean up user data on deletion
CREATE OR REPLACE FUNCTION public.handle_user_delete()
RETURNS TRIGGER AS $$
BEGIN
    -- Clean up user data when auth user is deleted
    DELETE FROM public.users WHERE user_id = OLD.id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to clean up user data on auth user deletion
CREATE TRIGGER on_auth_user_deleted
    AFTER DELETE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_user_delete();
