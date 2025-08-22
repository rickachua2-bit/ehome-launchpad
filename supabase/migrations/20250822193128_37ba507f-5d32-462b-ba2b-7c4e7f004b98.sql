-- Create property listings table
CREATE TABLE public.properties (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(15,2) NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('house', 'apartment', 'land', 'commercial')),
  availability TEXT NOT NULL CHECK (availability IN ('for_rent', 'for_sale', 'pay_to_own')),
  bedrooms INTEGER,
  bathrooms INTEGER,
  size_sqft INTEGER,
  location TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  images TEXT[] DEFAULT '{}',
  amenities TEXT[] DEFAULT '{}',
  is_verified BOOLEAN DEFAULT false,
  agent_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create agents table
CREATE TABLE public.agents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  profile_image TEXT,
  bio TEXT,
  is_verified BOOLEAN DEFAULT false,
  rating DECIMAL(2,1) DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user favorites table
CREATE TABLE public.user_favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, property_id)
);

-- Create saved searches table
CREATE TABLE public.saved_searches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  location TEXT,
  min_price DECIMAL(15,2),
  max_price DECIMAL(15,2),
  property_type TEXT,
  bedrooms INTEGER,
  bathrooms INTEGER,
  availability TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

-- Properties policies - readable by everyone, writable by authenticated users
CREATE POLICY "Properties are viewable by everyone" 
ON public.properties 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create properties" 
ON public.properties 
FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Agents policies - readable by everyone
CREATE POLICY "Agents are viewable by everyone" 
ON public.agents 
FOR SELECT 
USING (true);

-- User favorites policies - users can only access their own favorites
CREATE POLICY "Users can view their own favorites" 
ON public.user_favorites 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own favorites" 
ON public.user_favorites 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own favorites" 
ON public.user_favorites 
FOR DELETE 
TO authenticated
USING (auth.uid()::text = user_id::text);

-- Saved searches policies - users can only access their own saved searches
CREATE POLICY "Users can view their own saved searches" 
ON public.saved_searches 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own saved searches" 
ON public.saved_searches 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own saved searches" 
ON public.saved_searches 
FOR UPDATE 
TO authenticated
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own saved searches" 
ON public.saved_searches 
FOR DELETE 
TO authenticated
USING (auth.uid()::text = user_id::text);

-- Add foreign key constraint for agent_id
ALTER TABLE public.properties 
ADD CONSTRAINT fk_properties_agent 
FOREIGN KEY (agent_id) REFERENCES public.agents(id);

-- Create indexes for better performance
CREATE INDEX idx_properties_location ON public.properties(location);
CREATE INDEX idx_properties_price ON public.properties(price);
CREATE INDEX idx_properties_type ON public.properties(property_type);
CREATE INDEX idx_properties_availability ON public.properties(availability);
CREATE INDEX idx_user_favorites_user_id ON public.user_favorites(user_id);
CREATE INDEX idx_saved_searches_user_id ON public.saved_searches(user_id);

-- Create function to update updated_at column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_properties_updated_at
    BEFORE UPDATE ON public.properties
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_agents_updated_at
    BEFORE UPDATE ON public.agents
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_saved_searches_updated_at
    BEFORE UPDATE ON public.saved_searches
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample agents
INSERT INTO public.agents (name, email, phone, bio, is_verified, rating, total_reviews) VALUES
('Sarah Johnson', 'sarah@ehomes.com', '+234-801-234-5678', 'Experienced real estate agent specializing in luxury properties in Lagos and Abuja.', true, 4.8, 127),
('Michael Chen', 'michael@ehomes.com', '+234-802-345-6789', 'Commercial real estate expert with 10+ years experience in office spaces and retail.', true, 4.6, 89),
('Amina Bello', 'amina@ehomes.com', '+234-803-456-7890', 'Residential property specialist focusing on affordable housing and first-time buyers.', true, 4.9, 156);

-- Insert sample properties
INSERT INTO public.properties (title, description, price, property_type, availability, bedrooms, bathrooms, size_sqft, location, images, amenities, is_verified, agent_id) VALUES
('Modern 3BR Apartment in Victoria Island', 'Luxurious 3-bedroom apartment with ocean view, fully furnished with modern amenities. Located in the heart of Victoria Island with easy access to business districts.', 2500000.00, 'apartment', 'for_rent', 3, 2, 1200, 'Victoria Island, Lagos', '{"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1565182999561-18d7dc61c393?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop"}', '{"Swimming Pool", "Gym", "24/7 Security", "Parking", "Generator", "Air Conditioning"}', true, (SELECT id FROM public.agents WHERE name = 'Sarah Johnson')),

('4BR Duplex for Sale in Lekki', 'Beautiful 4-bedroom duplex in a serene estate with excellent security. Perfect for families looking for a peaceful environment with modern facilities.', 45000000.00, 'house', 'for_sale', 4, 3, 2000, 'Lekki, Lagos', '{"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&h=600&fit=crop"}', '{"Garden", "Parking", "Security", "Generator", "Borehole", "Fitted Kitchen"}', true, (SELECT id FROM public.agents WHERE name = 'Amina Bello')),

('Commercial Office Space in Ikoyi', 'Prime commercial office space suitable for corporate headquarters. Modern building with excellent infrastructure and prestigious location.', 8000000.00, 'commercial', 'for_rent', 0, 4, 3500, 'Ikoyi, Lagos', '{"https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=600&fit=crop"}', '{"Conference Rooms", "Parking", "24/7 Security", "Generator", "High Speed Internet", "Elevator"}', true, (SELECT id FROM public.agents WHERE name = 'Michael Chen')),

('2BR Apartment - Pay-to-Own', 'Affordable 2-bedroom apartment with flexible payment options. Perfect for young professionals starting their property ownership journey.', 18000000.00, 'apartment', 'pay_to_own', 2, 2, 900, 'Surulere, Lagos', '{"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop"}', '{"Parking", "Security", "Generator", "Water Supply"}', false, (SELECT id FROM public.agents WHERE name = 'Amina Bello')),

('Land for Sale in Abuja', 'Prime residential land in a fast-developing area of Abuja. Perfect for building your dream home or investment property.', 25000000.00, 'land', 'for_sale', 0, 0, 5000, 'Gwarinpa, Abuja', '{"https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600&fit=crop"}', '{"Title Document", "Survey Plan", "Government Allocation"}', true, (SELECT id FROM public.agents WHERE name = 'Sarah Johnson')),

('5BR Mansion in Banana Island', 'Luxurious 5-bedroom mansion in exclusive Banana Island. Premium location with world-class amenities and waterfront view.', 150000000.00, 'house', 'for_sale', 5, 4, 4500, 'Banana Island, Lagos', '{"https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=800&h=600&fit=crop"}', '{"Swimming Pool", "Gym", "Cinema", "Wine Cellar", "Garden", "Staff Quarters", "Jetty Access"}', true, (SELECT id FROM public.agents WHERE name = 'Sarah Johnson'));