-- Add RLS Policies for new marketplace tables

-- RLS Policies for product_reviews
CREATE POLICY "Everyone can view approved reviews" ON public.product_reviews
  FOR SELECT USING (is_approved = true);

CREATE POLICY "Users can create reviews for their purchases" ON public.product_reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Users can update their own reviews" ON public.product_reviews
  FOR UPDATE USING (reviewer_id = auth.uid());

CREATE POLICY "Super admins can manage all reviews" ON public.product_reviews
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for vendor_reviews
CREATE POLICY "Everyone can view approved vendor reviews" ON public.vendor_reviews
  FOR SELECT USING (is_approved = true);

CREATE POLICY "Users can create vendor reviews" ON public.vendor_reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Users can update their own vendor reviews" ON public.vendor_reviews
  FOR UPDATE USING (reviewer_id = auth.uid());

CREATE POLICY "Super admins can manage vendor reviews" ON public.vendor_reviews
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for marketplace_orders
CREATE POLICY "Users can view their own orders" ON public.marketplace_orders
  FOR SELECT USING (customer_id = auth.uid());

CREATE POLICY "Vendors can view orders for their products" ON public.marketplace_orders
  FOR SELECT USING (
    vendor_id IN (
      SELECT id FROM public.vendors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create orders" ON public.marketplace_orders
  FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Vendors can update their orders" ON public.marketplace_orders
  FOR UPDATE USING (
    vendor_id IN (
      SELECT id FROM public.vendors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Super admins can manage all orders" ON public.marketplace_orders
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for marketplace_order_items
CREATE POLICY "Users can view their order items" ON public.marketplace_order_items
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM public.marketplace_orders WHERE customer_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can view their order items" ON public.marketplace_order_items
  FOR SELECT USING (
    order_id IN (
      SELECT mo.id FROM public.marketplace_orders mo
      JOIN public.vendors v ON v.id = mo.vendor_id
      WHERE v.user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage order items" ON public.marketplace_order_items
  FOR ALL USING (true)
  WITH CHECK (true);