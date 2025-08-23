-- Create properties table
CREATE TABLE public.properties (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id UUID NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price NUMERIC NOT NULL,
    location TEXT NOT NULL,
    address TEXT NOT NULL,
    property_type TEXT NOT NULL DEFAULT 'apartment',
    bedrooms INTEGER DEFAULT 0,
    bathrooms INTEGER DEFAULT 0,
    square_meters NUMERIC,
    year_built INTEGER,
    features TEXT[],
    images TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active',
    is_featured BOOLEAN DEFAULT false,
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

-- Create policies for properties
CREATE POLICY "Properties are viewable by everyone" 
ON public.properties 
FOR SELECT 
USING (status = 'active');

CREATE POLICY "Agents can create their own properties" 
ON public.properties 
FOR INSERT 
WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update their own properties" 
ON public.properties 
FOR UPDATE 
USING (auth.uid() = agent_id);

CREATE POLICY "Agents can delete their own properties" 
ON public.properties 
FOR DELETE 
USING (auth.uid() = agent_id);

-- Create property favorites table
CREATE TABLE public.property_favorites (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    property_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, property_id)
);

-- Enable RLS on favorites
ALTER TABLE public.property_favorites ENABLE ROW LEVEL SECURITY;

-- Create policies for favorites
CREATE POLICY "Users can manage their own favorites" 
ON public.property_favorites 
FOR ALL 
USING (auth.uid() = user_id);

-- Create property inquiries table
CREATE TABLE public.property_inquiries (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    inquirer_id UUID NOT NULL,
    agent_id UUID NOT NULL,
    message TEXT NOT NULL,
    inquirer_name TEXT NOT NULL,
    inquirer_email TEXT NOT NULL,
    inquirer_phone TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    responded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on inquiries
ALTER TABLE public.property_inquiries ENABLE ROW LEVEL SECURITY;

-- Create policies for inquiries
CREATE POLICY "Users can create property inquiries" 
ON public.property_inquiries 
FOR INSERT 
WITH CHECK (auth.uid() = inquirer_id);

CREATE POLICY "Users can view their own inquiries" 
ON public.property_inquiries 
FOR SELECT 
USING (auth.uid() = inquirer_id);

CREATE POLICY "Agents can view inquiries for their properties" 
ON public.property_inquiries 
FOR SELECT 
USING (auth.uid() = agent_id);

CREATE POLICY "Agents can update inquiries for their properties" 
ON public.property_inquiries 
FOR UPDATE 
USING (auth.uid() = agent_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for properties
CREATE TRIGGER update_properties_updated_at
    BEFORE UPDATE ON public.properties
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_properties_agent_id ON public.properties(agent_id);
CREATE INDEX idx_properties_location ON public.properties(location);
CREATE INDEX idx_properties_property_type ON public.properties(property_type);
CREATE INDEX idx_properties_price ON public.properties(price);
CREATE INDEX idx_properties_status ON public.properties(status);
CREATE INDEX idx_property_favorites_user_id ON public.property_favorites(user_id);
CREATE INDEX idx_property_favorites_property_id ON public.property_favorites(property_id);
CREATE INDEX idx_property_inquiries_agent_id ON public.property_inquiries(agent_id);
CREATE INDEX idx_property_inquiries_property_id ON public.property_inquiries(property_id);