export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      addon_catalog: {
        Row: {
          addon_type: string
          created_at: string | null
          description: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          monthly_price_agent: number
          monthly_price_developer: number
          name: string
          updated_at: string | null
          usage_limits: Json | null
        }
        ComputedFields: never
        Insert: {
          addon_type: string
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          monthly_price_agent: number
          monthly_price_developer: number
          name: string
          updated_at?: string | null
          usage_limits?: Json | null
        }
        Update: {
          addon_type?: string
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          monthly_price_agent?: number
          monthly_price_developer?: number
          name?: string
          updated_at?: string | null
          usage_limits?: Json | null
        }
        Relationships: []
      }
      addon_usage_tracking: {
        Row: {
          addon_type: string
          created_at: string | null
          id: string
          subscription_id: string
          usage_count: number | null
          usage_date: string | null
          usage_metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          addon_type: string
          created_at?: string | null
          id?: string
          subscription_id: string
          usage_count?: number | null
          usage_date?: string | null
          usage_metadata?: Json | null
        }
        Update: {
          addon_type?: string
          created_at?: string | null
          id?: string
          subscription_id?: string
          usage_count?: number | null
          usage_date?: string | null
          usage_metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "addon_usage_tracking_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_addon_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_alert_logs: {
        Row: {
          alert_type: string
          created_at: string
          id: string
          message: string
          meta: NonNullable<Json>
          recipients: string[]
        }
        ComputedFields: never
        Insert: {
          alert_type: string
          created_at?: string
          id?: string
          message: string
          meta?: NonNullable<Json>
          recipients?: string[]
        }
        Update: {
          alert_type?: string
          created_at?: string
          id?: string
          message?: string
          meta?: NonNullable<Json>
          recipients?: string[]
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action_details: Json | null
          action_type: string
          admin_role: Database["public"]["Enums"]["app_role"]
          admin_user_id: string
          created_at: string | null
          id: string
          ip_address: unknown
          module_name: string
          target_id: string | null
          target_type: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action_details?: Json | null
          action_type: string
          admin_role: Database["public"]["Enums"]["app_role"]
          admin_user_id: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          module_name: string
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Update: {
          action_details?: Json | null
          action_type?: string
          admin_role?: Database["public"]["Enums"]["app_role"]
          admin_user_id?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          module_name?: string
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      admin_notification_preferences: {
        Row: {
          admin_user_id: string
          created_at: string | null
          email_enabled: boolean | null
          id: string
          in_app_enabled: boolean | null
          notification_type: string
          phone_number: string | null
          sms_enabled: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          created_at?: string | null
          email_enabled?: boolean | null
          id?: string
          in_app_enabled?: boolean | null
          notification_type: string
          phone_number?: string | null
          sms_enabled?: boolean | null
          updated_at?: string | null
        }
        Update: {
          admin_user_id?: string
          created_at?: string | null
          email_enabled?: boolean | null
          id?: string
          in_app_enabled?: boolean | null
          notification_type?: string
          phone_number?: string | null
          sms_enabled?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      admin_otp_logs: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string | null
          id: string
          metadata: Json | null
          otp_purpose: string
          success: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          otp_purpose: string
          success?: boolean | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          otp_purpose?: string
          success?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_report_logs: {
        Row: {
          created_at: string
          id: string
          metadata: NonNullable<Json>
          period_end: string
          period_start: string
          period_type: string
          sent_to: string[]
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          period_end: string
          period_start: string
          period_type: string
          sent_to?: string[]
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          period_end?: string
          period_start?: string
          period_type?: string
          sent_to?: string[]
          status?: string
        }
        Relationships: []
      }
      admin_report_settings: {
        Row: {
          alert_defaults: boolean
          alert_disputes: boolean
          alert_escrow: boolean
          alert_revenue_milestone: boolean
          alerts_email_enabled: boolean
          alerts_push_enabled: boolean
          alerts_sms_enabled: boolean
          created_at: string
          id: string
          monthly_enabled: boolean
          quarterly_enabled: boolean
          recipient_emails: string[]
          revenue_milestone_threshold: number
          updated_at: string
          weekly_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          alert_defaults?: boolean
          alert_disputes?: boolean
          alert_escrow?: boolean
          alert_revenue_milestone?: boolean
          alerts_email_enabled?: boolean
          alerts_push_enabled?: boolean
          alerts_sms_enabled?: boolean
          created_at?: string
          id?: string
          monthly_enabled?: boolean
          quarterly_enabled?: boolean
          recipient_emails?: string[]
          revenue_milestone_threshold?: number
          updated_at?: string
          weekly_enabled?: boolean
        }
        Update: {
          alert_defaults?: boolean
          alert_disputes?: boolean
          alert_escrow?: boolean
          alert_revenue_milestone?: boolean
          alerts_email_enabled?: boolean
          alerts_push_enabled?: boolean
          alerts_sms_enabled?: boolean
          created_at?: string
          id?: string
          monthly_enabled?: boolean
          quarterly_enabled?: boolean
          recipient_emails?: string[]
          revenue_milestone_threshold?: number
          updated_at?: string
          weekly_enabled?: boolean
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          created_at: string | null
          id: string
          is_encrypted: boolean | null
          setting_category: string
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_encrypted?: boolean | null
          setting_category: string
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_encrypted?: boolean | null
          setting_category?: string
          setting_key?: string
          setting_value?: NonNullable<Json>
          updated_at?: string | null
        }
        Relationships: []
      }
      agent_availability: {
        Row: {
          agent_id: string
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean | null
          start_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_active?: boolean | null
          start_time: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean | null
          start_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      agent_badge_notifications: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          new_badge: string | null
          notification_type: string
          previous_badge: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          new_badge?: string | null
          notification_type: string
          previous_badge?: string | null
          title: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          new_badge?: string | null
          notification_type?: string
          previous_badge?: string | null
          title?: string
        }
        Relationships: []
      }
      agent_blocked_slots: {
        Row: {
          agent_id: string
          blocked_date: string
          created_at: string
          end_time: string | null
          id: string
          is_full_day: boolean | null
          reason: string | null
          start_time: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          blocked_date: string
          created_at?: string
          end_time?: string | null
          id?: string
          is_full_day?: boolean | null
          reason?: string | null
          start_time?: string | null
          updated_at?: string
        }
        Update: {
          agent_id?: string
          blocked_date?: string
          created_at?: string
          end_time?: string | null
          id?: string
          is_full_day?: boolean | null
          reason?: string | null
          start_time?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      agent_custom_slots: {
        Row: {
          agent_id: string
          available_date: string
          created_at: string
          end_time: string
          id: string
          is_active: boolean | null
          start_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          available_date: string
          created_at?: string
          end_time: string
          id?: string
          is_active?: boolean | null
          start_time: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          available_date?: string
          created_at?: string
          end_time?: string
          id?: string
          is_active?: boolean | null
          start_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      agent_google_calendar_connections: {
        Row: {
          access_token: string
          agent_id: string
          calendar_id: string
          created_at: string
          google_email: string
          google_user_id: string
          id: string
          is_active: boolean
          last_sync_at: string | null
          refresh_token: string
          sync_enabled: boolean
          token_expires_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          agent_id: string
          calendar_id?: string
          created_at?: string
          google_email: string
          google_user_id: string
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          refresh_token: string
          sync_enabled?: boolean
          token_expires_at: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          agent_id?: string
          calendar_id?: string
          created_at?: string
          google_email?: string
          google_user_id?: string
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          refresh_token?: string
          sync_enabled?: boolean
          token_expires_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      agent_performance_metrics: {
        Row: {
          agent_id: string
          average_rating: number | null
          cancelled_inspections: number | null
          completed_inspections: number | null
          created_at: string
          id: string
          last_updated_properties: number | null
          no_show_count: number | null
          penalty_points: number | null
          response_rate: number | null
          subscription_tier: string | null
          total_inspections: number | null
          total_reviews: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          average_rating?: number | null
          cancelled_inspections?: number | null
          completed_inspections?: number | null
          created_at?: string
          id?: string
          last_updated_properties?: number | null
          no_show_count?: number | null
          penalty_points?: number | null
          response_rate?: number | null
          subscription_tier?: string | null
          total_inspections?: number | null
          total_reviews?: number | null
          updated_at?: string
        }
        Update: {
          agent_id?: string
          average_rating?: number | null
          cancelled_inspections?: number | null
          completed_inspections?: number | null
          created_at?: string
          id?: string
          last_updated_properties?: number | null
          no_show_count?: number | null
          penalty_points?: number | null
          response_rate?: number | null
          subscription_tier?: string | null
          total_inspections?: number | null
          total_reviews?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      agent_reviews: {
        Row: {
          agent_id: string
          comment: string | null
          created_at: string
          id: string
          is_approved: boolean
          is_flagged: boolean
          is_verified: boolean
          property_id: string | null
          rating: number
          reviewer_id: string
          transaction_id: string | null
          transaction_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          is_flagged?: boolean
          is_verified?: boolean
          property_id?: string | null
          rating: number
          reviewer_id: string
          transaction_id?: string | null
          transaction_type: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          is_flagged?: boolean
          is_verified?: boolean
          property_id?: string | null
          rating?: number
          reviewer_id?: string
          transaction_id?: string | null
          transaction_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      agent_status_reminders: {
        Row: {
          agent_id: string
          completed_at: string | null
          created_at: string
          due_date: string
          escalation_count: number | null
          id: string
          inspection_booking_id: string | null
          property_id: string
          reminder_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          completed_at?: string | null
          created_at?: string
          due_date: string
          escalation_count?: number | null
          id?: string
          inspection_booking_id?: string | null
          property_id: string
          reminder_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          completed_at?: string | null
          created_at?: string
          due_date?: string
          escalation_count?: number | null
          id?: string
          inspection_booking_id?: string | null
          property_id?: string
          reminder_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      agent_subscriptions: {
        Row: {
          agent_id: string
          auto_renewal_enabled: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          monthly_amount: number
          next_billing_date: string | null
          status: string
          subscription_tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          status?: string
          subscription_tier?: string
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          status?: string
          subscription_tier?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      agent_trust_ratings: {
        Row: {
          agent_id: string
          badge_earned_at: string | null
          badge_level: string | null
          created_at: string
          id: string
          last_calculated_at: string | null
          late_updates: number | null
          missed_updates: number | null
          timely_updates: number | null
          total_properties: number | null
          trust_score: number | null
          updated_at: string
          user_reports_resolved: number | null
          user_reports_valid: number | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          badge_earned_at?: string | null
          badge_level?: string | null
          created_at?: string
          id?: string
          last_calculated_at?: string | null
          late_updates?: number | null
          missed_updates?: number | null
          timely_updates?: number | null
          total_properties?: number | null
          trust_score?: number | null
          updated_at?: string
          user_reports_resolved?: number | null
          user_reports_valid?: number | null
        }
        Update: {
          agent_id?: string
          badge_earned_at?: string | null
          badge_level?: string | null
          created_at?: string
          id?: string
          last_calculated_at?: string | null
          late_updates?: number | null
          missed_updates?: number | null
          timely_updates?: number | null
          total_properties?: number | null
          trust_score?: number | null
          updated_at?: string
          user_reports_resolved?: number | null
          user_reports_valid?: number | null
        }
        Relationships: []
      }
      agents: {
        Row: {
          banner_image: string | null
          bio: string | null
          business_logo: string | null
          company_name: string | null
          completed_transactions: number | null
          created_at: string
          current_upload_count: number | null
          display_preference: string | null
          email: string
          featured_properties: string[] | null
          id: string
          is_verified: boolean | null
          last_upload_reset: string | null
          name: string
          notification_preferences: Json | null
          performance_score: number | null
          phone: string | null
          profile_image: string | null
          rating: number | null
          social_links: Json | null
          subscription_tier: string | null
          total_reviews: number | null
          trust_score: number | null
          two_factor_enabled: boolean | null
          updated_at: string
          user_id: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          banner_image?: string | null
          bio?: string | null
          business_logo?: string | null
          company_name?: string | null
          completed_transactions?: number | null
          created_at?: string
          current_upload_count?: number | null
          display_preference?: string | null
          email: string
          featured_properties?: string[] | null
          id?: string
          is_verified?: boolean | null
          last_upload_reset?: string | null
          name: string
          notification_preferences?: Json | null
          performance_score?: number | null
          phone?: string | null
          profile_image?: string | null
          rating?: number | null
          social_links?: Json | null
          subscription_tier?: string | null
          total_reviews?: number | null
          trust_score?: number | null
          two_factor_enabled?: boolean | null
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Update: {
          banner_image?: string | null
          bio?: string | null
          business_logo?: string | null
          company_name?: string | null
          completed_transactions?: number | null
          created_at?: string
          current_upload_count?: number | null
          display_preference?: string | null
          email?: string
          featured_properties?: string[] | null
          id?: string
          is_verified?: boolean | null
          last_upload_reset?: string | null
          name?: string
          notification_preferences?: Json | null
          performance_score?: number | null
          phone?: string | null
          profile_image?: string | null
          rating?: number | null
          social_links?: Json | null
          subscription_tier?: string | null
          total_reviews?: number | null
          trust_score?: number | null
          two_factor_enabled?: boolean | null
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      ai_360_tours: {
        Row: {
          ai_model_used: string | null
          created_at: string | null
          error_message: string | null
          generation_status: string
          id: string
          property_id: string
          source_images: Json | null
          tour_data: Json | null
          tour_name: string | null
          updated_at: string | null
          user_id: string
          user_type: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          ai_model_used?: string | null
          created_at?: string | null
          error_message?: string | null
          generation_status?: string
          id?: string
          property_id: string
          source_images?: Json | null
          tour_data?: Json | null
          tour_name?: string | null
          updated_at?: string | null
          user_id: string
          user_type: string
          views_count?: number | null
        }
        Update: {
          ai_model_used?: string | null
          created_at?: string | null
          error_message?: string | null
          generation_status?: string
          id?: string
          property_id?: string
          source_images?: Json | null
          tour_data?: Json | null
          tour_name?: string | null
          updated_at?: string | null
          user_id?: string
          user_type?: string
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_360_tours_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_360_tours_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_call_agent_configs: {
        Row: {
          available_properties: string[] | null
          business_hours: Json | null
          config_name: string
          created_at: string
          fallback_phone: string | null
          forward_to_agent_after_hours: boolean | null
          greeting_message: string
          id: string
          is_active: boolean | null
          qualification_questions: Json | null
          send_sms_followup: boolean | null
          sms_template: string | null
          system_prompt: string
          updated_at: string
          user_id: string
          voice_id: string | null
        }
        ComputedFields: never
        Insert: {
          available_properties?: string[] | null
          business_hours?: Json | null
          config_name: string
          created_at?: string
          fallback_phone?: string | null
          forward_to_agent_after_hours?: boolean | null
          greeting_message?: string
          id?: string
          is_active?: boolean | null
          qualification_questions?: Json | null
          send_sms_followup?: boolean | null
          sms_template?: string | null
          system_prompt?: string
          updated_at?: string
          user_id: string
          voice_id?: string | null
        }
        Update: {
          available_properties?: string[] | null
          business_hours?: Json | null
          config_name?: string
          created_at?: string
          fallback_phone?: string | null
          forward_to_agent_after_hours?: boolean | null
          greeting_message?: string
          id?: string
          is_active?: boolean | null
          qualification_questions?: Json | null
          send_sms_followup?: boolean | null
          sms_template?: string | null
          system_prompt?: string
          updated_at?: string
          user_id?: string
          voice_id?: string | null
        }
        Relationships: []
      }
      ai_call_appointments: {
        Row: {
          appointment_type: string
          call_session_id: string
          caller_email: string | null
          caller_name: string
          caller_phone: string
          confirmation_sent: boolean | null
          created_at: string
          duration_minutes: number | null
          id: string
          lead_id: string | null
          notes: string | null
          property_id: string
          reminder_sent: boolean | null
          scheduled_date: string
          scheduled_time: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          appointment_type: string
          call_session_id: string
          caller_email?: string | null
          caller_name: string
          caller_phone: string
          confirmation_sent?: boolean | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          property_id: string
          reminder_sent?: boolean | null
          scheduled_date: string
          scheduled_time: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          appointment_type?: string
          call_session_id?: string
          caller_email?: string | null
          caller_name?: string
          caller_phone?: string
          confirmation_sent?: boolean | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          property_id?: string
          reminder_sent?: boolean | null
          scheduled_date?: string
          scheduled_time?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_call_appointments_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "ai_call_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_appointments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_appointments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_appointments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_call_lead_qualifications: {
        Row: {
          bathrooms_min: number | null
          bedrooms_max: number | null
          bedrooms_min: number | null
          budget_max: number | null
          budget_min: number | null
          call_session_id: string
          created_at: string
          current_situation: string | null
          deal_breakers: string[] | null
          financing_status: string | null
          id: string
          lead_id: string | null
          location_preferences: string[] | null
          must_have_features: string[] | null
          property_type_preferences: string[] | null
          qualification_notes: Json | null
          qualification_score: number | null
          timeline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bathrooms_min?: number | null
          bedrooms_max?: number | null
          bedrooms_min?: number | null
          budget_max?: number | null
          budget_min?: number | null
          call_session_id: string
          created_at?: string
          current_situation?: string | null
          deal_breakers?: string[] | null
          financing_status?: string | null
          id?: string
          lead_id?: string | null
          location_preferences?: string[] | null
          must_have_features?: string[] | null
          property_type_preferences?: string[] | null
          qualification_notes?: Json | null
          qualification_score?: number | null
          timeline?: string | null
          updated_at?: string
        }
        Update: {
          bathrooms_min?: number | null
          bedrooms_max?: number | null
          bedrooms_min?: number | null
          budget_max?: number | null
          budget_min?: number | null
          call_session_id?: string
          created_at?: string
          current_situation?: string | null
          deal_breakers?: string[] | null
          financing_status?: string | null
          id?: string
          lead_id?: string | null
          location_preferences?: string[] | null
          must_have_features?: string[] | null
          property_type_preferences?: string[] | null
          qualification_notes?: Json | null
          qualification_score?: number | null
          timeline?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_call_lead_qualifications_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "ai_call_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_lead_qualifications_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_call_sessions: {
        Row: {
          call_type: string
          caller_email: string | null
          caller_name: string | null
          caller_phone: string | null
          cost_amount: number | null
          created_at: string
          duration_seconds: number | null
          elevenlabs_conversation_id: string | null
          end_reason: string | null
          ended_at: string | null
          id: string
          lead_id: string | null
          metadata: Json | null
          property_id: string | null
          recording_url: string | null
          session_status: string
          started_at: string
          transcript_url: string | null
          twilio_call_sid: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          call_type: string
          caller_email?: string | null
          caller_name?: string | null
          caller_phone?: string | null
          cost_amount?: number | null
          created_at?: string
          duration_seconds?: number | null
          elevenlabs_conversation_id?: string | null
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          lead_id?: string | null
          metadata?: Json | null
          property_id?: string | null
          recording_url?: string | null
          session_status?: string
          started_at?: string
          transcript_url?: string | null
          twilio_call_sid?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          call_type?: string
          caller_email?: string | null
          caller_name?: string | null
          caller_phone?: string | null
          cost_amount?: number | null
          created_at?: string
          duration_seconds?: number | null
          elevenlabs_conversation_id?: string | null
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          lead_id?: string | null
          metadata?: Json | null
          property_id?: string | null
          recording_url?: string | null
          session_status?: string
          started_at?: string
          transcript_url?: string | null
          twilio_call_sid?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_call_sessions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_sessions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_sessions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_call_transcripts: {
        Row: {
          call_session_id: string
          confidence_score: number | null
          created_at: string
          id: string
          message_text: string
          metadata: Json | null
          speaker_role: string
          timestamp: string
        }
        ComputedFields: never
        Insert: {
          call_session_id: string
          confidence_score?: number | null
          created_at?: string
          id?: string
          message_text: string
          metadata?: Json | null
          speaker_role: string
          timestamp?: string
        }
        Update: {
          call_session_id?: string
          confidence_score?: number | null
          created_at?: string
          id?: string
          message_text?: string
          metadata?: Json | null
          speaker_role?: string
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_call_transcripts_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "ai_call_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      auto_debit_settings: {
        Row: {
          created_at: string
          id: string
          is_active: boolean | null
          max_retry_attempts: number | null
          notification_preferences: Json | null
          paystack_authorization_code: string | null
          preferred_method: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          max_retry_attempts?: number | null
          notification_preferences?: Json | null
          paystack_authorization_code?: string | null
          preferred_method?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          max_retry_attempts?: number | null
          notification_preferences?: Json | null
          paystack_authorization_code?: string | null
          preferred_method?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      betting_providers: {
        Row: {
          api_status: string | null
          commission_rate: number | null
          created_at: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          max_deposit_amount: number | null
          min_deposit_amount: number | null
          provider_code: string
          provider_name: string
          service_areas: string[] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_status?: string | null
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          max_deposit_amount?: number | null
          min_deposit_amount?: number | null
          provider_code: string
          provider_name: string
          service_areas?: string[] | null
          updated_at?: string | null
        }
        Update: {
          api_status?: string | null
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          max_deposit_amount?: number | null
          min_deposit_amount?: number | null
          provider_code?: string
          provider_name?: string
          service_areas?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      billing_history: {
        Row: {
          amount: number
          authorization_code: string | null
          billing_cycle: string | null
          billing_type: string
          created_at: string | null
          currency: string | null
          failure_reason: string | null
          id: string
          metadata: Json | null
          next_billing_date: string | null
          payment_provider: string
          payment_reference: string
          provider_id: string
          provider_type: string
          reference_id: string
          status: string | null
          transaction_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          authorization_code?: string | null
          billing_cycle?: string | null
          billing_type: string
          created_at?: string | null
          currency?: string | null
          failure_reason?: string | null
          id?: string
          metadata?: Json | null
          next_billing_date?: string | null
          payment_provider: string
          payment_reference: string
          provider_id: string
          provider_type: string
          reference_id: string
          status?: string | null
          transaction_date?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          authorization_code?: string | null
          billing_cycle?: string | null
          billing_type?: string
          created_at?: string | null
          currency?: string | null
          failure_reason?: string | null
          id?: string
          metadata?: Json | null
          next_billing_date?: string | null
          payment_provider?: string
          payment_reference?: string
          provider_id?: string
          provider_type?: string
          reference_id?: string
          status?: string | null
          transaction_date?: string | null
          user_id?: string
        }
        Relationships: []
      }
      booking_tracking_events: {
        Row: {
          booking_id: string
          created_at: string
          event_description: string
          event_type: string
          id: string
          location_lat: number | null
          location_lng: number | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          event_description: string
          event_type: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          event_description?: string
          event_type?: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_tracking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "logistics_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          selected_color: string | null
          selected_size: string | null
          special_instructions: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          selected_color?: string | null
          selected_size?: string | null
          special_instructions?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          selected_color?: string | null
          selected_size?: string | null
          special_instructions?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_notifications: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean | null
          is_sent_email: boolean | null
          message_id: string | null
          notification_type: string
          title: string
          user_id: string
          video_call_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          message_id?: string | null
          notification_type: string
          title: string
          user_id: string
          video_call_id?: string | null
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          message_id?: string | null
          notification_type?: string
          title?: string
          user_id?: string
          video_call_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_chat_notifications_conversation"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_chat_notifications_message"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_chat_notifications_video_call"
            columns: ["video_call_id"]
            isOneToOne: false
            referencedRelation: "video_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_activity_log: {
        Row: {
          activity_description: string | null
          activity_title: string
          activity_type: string
          agent_id: string
          created_at: string
          deal_id: string
          id: string
          metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          activity_description?: string | null
          activity_title: string
          activity_type: string
          agent_id: string
          created_at?: string
          deal_id: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          activity_description?: string | null
          activity_title?: string
          activity_type?: string
          agent_id?: string
          created_at?: string
          deal_id?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_activity_log_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "co_broking_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_admin_reviews: {
        Row: {
          admin_id: string | null
          application_id: string | null
          automated_flags: Json | null
          created_at: string
          id: string
          priority_level: string
          request_id: string | null
          review_notes: string | null
          review_status: string
          review_type: string
          reviewed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_id?: string | null
          application_id?: string | null
          automated_flags?: Json | null
          created_at?: string
          id?: string
          priority_level?: string
          request_id?: string | null
          review_notes?: string | null
          review_status?: string
          review_type: string
          reviewed_at?: string | null
          updated_at?: string
        }
        Update: {
          admin_id?: string | null
          application_id?: string | null
          automated_flags?: Json | null
          created_at?: string
          id?: string
          priority_level?: string
          request_id?: string | null
          review_notes?: string | null
          review_status?: string
          review_type?: string
          reviewed_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_admin_reviews_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "co_broking_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "co_broking_admin_reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "co_broking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_applications: {
        Row: {
          applicant_agent_id: string
          applicant_email: string
          applicant_name: string
          application_status: string
          applied_at: string
          created_at: string
          experience_description: string | null
          id: string
          metadata: Json | null
          proposed_contribution: string
          rejection_reason: string | null
          request_id: string
          requested_commission_percentage: number
          reviewed_at: string | null
          reviewed_by_agent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applicant_agent_id: string
          applicant_email: string
          applicant_name: string
          application_status?: string
          applied_at?: string
          created_at?: string
          experience_description?: string | null
          id?: string
          metadata?: Json | null
          proposed_contribution: string
          rejection_reason?: string | null
          request_id: string
          requested_commission_percentage: number
          reviewed_at?: string | null
          reviewed_by_agent_id?: string | null
          updated_at?: string
        }
        Update: {
          applicant_agent_id?: string
          applicant_email?: string
          applicant_name?: string
          application_status?: string
          applied_at?: string
          created_at?: string
          experience_description?: string | null
          id?: string
          metadata?: Json | null
          proposed_contribution?: string
          rejection_reason?: string | null
          request_id?: string
          requested_commission_percentage?: number
          reviewed_at?: string | null
          reviewed_by_agent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_applications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "co_broking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_call_admin_actions: {
        Row: {
          action_metadata: Json | null
          action_reason: string | null
          action_type: string
          admin_id: string
          call_session_id: string
          created_at: string | null
          id: string
          target_agent_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_metadata?: Json | null
          action_reason?: string | null
          action_type: string
          admin_id: string
          call_session_id: string
          created_at?: string | null
          id?: string
          target_agent_id?: string | null
        }
        Update: {
          action_metadata?: Json | null
          action_reason?: string | null
          action_type?: string
          admin_id?: string
          call_session_id?: string
          created_at?: string | null
          id?: string
          target_agent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_call_admin_actions_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "co_broking_call_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_call_notifications: {
        Row: {
          call_metadata: Json | null
          call_session_id: string
          created_at: string | null
          id: string
          is_read: boolean | null
          is_sent_email: boolean | null
          is_sent_push: boolean | null
          message: string
          notification_type: string
          read_at: string | null
          recipient_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          call_metadata?: Json | null
          call_session_id: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          is_sent_push?: boolean | null
          message: string
          notification_type: string
          read_at?: string | null
          recipient_id: string
          title: string
        }
        Update: {
          call_metadata?: Json | null
          call_session_id?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          is_sent_push?: boolean | null
          message?: string
          notification_type?: string
          read_at?: string | null
          recipient_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_call_notifications_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "co_broking_call_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_call_participants: {
        Row: {
          agent_email: string
          agent_id: string
          agent_name: string
          call_session_id: string
          connection_quality: string | null
          created_at: string | null
          id: string
          is_moderator: boolean | null
          is_muted: boolean | null
          joined_at: string | null
          left_at: string | null
          participant_status: string
          peer_id: string | null
          updated_at: string | null
          video_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          agent_email: string
          agent_id: string
          agent_name: string
          call_session_id: string
          connection_quality?: string | null
          created_at?: string | null
          id?: string
          is_moderator?: boolean | null
          is_muted?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          participant_status?: string
          peer_id?: string | null
          updated_at?: string | null
          video_enabled?: boolean | null
        }
        Update: {
          agent_email?: string
          agent_id?: string
          agent_name?: string
          call_session_id?: string
          connection_quality?: string | null
          created_at?: string | null
          id?: string
          is_moderator?: boolean | null
          is_muted?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          participant_status?: string
          peer_id?: string | null
          updated_at?: string | null
          video_enabled?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_call_participants_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "co_broking_call_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_call_sessions: {
        Row: {
          admin_joined: boolean | null
          admin_user_id: string | null
          call_quality_score: number | null
          call_status: string
          call_type: string
          connected_at: string | null
          created_at: string | null
          deal_id: string
          duration_seconds: number | null
          end_reason: string | null
          ended_at: string | null
          id: string
          initiated_by: string
          metadata: Json | null
          network_stats: Json | null
          recording_enabled: boolean | null
          recording_url: string | null
          session_id: string
          started_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_joined?: boolean | null
          admin_user_id?: string | null
          call_quality_score?: number | null
          call_status?: string
          call_type: string
          connected_at?: string | null
          created_at?: string | null
          deal_id: string
          duration_seconds?: number | null
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          initiated_by: string
          metadata?: Json | null
          network_stats?: Json | null
          recording_enabled?: boolean | null
          recording_url?: string | null
          session_id: string
          started_at?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_joined?: boolean | null
          admin_user_id?: string | null
          call_quality_score?: number | null
          call_status?: string
          call_type?: string
          connected_at?: string | null
          created_at?: string | null
          deal_id?: string
          duration_seconds?: number | null
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          initiated_by?: string
          metadata?: Json | null
          network_stats?: Json | null
          recording_enabled?: boolean | null
          recording_url?: string | null
          session_id?: string
          started_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_call_sessions_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "co_broking_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_call_settings: {
        Row: {
          agent_id: string
          auto_answer: boolean | null
          available_hours: Json | null
          blocked_agents: string[] | null
          call_recording_consent: boolean | null
          calls_enabled: boolean | null
          created_at: string | null
          email_notifications_enabled: boolean | null
          id: string
          preferred_call_quality: string | null
          push_notifications_enabled: boolean | null
          timezone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          auto_answer?: boolean | null
          available_hours?: Json | null
          blocked_agents?: string[] | null
          call_recording_consent?: boolean | null
          calls_enabled?: boolean | null
          created_at?: string | null
          email_notifications_enabled?: boolean | null
          id?: string
          preferred_call_quality?: string | null
          push_notifications_enabled?: boolean | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          auto_answer?: boolean | null
          available_hours?: Json | null
          blocked_agents?: string[] | null
          call_recording_consent?: boolean | null
          calls_enabled?: boolean | null
          created_at?: string | null
          email_notifications_enabled?: boolean | null
          id?: string
          preferred_call_quality?: string | null
          push_notifications_enabled?: boolean | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      co_broking_deals: {
        Row: {
          commission_collected_at: string | null
          created_at: string
          deal_closed_at: string | null
          deal_description: string | null
          deal_status: string
          deal_title: string
          deal_value: number | null
          escrow_status: string
          escrow_transaction_id: string | null
          id: string
          initiating_agent_id: string
          lead_id: string | null
          metadata: Json | null
          property_id: string | null
          total_commission_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commission_collected_at?: string | null
          created_at?: string
          deal_closed_at?: string | null
          deal_description?: string | null
          deal_status?: string
          deal_title: string
          deal_value?: number | null
          escrow_status?: string
          escrow_transaction_id?: string | null
          id?: string
          initiating_agent_id: string
          lead_id?: string | null
          metadata?: Json | null
          property_id?: string | null
          total_commission_amount?: number
          updated_at?: string
        }
        Update: {
          commission_collected_at?: string | null
          created_at?: string
          deal_closed_at?: string | null
          deal_description?: string | null
          deal_status?: string
          deal_title?: string
          deal_value?: number | null
          escrow_status?: string
          escrow_transaction_id?: string | null
          id?: string
          initiating_agent_id?: string
          lead_id?: string | null
          metadata?: Json | null
          property_id?: string | null
          total_commission_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_deals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "co_broking_deals_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "co_broking_deals_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_disputes: {
        Row: {
          admin_notes: string | null
          assigned_admin_id: string | null
          created_at: string
          current_status: string
          deal_id: string
          dispute_description: string
          dispute_title: string
          dispute_type: string
          disputed_commission_amount: number | null
          id: string
          initiated_by_agent_id: string
          priority_level: string
          proposed_resolution: string | null
          resolution_date: string | null
          resolution_details: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_admin_id?: string | null
          created_at?: string
          current_status?: string
          deal_id: string
          dispute_description: string
          dispute_title: string
          dispute_type: string
          disputed_commission_amount?: number | null
          id?: string
          initiated_by_agent_id: string
          priority_level?: string
          proposed_resolution?: string | null
          resolution_date?: string | null
          resolution_details?: string | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          assigned_admin_id?: string | null
          created_at?: string
          current_status?: string
          deal_id?: string
          dispute_description?: string
          dispute_title?: string
          dispute_type?: string
          disputed_commission_amount?: number | null
          id?: string
          initiated_by_agent_id?: string
          priority_level?: string
          proposed_resolution?: string | null
          resolution_date?: string | null
          resolution_details?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_disputes_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "co_broking_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_escrow_transactions: {
        Row: {
          actual_release_date: string | null
          created_at: string
          deal_id: string
          escrow_type: string
          id: string
          metadata: Json | null
          payment_provider: string | null
          payment_reference: string | null
          processed_by_user_id: string | null
          processing_fee: number | null
          scheduled_release_date: string | null
          transaction_amount: number
          transaction_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_release_date?: string | null
          created_at?: string
          deal_id: string
          escrow_type: string
          id?: string
          metadata?: Json | null
          payment_provider?: string | null
          payment_reference?: string | null
          processed_by_user_id?: string | null
          processing_fee?: number | null
          scheduled_release_date?: string | null
          transaction_amount: number
          transaction_status?: string
          updated_at?: string
        }
        Update: {
          actual_release_date?: string | null
          created_at?: string
          deal_id?: string
          escrow_type?: string
          id?: string
          metadata?: Json | null
          payment_provider?: string | null
          payment_reference?: string | null
          processed_by_user_id?: string | null
          processing_fee?: number | null
          scheduled_release_date?: string | null
          transaction_amount?: number
          transaction_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_escrow_transactions_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "co_broking_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_marketplace_analytics: {
        Row: {
          active_regions: string[] | null
          agent_id: string
          avg_commission_earned: number
          created_at: string
          id: string
          last_activity_at: string | null
          preferred_property_types: string[] | null
          success_rate: number
          total_applications_sent: number
          total_deals_joined: number
          total_marketplace_earnings: number
          total_requests_posted: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_regions?: string[] | null
          agent_id: string
          avg_commission_earned?: number
          created_at?: string
          id?: string
          last_activity_at?: string | null
          preferred_property_types?: string[] | null
          success_rate?: number
          total_applications_sent?: number
          total_deals_joined?: number
          total_marketplace_earnings?: number
          total_requests_posted?: number
          updated_at?: string
        }
        Update: {
          active_regions?: string[] | null
          agent_id?: string
          avg_commission_earned?: number
          created_at?: string
          id?: string
          last_activity_at?: string | null
          preferred_property_types?: string[] | null
          success_rate?: number
          total_applications_sent?: number
          total_deals_joined?: number
          total_marketplace_earnings?: number
          total_requests_posted?: number
          updated_at?: string
        }
        Relationships: []
      }
      co_broking_participants: {
        Row: {
          accepted_at: string | null
          agent_email: string
          agent_id: string
          agent_name: string
          commission_amount: number
          commission_percentage: number
          created_at: string
          deal_id: string
          id: string
          invited_at: string
          participation_status: string
          payout_amount: number | null
          payout_date: string | null
          payout_status: string
          role_type: string
          updated_at: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          agent_email: string
          agent_id: string
          agent_name: string
          commission_amount?: number
          commission_percentage: number
          created_at?: string
          deal_id: string
          id?: string
          invited_at?: string
          participation_status?: string
          payout_amount?: number | null
          payout_date?: string | null
          payout_status?: string
          role_type?: string
          updated_at?: string
          wallet_transaction_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          agent_email?: string
          agent_id?: string
          agent_name?: string
          commission_amount?: number
          commission_percentage?: number
          created_at?: string
          deal_id?: string
          id?: string
          invited_at?: string
          participation_status?: string
          payout_amount?: number | null
          payout_date?: string | null
          payout_status?: string
          role_type?: string
          updated_at?: string
          wallet_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_participants_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "co_broking_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_request_views: {
        Row: {
          clicked_apply: boolean | null
          id: string
          request_id: string
          view_duration_seconds: number | null
          viewed_at: string
          viewer_agent_id: string
        }
        ComputedFields: never
        Insert: {
          clicked_apply?: boolean | null
          id?: string
          request_id: string
          view_duration_seconds?: number | null
          viewed_at?: string
          viewer_agent_id: string
        }
        Update: {
          clicked_apply?: boolean | null
          id?: string
          request_id?: string
          view_duration_seconds?: number | null
          viewed_at?: string
          viewer_agent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_request_views_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "co_broking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_requests: {
        Row: {
          auto_approval_enabled: boolean
          available_commission_percentage: number
          budget_max: number | null
          budget_min: number | null
          created_at: string
          current_participants_count: number
          description: string
          expires_at: string
          id: string
          lead_id: string | null
          listing_type: string
          location: string
          max_participants: number
          metadata: Json | null
          posting_agent_commission_percentage: number
          posting_agent_id: string
          preferred_agent_criteria: string | null
          priority_level: string
          property_details: Json | null
          property_id: string | null
          property_type: string
          request_status: string
          requirements_description: string | null
          tags: string[] | null
          title: string
          total_commission_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_approval_enabled?: boolean
          available_commission_percentage: number
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string
          current_participants_count?: number
          description: string
          expires_at?: string
          id?: string
          lead_id?: string | null
          listing_type: string
          location: string
          max_participants?: number
          metadata?: Json | null
          posting_agent_commission_percentage: number
          posting_agent_id: string
          preferred_agent_criteria?: string | null
          priority_level?: string
          property_details?: Json | null
          property_id?: string | null
          property_type: string
          request_status?: string
          requirements_description?: string | null
          tags?: string[] | null
          title: string
          total_commission_amount: number
          updated_at?: string
        }
        Update: {
          auto_approval_enabled?: boolean
          available_commission_percentage?: number
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string
          current_participants_count?: number
          description?: string
          expires_at?: string
          id?: string
          lead_id?: string | null
          listing_type?: string
          location?: string
          max_participants?: number
          metadata?: Json | null
          posting_agent_commission_percentage?: number
          posting_agent_id?: string
          preferred_agent_criteria?: string | null
          priority_level?: string
          property_details?: Json | null
          property_id?: string | null
          property_type?: string
          request_status?: string
          requirements_description?: string | null
          tags?: string[] | null
          title?: string
          total_commission_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_requests_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "co_broking_requests_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "co_broking_requests_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      co_broking_settings: {
        Row: {
          auto_payout_enabled: boolean
          created_at: string
          dispute_resolution_sla_hours: number
          escrow_hold_days: number
          id: string
          max_participants_per_deal: number
          min_commission_percentage: number
          minimum_deal_value: number
          platform_fee_percentage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_payout_enabled?: boolean
          created_at?: string
          dispute_resolution_sla_hours?: number
          escrow_hold_days?: number
          id?: string
          max_participants_per_deal?: number
          min_commission_percentage?: number
          minimum_deal_value?: number
          platform_fee_percentage?: number
          updated_at?: string
        }
        Update: {
          auto_payout_enabled?: boolean
          created_at?: string
          dispute_resolution_sla_hours?: number
          escrow_hold_days?: number
          id?: string
          max_participants_per_deal?: number
          min_commission_percentage?: number
          minimum_deal_value?: number
          platform_fee_percentage?: number
          updated_at?: string
        }
        Relationships: []
      }
      co_broking_webrtc_signals: {
        Row: {
          call_session_id: string
          created_at: string | null
          expires_at: string | null
          from_agent_id: string
          id: string
          processed: boolean | null
          signal_data: NonNullable<Json>
          signal_type: string
          to_agent_id: string
        }
        ComputedFields: never
        Insert: {
          call_session_id: string
          created_at?: string | null
          expires_at?: string | null
          from_agent_id: string
          id?: string
          processed?: boolean | null
          signal_data: NonNullable<Json>
          signal_type: string
          to_agent_id: string
        }
        Update: {
          call_session_id?: string
          created_at?: string | null
          expires_at?: string | null
          from_agent_id?: string
          id?: string
          processed?: boolean | null
          signal_data?: NonNullable<Json>
          signal_type?: string
          to_agent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "co_broking_webrtc_signals_call_session_id_fkey"
            columns: ["call_session_id"]
            isOneToOne: false
            referencedRelation: "co_broking_call_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_notifications: {
        Row: {
          contract_id: string
          contract_type: string
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          notification_type: string
          scheduled_for: string
          sent_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contract_id: string
          contract_type: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          notification_type: string
          scheduled_for?: string
          sent_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          contract_id?: string
          contract_type?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          notification_type?: string
          scheduled_for?: string
          sent_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      contract_payments: {
        Row: {
          amount: number
          auto_debit_attempt_count: number | null
          auto_debit_failure_reason: string | null
          contract_id: string
          contract_type: string
          created_at: string
          days_overdue: number | null
          due_date: string
          equity_portion: number | null
          escrow_transaction_id: string | null
          id: string
          interest_portion: number | null
          is_auto_debit: boolean | null
          late_fee: number | null
          payment_date: string
          payment_method: string
          payment_notes: string | null
          payment_reference: string
          payment_status: string
          paystack_reference: string | null
          processed_by: string | null
          rental_portion: number | null
          updated_at: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          auto_debit_attempt_count?: number | null
          auto_debit_failure_reason?: string | null
          contract_id: string
          contract_type: string
          created_at?: string
          days_overdue?: number | null
          due_date: string
          equity_portion?: number | null
          escrow_transaction_id?: string | null
          id?: string
          interest_portion?: number | null
          is_auto_debit?: boolean | null
          late_fee?: number | null
          payment_date: string
          payment_method: string
          payment_notes?: string | null
          payment_reference?: string
          payment_status?: string
          paystack_reference?: string | null
          processed_by?: string | null
          rental_portion?: number | null
          updated_at?: string
          wallet_transaction_id?: string | null
        }
        Update: {
          amount?: number
          auto_debit_attempt_count?: number | null
          auto_debit_failure_reason?: string | null
          contract_id?: string
          contract_type?: string
          created_at?: string
          days_overdue?: number | null
          due_date?: string
          equity_portion?: number | null
          escrow_transaction_id?: string | null
          id?: string
          interest_portion?: number | null
          is_auto_debit?: boolean | null
          late_fee?: number | null
          payment_date?: string
          payment_method?: string
          payment_notes?: string | null
          payment_reference?: string
          payment_status?: string
          paystack_reference?: string | null
          processed_by?: string | null
          rental_portion?: number | null
          updated_at?: string
          wallet_transaction_id?: string | null
        }
        Relationships: []
      }
      conversations: {
        Row: {
          conversation_type: string
          created_at: string
          escrow_amount: number | null
          escrow_transaction_id: string | null
          id: string
          is_active: boolean | null
          language_preference: string | null
          last_message_at: string | null
          last_message_id: string | null
          participant_1_id: string
          participant_1_unread_count: number | null
          participant_2_id: string
          participant_2_unread_count: number | null
          property_id: string | null
          service_booking_id: string | null
          updated_at: string
          verification_level: string | null
        }
        ComputedFields: never
        Insert: {
          conversation_type?: string
          created_at?: string
          escrow_amount?: number | null
          escrow_transaction_id?: string | null
          id?: string
          is_active?: boolean | null
          language_preference?: string | null
          last_message_at?: string | null
          last_message_id?: string | null
          participant_1_id: string
          participant_1_unread_count?: number | null
          participant_2_id: string
          participant_2_unread_count?: number | null
          property_id?: string | null
          service_booking_id?: string | null
          updated_at?: string
          verification_level?: string | null
        }
        Update: {
          conversation_type?: string
          created_at?: string
          escrow_amount?: number | null
          escrow_transaction_id?: string | null
          id?: string
          is_active?: boolean | null
          language_preference?: string | null
          last_message_at?: string | null
          last_message_id?: string | null
          participant_1_id?: string
          participant_1_unread_count?: number | null
          participant_2_id?: string
          participant_2_unread_count?: number | null
          property_id?: string | null
          service_booking_id?: string | null
          updated_at?: string
          verification_level?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_conversations_last_message"
            columns: ["last_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_activities: {
        Row: {
          activity_type: string
          agent_id: string
          created_at: string
          description: string | null
          id: string
          lead_id: string
          metadata: Json | null
          title: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          agent_id: string
          created_at?: string
          description?: string | null
          id?: string
          lead_id: string
          metadata?: Json | null
          title: string
        }
        Update: {
          activity_type?: string
          agent_id?: string
          created_at?: string
          description?: string | null
          id?: string
          lead_id?: string
          metadata?: Json | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_lead_property_interests: {
        Row: {
          created_at: string
          id: string
          interest_level: string | null
          lead_id: string
          notes: string | null
          property_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          interest_level?: string | null
          lead_id: string
          notes?: string | null
          property_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          interest_level?: string | null
          lead_id?: string
          notes?: string | null
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_lead_property_interests_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_leads: {
        Row: {
          agent_id: string
          assigned_to: string | null
          budget_max: number | null
          budget_min: number | null
          created_at: string
          email: string | null
          id: string
          location_preference: string | null
          name: string
          next_followup_date: string | null
          notes: string | null
          phone: string | null
          priority: Database["public"]["Enums"]["lead_priority"]
          property_type: string | null
          source: string | null
          stage: Database["public"]["Enums"]["lead_stage"]
          stage_changed_at: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          assigned_to?: string | null
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string
          email?: string | null
          id?: string
          location_preference?: string | null
          name: string
          next_followup_date?: string | null
          notes?: string | null
          phone?: string | null
          priority?: Database["public"]["Enums"]["lead_priority"]
          property_type?: string | null
          source?: string | null
          stage?: Database["public"]["Enums"]["lead_stage"]
          stage_changed_at?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          agent_id?: string
          assigned_to?: string | null
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string
          email?: string | null
          id?: string
          location_preference?: string | null
          name?: string
          next_followup_date?: string | null
          notes?: string | null
          phone?: string | null
          priority?: Database["public"]["Enums"]["lead_priority"]
          property_type?: string | null
          source?: string | null
          stage?: Database["public"]["Enums"]["lead_stage"]
          stage_changed_at?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      crm_tasks: {
        Row: {
          agent_id: string
          completed: boolean | null
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          lead_id: string
          priority: Database["public"]["Enums"]["lead_priority"]
          task_type: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          lead_id: string
          priority?: Database["public"]["Enums"]["lead_priority"]
          task_type?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          lead_id?: string
          priority?: Database["public"]["Enums"]["lead_priority"]
          task_type?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      cross_provider_leaderboard: {
        Row: {
          avg_rating: number | null
          category_ranking: number | null
          completed_transactions: number | null
          created_at: string | null
          global_ranking: number | null
          id: string
          is_featured: boolean | null
          last_updated: string | null
          performance_score: number | null
          provider_email: string | null
          provider_id: string
          provider_logo: string | null
          provider_name: string
          provider_type: string
          region: string | null
          regional_ranking: number | null
          subscription_tier: string | null
          trust_score: number | null
          weighted_score: number | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          category_ranking?: number | null
          completed_transactions?: number | null
          created_at?: string | null
          global_ranking?: number | null
          id?: string
          is_featured?: boolean | null
          last_updated?: string | null
          performance_score?: number | null
          provider_email?: string | null
          provider_id: string
          provider_logo?: string | null
          provider_name: string
          provider_type: string
          region?: string | null
          regional_ranking?: number | null
          subscription_tier?: string | null
          trust_score?: number | null
          weighted_score?: number | null
        }
        Update: {
          avg_rating?: number | null
          category_ranking?: number | null
          completed_transactions?: number | null
          created_at?: string | null
          global_ranking?: number | null
          id?: string
          is_featured?: boolean | null
          last_updated?: string | null
          performance_score?: number | null
          provider_email?: string | null
          provider_id?: string
          provider_logo?: string | null
          provider_name?: string
          provider_type?: string
          region?: string | null
          regional_ranking?: number | null
          subscription_tier?: string | null
          trust_score?: number | null
          weighted_score?: number | null
        }
        Relationships: []
      }
      cross_provider_notifications: {
        Row: {
          created_at: string | null
          current_category_position: number | null
          current_global_position: number | null
          id: string
          is_read: boolean | null
          message: string
          notification_type: string
          previous_category_position: number | null
          previous_global_position: number | null
          provider_id: string
          provider_type: string
          region: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_category_position?: number | null
          current_global_position?: number | null
          id?: string
          is_read?: boolean | null
          message: string
          notification_type: string
          previous_category_position?: number | null
          previous_global_position?: number | null
          provider_id: string
          provider_type: string
          region?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          current_category_position?: number | null
          current_global_position?: number | null
          id?: string
          is_read?: boolean | null
          message?: string
          notification_type?: string
          previous_category_position?: number | null
          previous_global_position?: number | null
          provider_id?: string
          provider_type?: string
          region?: string | null
          title?: string
        }
        Relationships: []
      }
      cross_provider_ranking_history: {
        Row: {
          avg_rating: number | null
          category_position: number | null
          completed_transactions: number | null
          created_at: string | null
          global_position: number | null
          id: string
          performance_score: number | null
          provider_id: string
          provider_type: string
          ranking_date: string
          region: string | null
          regional_position: number | null
          subscription_tier: string | null
          trust_score: number | null
          weighted_score: number | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          category_position?: number | null
          completed_transactions?: number | null
          created_at?: string | null
          global_position?: number | null
          id?: string
          performance_score?: number | null
          provider_id: string
          provider_type: string
          ranking_date?: string
          region?: string | null
          regional_position?: number | null
          subscription_tier?: string | null
          trust_score?: number | null
          weighted_score?: number | null
        }
        Update: {
          avg_rating?: number | null
          category_position?: number | null
          completed_transactions?: number | null
          created_at?: string | null
          global_position?: number | null
          id?: string
          performance_score?: number | null
          provider_id?: string
          provider_type?: string
          ranking_date?: string
          region?: string | null
          regional_position?: number | null
          subscription_tier?: string | null
          trust_score?: number | null
          weighted_score?: number | null
        }
        Relationships: []
      }
      custom_auth_settings: {
        Row: {
          created_at: string | null
          device_recognition_enabled: boolean | null
          device_trust_duration_days: number | null
          escrow_otp_enabled: boolean | null
          fund_transfer_otp_enabled: boolean | null
          id: string
          inspection_payment_otp_enabled: boolean | null
          login_otp_enabled: boolean | null
          max_otp_attempts: number | null
          max_trusted_devices_per_user: number | null
          min_transaction_amount_for_otp: number | null
          notify_new_device_login: boolean | null
          otp_expiry_minutes: number | null
          password_reset_otp_enabled: boolean | null
          property_transactions_otp_enabled: boolean | null
          rent_payment_otp_enabled: boolean | null
          session_expiry_days: number | null
          signup_otp_enabled: boolean | null
          updated_at: string | null
          wallet_funding_otp_enabled: boolean | null
          withdrawals_otp_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_recognition_enabled?: boolean | null
          device_trust_duration_days?: number | null
          escrow_otp_enabled?: boolean | null
          fund_transfer_otp_enabled?: boolean | null
          id?: string
          inspection_payment_otp_enabled?: boolean | null
          login_otp_enabled?: boolean | null
          max_otp_attempts?: number | null
          max_trusted_devices_per_user?: number | null
          min_transaction_amount_for_otp?: number | null
          notify_new_device_login?: boolean | null
          otp_expiry_minutes?: number | null
          password_reset_otp_enabled?: boolean | null
          property_transactions_otp_enabled?: boolean | null
          rent_payment_otp_enabled?: boolean | null
          session_expiry_days?: number | null
          signup_otp_enabled?: boolean | null
          updated_at?: string | null
          wallet_funding_otp_enabled?: boolean | null
          withdrawals_otp_enabled?: boolean | null
        }
        Update: {
          created_at?: string | null
          device_recognition_enabled?: boolean | null
          device_trust_duration_days?: number | null
          escrow_otp_enabled?: boolean | null
          fund_transfer_otp_enabled?: boolean | null
          id?: string
          inspection_payment_otp_enabled?: boolean | null
          login_otp_enabled?: boolean | null
          max_otp_attempts?: number | null
          max_trusted_devices_per_user?: number | null
          min_transaction_amount_for_otp?: number | null
          notify_new_device_login?: boolean | null
          otp_expiry_minutes?: number | null
          password_reset_otp_enabled?: boolean | null
          property_transactions_otp_enabled?: boolean | null
          rent_payment_otp_enabled?: boolean | null
          session_expiry_days?: number | null
          signup_otp_enabled?: boolean | null
          updated_at?: string | null
          wallet_funding_otp_enabled?: boolean | null
          withdrawals_otp_enabled?: boolean | null
        }
        Relationships: []
      }
      data_cleanup_backups: {
        Row: {
          created_at: string
          id: string
          record: NonNullable<Json>
          run_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          record: NonNullable<Json>
          run_id: string
          table_name: string
        }
        Update: {
          created_at?: string
          id?: string
          record?: NonNullable<Json>
          run_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_cleanup_backups_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "data_cleanup_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      data_cleanup_runs: {
        Row: {
          created_at: string
          deleted_counts: NonNullable<Json>
          finished_at: string | null
          id: string
          notes: string | null
          run_by_user_id: string
          started_at: string
          status: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_counts?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          notes?: string | null
          run_by_user_id: string
          started_at?: string
          status?: string
          summary?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          deleted_counts?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          notes?: string | null
          run_by_user_id?: string
          started_at?: string
          status?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      developer_monthly_statements: {
        Row: {
          active_pay_to_own_contracts: number
          active_rent_to_own_contracts: number
          badge_maintained: boolean | null
          contracts_over_50_percent: number
          created_at: string
          csv_statement_url: string | null
          developer_id: string
          email_sent: boolean | null
          email_sent_at: string | null
          generation_status: string
          id: string
          net_earnings: number
          open_disputes: number
          pdf_statement_url: string | null
          platform_commission_paid: number
          properties_flagged_unavailable: number
          properties_rented_this_month: number
          properties_sold_this_month: number
          statement_month: number
          statement_year: number
          total_earnings: number
          total_escrow_released: number
          total_property_value_managed: number
          trust_badge_level: string | null
          trust_score: number | null
          updated_at: string
          users_with_late_payments: number
          users_with_missed_payments: number
        }
        ComputedFields: never
        Insert: {
          active_pay_to_own_contracts?: number
          active_rent_to_own_contracts?: number
          badge_maintained?: boolean | null
          contracts_over_50_percent?: number
          created_at?: string
          csv_statement_url?: string | null
          developer_id: string
          email_sent?: boolean | null
          email_sent_at?: string | null
          generation_status?: string
          id?: string
          net_earnings?: number
          open_disputes?: number
          pdf_statement_url?: string | null
          platform_commission_paid?: number
          properties_flagged_unavailable?: number
          properties_rented_this_month?: number
          properties_sold_this_month?: number
          statement_month: number
          statement_year: number
          total_earnings?: number
          total_escrow_released?: number
          total_property_value_managed?: number
          trust_badge_level?: string | null
          trust_score?: number | null
          updated_at?: string
          users_with_late_payments?: number
          users_with_missed_payments?: number
        }
        Update: {
          active_pay_to_own_contracts?: number
          active_rent_to_own_contracts?: number
          badge_maintained?: boolean | null
          contracts_over_50_percent?: number
          created_at?: string
          csv_statement_url?: string | null
          developer_id?: string
          email_sent?: boolean | null
          email_sent_at?: string | null
          generation_status?: string
          id?: string
          net_earnings?: number
          open_disputes?: number
          pdf_statement_url?: string | null
          platform_commission_paid?: number
          properties_flagged_unavailable?: number
          properties_rented_this_month?: number
          properties_sold_this_month?: number
          statement_month?: number
          statement_year?: number
          total_earnings?: number
          total_escrow_released?: number
          total_property_value_managed?: number
          trust_badge_level?: string | null
          trust_score?: number | null
          updated_at?: string
          users_with_late_payments?: number
          users_with_missed_payments?: number
        }
        Relationships: []
      }
      developer_subscriptions: {
        Row: {
          auto_renewal_enabled: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          developer_id: string
          id: string
          monthly_amount: number
          next_billing_date: string | null
          status: string
          subscription_tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          developer_id: string
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          status?: string
          subscription_tier?: string
          updated_at?: string | null
        }
        Update: {
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          developer_id?: string
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          status?: string
          subscription_tier?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      developers: {
        Row: {
          address: string | null
          business_registration: string | null
          company_name: string
          completed_projects: number | null
          contact_person: string | null
          created_at: string | null
          current_upload_count: number | null
          description: string | null
          email: string
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          last_upload_reset: string | null
          logo_url: string | null
          performance_score: number | null
          phone: string | null
          rating: number | null
          subscription_tier: string | null
          total_projects: number | null
          total_reviews: number | null
          trust_score: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_registration?: string | null
          company_name: string
          completed_projects?: number | null
          contact_person?: string | null
          created_at?: string | null
          current_upload_count?: number | null
          description?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_upload_reset?: string | null
          logo_url?: string | null
          performance_score?: number | null
          phone?: string | null
          rating?: number | null
          subscription_tier?: string | null
          total_projects?: number | null
          total_reviews?: number | null
          trust_score?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address?: string | null
          business_registration?: string | null
          company_name?: string
          completed_projects?: number | null
          contact_person?: string | null
          created_at?: string | null
          current_upload_count?: number | null
          description?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_upload_reset?: string | null
          logo_url?: string | null
          performance_score?: number | null
          phone?: string | null
          rating?: number | null
          subscription_tier?: string | null
          total_projects?: number | null
          total_reviews?: number | null
          trust_score?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      device_notifications: {
        Row: {
          created_at: string | null
          device_id: string
          device_info: Json | null
          id: string
          is_read: boolean | null
          is_sent_email: boolean | null
          location_info: Json | null
          message: string
          notification_type: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_id: string
          device_info?: Json | null
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          location_info?: Json | null
          message: string
          notification_type: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_id?: string
          device_info?: Json | null
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          location_info?: Json | null
          message?: string
          notification_type?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      dispute_admin_actions: {
        Row: {
          action_description: string
          action_type: string
          admin_id: string
          amount_involved: number | null
          created_at: string
          dispute_id: string
          id: string
          metadata: Json | null
          new_status: Database["public"]["Enums"]["dispute_status"] | null
          previous_status: Database["public"]["Enums"]["dispute_status"] | null
        }
        ComputedFields: never
        Insert: {
          action_description: string
          action_type: string
          admin_id: string
          amount_involved?: number | null
          created_at?: string
          dispute_id: string
          id?: string
          metadata?: Json | null
          new_status?: Database["public"]["Enums"]["dispute_status"] | null
          previous_status?: Database["public"]["Enums"]["dispute_status"] | null
        }
        Update: {
          action_description?: string
          action_type?: string
          admin_id?: string
          amount_involved?: number | null
          created_at?: string
          dispute_id?: string
          id?: string
          metadata?: Json | null
          new_status?: Database["public"]["Enums"]["dispute_status"] | null
          previous_status?: Database["public"]["Enums"]["dispute_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "dispute_admin_actions_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "dispute_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_analytics_summary: {
        Row: {
          average_resolution_time_hours: number | null
          buyer_favor_resolutions: number | null
          created_at: string
          escalated_disputes: number | null
          id: string
          period_end: string
          period_start: string
          resolved_disputes: number | null
          total_disputes: number | null
          total_refund_amount: number | null
          vendor_favor_resolutions: number | null
        }
        ComputedFields: never
        Insert: {
          average_resolution_time_hours?: number | null
          buyer_favor_resolutions?: number | null
          created_at?: string
          escalated_disputes?: number | null
          id?: string
          period_end: string
          period_start: string
          resolved_disputes?: number | null
          total_disputes?: number | null
          total_refund_amount?: number | null
          vendor_favor_resolutions?: number | null
        }
        Update: {
          average_resolution_time_hours?: number | null
          buyer_favor_resolutions?: number | null
          created_at?: string
          escalated_disputes?: number | null
          id?: string
          period_end?: string
          period_start?: string
          resolved_disputes?: number | null
          total_disputes?: number | null
          total_refund_amount?: number | null
          vendor_favor_resolutions?: number | null
        }
        Relationships: []
      }
      dispute_attachments: {
        Row: {
          created_at: string
          dispute_id: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          uploaded_by_id: string
          uploaded_by_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dispute_id: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          uploaded_by_id: string
          uploaded_by_type: string
        }
        Update: {
          created_at?: string
          dispute_id?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          uploaded_by_id?: string
          uploaded_by_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_attachments_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "dispute_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_cases: {
        Row: {
          admin_notes: string | null
          assigned_admin_id: string | null
          buyer_complaint: string
          buyer_id: string
          category: Database["public"]["Enums"]["dispute_category"]
          created_at: string
          dispute_id: string
          escalated_at: string | null
          escalated_by_admin_id: string | null
          escrow_released: boolean | null
          id: string
          order_id: string
          priority_level: string | null
          refund_amount: number | null
          resolution_type:
            | Database["public"]["Enums"]["dispute_resolution_type"]
            | null
          resolved_at: string | null
          resolved_by_admin_id: string | null
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
          vendor_id: string
          vendor_response: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_admin_id?: string | null
          buyer_complaint: string
          buyer_id: string
          category: Database["public"]["Enums"]["dispute_category"]
          created_at?: string
          dispute_id?: string
          escalated_at?: string | null
          escalated_by_admin_id?: string | null
          escrow_released?: boolean | null
          id?: string
          order_id: string
          priority_level?: string | null
          refund_amount?: number | null
          resolution_type?:
            | Database["public"]["Enums"]["dispute_resolution_type"]
            | null
          resolved_at?: string | null
          resolved_by_admin_id?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
          vendor_id: string
          vendor_response?: string | null
        }
        Update: {
          admin_notes?: string | null
          assigned_admin_id?: string | null
          buyer_complaint?: string
          buyer_id?: string
          category?: Database["public"]["Enums"]["dispute_category"]
          created_at?: string
          dispute_id?: string
          escalated_at?: string | null
          escalated_by_admin_id?: string | null
          escrow_released?: boolean | null
          id?: string
          order_id?: string
          priority_level?: string | null
          refund_amount?: number | null
          resolution_type?:
            | Database["public"]["Enums"]["dispute_resolution_type"]
            | null
          resolved_at?: string | null
          resolved_by_admin_id?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
          vendor_id?: string
          vendor_response?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_dispute_vendor"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_timeline: {
        Row: {
          created_at: string
          created_by_id: string | null
          created_by_type: string
          dispute_id: string
          event_description: string
          event_type: string
          id: string
          metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_id?: string | null
          created_by_type: string
          dispute_id: string
          event_description: string
          event_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          created_at?: string
          created_by_id?: string | null
          created_by_type?: string
          dispute_id?: string
          event_description?: string
          event_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "dispute_timeline_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "dispute_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      email_delivery_logs: {
        Row: {
          attempt_details: Json | null
          created_at: string
          delivery_status: string
          error_message: string | null
          failed_at: string | null
          fallback_used: boolean
          id: string
          max_retries: number
          metadata: NonNullable<Json>
          provider_used: string
          recipient_email: string
          retry_count: number
          scheduled_at: string
          sender_email: string
          sent_at: string | null
          sent_via: string
          smtp_response: string | null
          subject: string
          template_type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_details?: Json | null
          created_at?: string
          delivery_status?: string
          error_message?: string | null
          failed_at?: string | null
          fallback_used?: boolean
          id?: string
          max_retries?: number
          metadata?: NonNullable<Json>
          provider_used?: string
          recipient_email: string
          retry_count?: number
          scheduled_at?: string
          sender_email: string
          sent_at?: string | null
          sent_via?: string
          smtp_response?: string | null
          subject: string
          template_type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attempt_details?: Json | null
          created_at?: string
          delivery_status?: string
          error_message?: string | null
          failed_at?: string | null
          fallback_used?: boolean
          id?: string
          max_retries?: number
          metadata?: NonNullable<Json>
          provider_used?: string
          recipient_email?: string
          retry_count?: number
          scheduled_at?: string
          sender_email?: string
          sent_at?: string | null
          sent_via?: string
          smtp_response?: string | null
          subject?: string
          template_type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      email_provider_settings: {
        Row: {
          created_at: string
          created_by: string | null
          enable_fallback: boolean
          fallback_delay_seconds: number
          id: string
          max_retry_attempts: number
          primary_provider: string
          priority_order: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          enable_fallback?: boolean
          fallback_delay_seconds?: number
          id?: string
          max_retry_attempts?: number
          primary_provider?: string
          priority_order?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          enable_fallback?: boolean
          fallback_delay_seconds?: number
          id?: string
          max_retry_attempts?: number
          primary_provider?: string
          priority_order?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      email_provider_status: {
        Row: {
          average_response_time_ms: number | null
          configuration_valid: boolean | null
          created_at: string
          failure_count: number
          id: string
          last_error_message: string | null
          last_failure_at: string | null
          last_success_at: string | null
          provider_name: string
          status: string
          success_count: number
          total_sent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          average_response_time_ms?: number | null
          configuration_valid?: boolean | null
          created_at?: string
          failure_count?: number
          id?: string
          last_error_message?: string | null
          last_failure_at?: string | null
          last_success_at?: string | null
          provider_name: string
          status?: string
          success_count?: number
          total_sent?: number
          updated_at?: string
        }
        Update: {
          average_response_time_ms?: number | null
          configuration_valid?: boolean | null
          created_at?: string
          failure_count?: number
          id?: string
          last_error_message?: string | null
          last_failure_at?: string | null
          last_success_at?: string | null
          provider_name?: string
          status?: string
          success_count?: number
          total_sent?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          created_at: string
          created_by: string | null
          html_template: string
          id: string
          is_active: boolean
          subject_template: string
          template_name: string
          template_type: string
          text_template: string | null
          updated_at: string
          variables: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          html_template: string
          id?: string
          is_active?: boolean
          subject_template: string
          template_name: string
          template_type: string
          text_template?: string | null
          updated_at?: string
          variables?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          created_by?: string | null
          html_template?: string
          id?: string
          is_active?: boolean
          subject_template?: string
          template_name?: string
          template_type?: string
          text_template?: string | null
          updated_at?: string
          variables?: NonNullable<Json>
        }
        Relationships: []
      }
      escrow_events: {
        Row: {
          actor_id: string | null
          created_at: string
          escrow_id: string
          event_description: string | null
          event_type: string
          id: string
          metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          escrow_id: string
          event_description?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          escrow_id?: string
          event_description?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "escrow_events_escrow_id_fkey"
            columns: ["escrow_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      escrow_releases: {
        Row: {
          amount: number
          created_at: string
          escrow_transaction_id: string
          id: string
          inspection_booking_id: string
          metadata: Json | null
          net_amount: number
          platform_commission: number | null
          processed_by: string | null
          reason: string | null
          release_type: string
          released_to: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          escrow_transaction_id: string
          id?: string
          inspection_booking_id: string
          metadata?: Json | null
          net_amount: number
          platform_commission?: number | null
          processed_by?: string | null
          reason?: string | null
          release_type: string
          released_to: string
        }
        Update: {
          amount?: number
          created_at?: string
          escrow_transaction_id?: string
          id?: string
          inspection_booking_id?: string
          metadata?: Json | null
          net_amount?: number
          platform_commission?: number | null
          processed_by?: string | null
          reason?: string | null
          release_type?: string
          released_to?: string
        }
        Relationships: []
      }
      escrow_transactions: {
        Row: {
          admin_notes: string | null
          amount: number
          auto_release_date: string | null
          created_at: string
          currency: string | null
          dispute_raised_at: string | null
          dispute_reason: string | null
          escrow_type: string
          funded_at: string | null
          id: string
          order_id: string | null
          payee_id: string
          payer_id: string
          payment_method: string | null
          payment_reference: string | null
          property_id: string | null
          release_conditions: Json | null
          released_at: string | null
          service_booking_id: string | null
          status: string
          terms_conditions: string | null
          transaction_reference: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount: number
          auto_release_date?: string | null
          created_at?: string
          currency?: string | null
          dispute_raised_at?: string | null
          dispute_reason?: string | null
          escrow_type: string
          funded_at?: string | null
          id?: string
          order_id?: string | null
          payee_id: string
          payer_id: string
          payment_method?: string | null
          payment_reference?: string | null
          property_id?: string | null
          release_conditions?: Json | null
          released_at?: string | null
          service_booking_id?: string | null
          status?: string
          terms_conditions?: string | null
          transaction_reference?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          auto_release_date?: string | null
          created_at?: string
          currency?: string | null
          dispute_raised_at?: string | null
          dispute_reason?: string | null
          escrow_type?: string
          funded_at?: string | null
          id?: string
          order_id?: string | null
          payee_id?: string
          payer_id?: string
          payment_method?: string | null
          payment_reference?: string | null
          property_id?: string | null
          release_conditions?: Json | null
          released_at?: string | null
          service_booking_id?: string | null
          status?: string
          terms_conditions?: string | null
          transaction_reference?: string
          updated_at?: string
        }
        Relationships: []
      }
      exam_pin_purchases: {
        Row: {
          amount: number
          created_at: string
          expires_at: string | null
          id: string
          metadata: Json | null
          pin_code: string
          pin_serial: string | null
          product_id: string
          provider_code: string
          purchase_date: string
          quantity: number
          reference: string
          transaction_id: string | null
          updated_at: string
          user_id: string
          variation_code: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          pin_code: string
          pin_serial?: string | null
          product_id: string
          provider_code: string
          purchase_date?: string
          quantity?: number
          reference: string
          transaction_id?: string | null
          updated_at?: string
          user_id: string
          variation_code?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          pin_code?: string
          pin_serial?: string | null
          product_id?: string
          provider_code?: string
          purchase_date?: string
          quantity?: number
          reference?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
          variation_code?: string | null
        }
        Relationships: []
      }
      featured_listings: {
        Row: {
          auto_renew: boolean | null
          billing_provider: string | null
          created_at: string
          expires_at: string
          featured_duration: string
          id: string
          is_active: boolean | null
          last_renewal_attempt: string | null
          listing_id: string
          listing_type: string
          next_billing_date: string | null
          payment_method_token: string | null
          payment_reference: string | null
          price_paid: number
          provider_id: string
          provider_type: string
          renewal_attempts: number | null
          renewal_failure_reason: string | null
          started_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_renew?: boolean | null
          billing_provider?: string | null
          created_at?: string
          expires_at: string
          featured_duration: string
          id?: string
          is_active?: boolean | null
          last_renewal_attempt?: string | null
          listing_id: string
          listing_type: string
          next_billing_date?: string | null
          payment_method_token?: string | null
          payment_reference?: string | null
          price_paid?: number
          provider_id: string
          provider_type: string
          renewal_attempts?: number | null
          renewal_failure_reason?: string | null
          started_at?: string
          updated_at?: string
        }
        Update: {
          auto_renew?: boolean | null
          billing_provider?: string | null
          created_at?: string
          expires_at?: string
          featured_duration?: string
          id?: string
          is_active?: boolean | null
          last_renewal_attempt?: string | null
          listing_id?: string
          listing_type?: string
          next_billing_date?: string | null
          payment_method_token?: string | null
          payment_reference?: string | null
          price_paid?: number
          provider_id?: string
          provider_type?: string
          renewal_attempts?: number | null
          renewal_failure_reason?: string | null
          started_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      featured_pricing: {
        Row: {
          created_at: string
          currency: string
          duration_type: string
          id: string
          is_active: boolean | null
          listing_type: string
          price: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          duration_type: string
          id?: string
          is_active?: boolean | null
          listing_type: string
          price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          duration_type?: string
          id?: string
          is_active?: boolean | null
          listing_type?: string
          price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      fraud_alerts: {
        Row: {
          action_taken: string | null
          alert_type: string
          created_at: string | null
          description: string
          email_sent: boolean | null
          flagged_at: string | null
          flagged_by: string | null
          fraud_category: string
          id: string
          in_app_notification_sent: boolean | null
          legal_request_id: string
          metadata: Json | null
          resolution_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity_level: string
          sms_sent: boolean | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          alert_type?: string
          created_at?: string | null
          description: string
          email_sent?: boolean | null
          flagged_at?: string | null
          flagged_by?: string | null
          fraud_category: string
          id?: string
          in_app_notification_sent?: boolean | null
          legal_request_id: string
          metadata?: Json | null
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity_level?: string
          sms_sent?: boolean | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          action_taken?: string | null
          alert_type?: string
          created_at?: string | null
          description?: string
          email_sent?: boolean | null
          flagged_at?: string | null
          flagged_by?: string | null
          fraud_category?: string
          id?: string
          in_app_notification_sent?: boolean | null
          legal_request_id?: string
          metadata?: Json | null
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity_level?: string
          sms_sent?: boolean | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fraud_alerts_legal_request_id_fkey"
            columns: ["legal_request_id"]
            isOneToOne: false
            referencedRelation: "legal_services_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      google_calendar_blocked_slots: {
        Row: {
          connection_id: string
          created_at: string
          end_datetime: string
          event_title: string | null
          google_event_id: string
          id: string
          is_all_day: boolean
          start_datetime: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          created_at?: string
          end_datetime: string
          event_title?: string | null
          google_event_id: string
          id?: string
          is_all_day?: boolean
          start_datetime: string
          updated_at?: string
        }
        Update: {
          connection_id?: string
          created_at?: string
          end_datetime?: string
          event_title?: string | null
          google_event_id?: string
          id?: string
          is_all_day?: boolean
          start_datetime?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_calendar_blocked_slots_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "agent_google_calendar_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      google_calendar_sync_logs: {
        Row: {
          completed_at: string | null
          connection_id: string
          duration_ms: number | null
          error_message: string | null
          id: string
          items_processed: number
          metadata: Json | null
          started_at: string
          status: string
          sync_direction: string
          sync_type: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          connection_id: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          items_processed?: number
          metadata?: Json | null
          started_at?: string
          status?: string
          sync_direction: string
          sync_type: string
        }
        Update: {
          completed_at?: string | null
          connection_id?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          items_processed?: number
          metadata?: Json | null
          started_at?: string
          status?: string
          sync_direction?: string
          sync_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_calendar_sync_logs_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "agent_google_calendar_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_bookings: {
        Row: {
          agent_amount: number | null
          agent_id: string
          auto_release_at: string | null
          booking_reference: string
          booking_status: string
          cancellation_reason: string | null
          cancelled_at: string | null
          completed_at: string | null
          completion_confirmed_by_agent: boolean | null
          completion_confirmed_by_user: boolean | null
          created_at: string
          dispute_raised: boolean | null
          dispute_reason: string | null
          escrow_status: string | null
          escrow_transaction_id: string | null
          fee_amount: number
          id: string
          inspection_fee_id: string
          notes: string | null
          payment_method: string | null
          payment_reference: string | null
          payment_status: string
          platform_commission_amount: number | null
          platform_commission_rate: number | null
          property_id: string
          refund_amount: number | null
          refund_processed_at: string | null
          refund_reason: string | null
          reschedule_count: number | null
          rescheduled_from: string | null
          scheduled_date: string
          scheduled_time: string
          slot_end_time: string | null
          slot_start_time: string | null
          updated_at: string
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_amount?: number | null
          agent_id: string
          auto_release_at?: string | null
          booking_reference?: string
          booking_status?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          completion_confirmed_by_agent?: boolean | null
          completion_confirmed_by_user?: boolean | null
          created_at?: string
          dispute_raised?: boolean | null
          dispute_reason?: string | null
          escrow_status?: string | null
          escrow_transaction_id?: string | null
          fee_amount: number
          id?: string
          inspection_fee_id: string
          notes?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          platform_commission_amount?: number | null
          platform_commission_rate?: number | null
          property_id: string
          refund_amount?: number | null
          refund_processed_at?: string | null
          refund_reason?: string | null
          reschedule_count?: number | null
          rescheduled_from?: string | null
          scheduled_date: string
          scheduled_time: string
          slot_end_time?: string | null
          slot_start_time?: string | null
          updated_at?: string
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          agent_amount?: number | null
          agent_id?: string
          auto_release_at?: string | null
          booking_reference?: string
          booking_status?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          completion_confirmed_by_agent?: boolean | null
          completion_confirmed_by_user?: boolean | null
          created_at?: string
          dispute_raised?: boolean | null
          dispute_reason?: string | null
          escrow_status?: string | null
          escrow_transaction_id?: string | null
          fee_amount?: number
          id?: string
          inspection_fee_id?: string
          notes?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          platform_commission_amount?: number | null
          platform_commission_rate?: number | null
          property_id?: string
          refund_amount?: number | null
          refund_processed_at?: string | null
          refund_reason?: string | null
          reschedule_count?: number | null
          rescheduled_from?: string | null
          scheduled_date?: string
          scheduled_time?: string
          slot_end_time?: string | null
          slot_start_time?: string | null
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: []
      }
      inspection_disputes: {
        Row: {
          admin_notes: string | null
          assigned_admin: string | null
          created_at: string
          description: string
          dispute_type: string
          evidence_urls: string[] | null
          id: string
          inspection_booking_id: string
          raised_by: string
          resolution: string | null
          resolved_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_admin?: string | null
          created_at?: string
          description: string
          dispute_type: string
          evidence_urls?: string[] | null
          id?: string
          inspection_booking_id: string
          raised_by: string
          resolution?: string | null
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          assigned_admin?: string | null
          created_at?: string
          description?: string
          dispute_type?: string
          evidence_urls?: string[] | null
          id?: string
          inspection_booking_id?: string
          raised_by?: string
          resolution?: string | null
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      inspection_fees: {
        Row: {
          agent_id: string
          created_at: string
          currency: string
          fee_amount: number
          id: string
          is_active: boolean
          property_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          currency?: string
          fee_amount?: number
          id?: string
          is_active?: boolean
          property_id: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          currency?: string
          fee_amount?: number
          id?: string
          is_active?: boolean
          property_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      inspection_google_events: {
        Row: {
          calendar_id: string
          connection_id: string
          created_at: string
          google_event_id: string
          id: string
          inspection_booking_id: string
          last_synced_at: string
        }
        ComputedFields: never
        Insert: {
          calendar_id: string
          connection_id: string
          created_at?: string
          google_event_id: string
          id?: string
          inspection_booking_id: string
          last_synced_at?: string
        }
        Update: {
          calendar_id?: string
          connection_id?: string
          created_at?: string
          google_event_id?: string
          id?: string
          inspection_booking_id?: string
          last_synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_google_events_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "agent_google_calendar_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspection_google_events_inspection_booking_id_fkey"
            columns: ["inspection_booking_id"]
            isOneToOne: false
            referencedRelation: "inspection_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_reviews: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          inspection_booking_id: string
          professionalism_rating: number | null
          punctuality_rating: number | null
          rating: number
          response_time_rating: number | null
          review_text: string | null
          reviewer_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          inspection_booking_id: string
          professionalism_rating?: number | null
          punctuality_rating?: number | null
          rating: number
          response_time_rating?: number | null
          review_text?: string | null
          reviewer_id: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          inspection_booking_id?: string
          professionalism_rating?: number | null
          punctuality_rating?: number | null
          rating?: number
          response_time_rating?: number | null
          review_text?: string | null
          reviewer_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      inspection_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          setting_key: string
          setting_value: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key: string
          setting_value: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key?: string
          setting_value?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      insurance_agent_commissions: {
        Row: {
          agent_id: string
          commission_amount: number
          commission_rate: number | null
          created_at: string | null
          id: string
          paid_at: string | null
          policy_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          commission_amount: number
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          paid_at?: string | null
          policy_id: string
          status?: string | null
        }
        Update: {
          agent_id?: string
          commission_amount?: number
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          paid_at?: string | null
          policy_id?: string
          status?: string | null
        }
        Relationships: []
      }
      insurance_bundles: {
        Row: {
          bundle_name: string
          bundle_price: number | null
          created_at: string | null
          description: string | null
          discount_percentage: number | null
          id: string
          included_plan_ids: string[]
          is_active: boolean | null
          is_popular: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bundle_name: string
          bundle_price?: number | null
          created_at?: string | null
          description?: string | null
          discount_percentage?: number | null
          id?: string
          included_plan_ids: string[]
          is_active?: boolean | null
          is_popular?: boolean | null
          updated_at?: string | null
        }
        Update: {
          bundle_name?: string
          bundle_price?: number | null
          created_at?: string | null
          description?: string | null
          discount_percentage?: number | null
          id?: string
          included_plan_ids?: string[]
          is_active?: boolean | null
          is_popular?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      insurance_claims: {
        Row: {
          adjuster_id: string | null
          adjuster_notes: string | null
          approved_amount: number | null
          claim_amount: number
          claim_number: string
          created_at: string | null
          description: string
          document_urls: string[] | null
          fraud_score: number | null
          id: string
          incident_date: string
          incident_type: string
          policy_id: string
          requires_manual_review: boolean | null
          status: string
          status_history: Json | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          adjuster_id?: string | null
          adjuster_notes?: string | null
          approved_amount?: number | null
          claim_amount: number
          claim_number: string
          created_at?: string | null
          description: string
          document_urls?: string[] | null
          fraud_score?: number | null
          id?: string
          incident_date: string
          incident_type: string
          policy_id: string
          requires_manual_review?: boolean | null
          status?: string
          status_history?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          adjuster_id?: string | null
          adjuster_notes?: string | null
          approved_amount?: number | null
          claim_amount?: number
          claim_number?: string
          created_at?: string | null
          description?: string
          document_urls?: string[] | null
          fraud_score?: number | null
          id?: string
          incident_date?: string
          incident_type?: string
          policy_id?: string
          requires_manual_review?: boolean | null
          status?: string
          status_history?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_claims_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "user_insurance_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_payment_reminders: {
        Row: {
          channel: string | null
          created_at: string | null
          id: string
          policy_id: string
          reminder_type: string
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          created_at?: string | null
          id?: string
          policy_id: string
          reminder_type: string
          sent_at?: string | null
        }
        Update: {
          channel?: string | null
          created_at?: string | null
          id?: string
          policy_id?: string
          reminder_type?: string
          sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_payment_reminders_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "user_insurance_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          payment_method: string
          payment_period_end: string | null
          payment_period_start: string | null
          payment_reference: string
          payment_status: string
          policy_id: string
          updated_at: string
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          payment_method: string
          payment_period_end?: string | null
          payment_period_start?: string | null
          payment_reference?: string
          payment_status?: string
          policy_id: string
          updated_at?: string
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          payment_method?: string
          payment_period_end?: string | null
          payment_period_start?: string | null
          payment_reference?: string
          payment_status?: string
          policy_id?: string
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_payments_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "user_insurance_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_plans: {
        Row: {
          base_premium: number
          category: string
          coverage_details: Json | null
          created_at: string
          daily_premium: number | null
          deductible_amount: number | null
          description: string | null
          exclusions: string[] | null
          id: string
          is_active: boolean | null
          is_micro_insurance: boolean | null
          is_popular: boolean | null
          max_coverage_amount: number | null
          name: string
          premium_type: string | null
          provider_id: string
          quick_purchase_enabled: boolean | null
          updated_at: string
          weekly_premium: number | null
        }
        ComputedFields: never
        Insert: {
          base_premium: number
          category: string
          coverage_details?: Json | null
          created_at?: string
          daily_premium?: number | null
          deductible_amount?: number | null
          description?: string | null
          exclusions?: string[] | null
          id?: string
          is_active?: boolean | null
          is_micro_insurance?: boolean | null
          is_popular?: boolean | null
          max_coverage_amount?: number | null
          name: string
          premium_type?: string | null
          provider_id: string
          quick_purchase_enabled?: boolean | null
          updated_at?: string
          weekly_premium?: number | null
        }
        Update: {
          base_premium?: number
          category?: string
          coverage_details?: Json | null
          created_at?: string
          daily_premium?: number | null
          deductible_amount?: number | null
          description?: string | null
          exclusions?: string[] | null
          id?: string
          is_active?: boolean | null
          is_micro_insurance?: boolean | null
          is_popular?: boolean | null
          max_coverage_amount?: number | null
          name?: string
          premium_type?: string | null
          provider_id?: string
          quick_purchase_enabled?: boolean | null
          updated_at?: string
          weekly_premium?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_plans_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "insurance_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_providers: {
        Row: {
          claims_approval_rate: number | null
          claims_speed_days: number | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          description: string | null
          established_year: number | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          license_number: string | null
          license_verified_at: string | null
          logo_url: string | null
          naicom_license_number: string | null
          naicom_license_url: string | null
          name: string
          rating: number | null
          total_policies: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claims_approval_rate?: number | null
          claims_speed_days?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          established_year?: number | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          license_number?: string | null
          license_verified_at?: string | null
          logo_url?: string | null
          naicom_license_number?: string | null
          naicom_license_url?: string | null
          name: string
          rating?: number | null
          total_policies?: number | null
          updated_at?: string
        }
        Update: {
          claims_approval_rate?: number | null
          claims_speed_days?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          established_year?: number | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          license_number?: string | null
          license_verified_at?: string | null
          logo_url?: string | null
          naicom_license_number?: string | null
          naicom_license_url?: string | null
          name?: string
          rating?: number | null
          total_policies?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      insurance_referrals: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          policy_id: string | null
          referral_code: string
          referred_user_id: string | null
          referrer_user_id: string
          reward_amount: number | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          policy_id?: string | null
          referral_code: string
          referred_user_id?: string | null
          referrer_user_id: string
          reward_amount?: number | null
          status?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          policy_id?: string | null
          referral_code?: string
          referred_user_id?: string | null
          referrer_user_id?: string
          reward_amount?: number | null
          status?: string | null
        }
        Relationships: []
      }
      insurance_statistics: {
        Row: {
          active_users_count: number | null
          claims_approved_count: number | null
          claims_pending_count: number | null
          created_at: string | null
          id: string
          stat_date: string
          total_claims_paid: number | null
          total_policies_sold: number | null
          total_premium_collected: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active_users_count?: number | null
          claims_approved_count?: number | null
          claims_pending_count?: number | null
          created_at?: string | null
          id?: string
          stat_date: string
          total_claims_paid?: number | null
          total_policies_sold?: number | null
          total_premium_collected?: number | null
          updated_at?: string | null
        }
        Update: {
          active_users_count?: number | null
          claims_approved_count?: number | null
          claims_pending_count?: number | null
          created_at?: string | null
          id?: string
          stat_date?: string
          total_claims_paid?: number | null
          total_policies_sold?: number | null
          total_premium_collected?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      insurance_testimonials: {
        Row: {
          claim_id: string | null
          created_at: string | null
          id: string
          is_approved: boolean | null
          is_verified: boolean | null
          location: string | null
          policy_id: string | null
          rating: number | null
          testimonial_text: string
          user_id: string
          user_name: string | null
          user_photo_url: string | null
        }
        ComputedFields: never
        Insert: {
          claim_id?: string | null
          created_at?: string | null
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          location?: string | null
          policy_id?: string | null
          rating?: number | null
          testimonial_text: string
          user_id: string
          user_name?: string | null
          user_photo_url?: string | null
        }
        Update: {
          claim_id?: string | null
          created_at?: string | null
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          location?: string | null
          policy_id?: string | null
          rating?: number | null
          testimonial_text?: string
          user_id?: string
          user_name?: string | null
          user_photo_url?: string | null
        }
        Relationships: []
      }
      kyc_agent_tier_limits: {
        Row: {
          created_at: string | null
          id: string
          max_escrow_amount: number
          max_properties: number
          requires_cac_documents: boolean | null
          requires_office_address: boolean | null
          requires_tin: boolean | null
          tier: Database["public"]["Enums"]["kyc_verification_tier"]
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          max_escrow_amount: number
          max_properties: number
          requires_cac_documents?: boolean | null
          requires_office_address?: boolean | null
          requires_tin?: boolean | null
          tier: Database["public"]["Enums"]["kyc_verification_tier"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          max_escrow_amount?: number
          max_properties?: number
          requires_cac_documents?: boolean | null
          requires_office_address?: boolean | null
          requires_tin?: boolean | null
          tier?: Database["public"]["Enums"]["kyc_verification_tier"]
          updated_at?: string | null
        }
        Relationships: []
      }
      kyc_tier_history: {
        Row: {
          change_reason: string
          changed_by: string | null
          created_at: string
          id: string
          new_tier: Database["public"]["Enums"]["kyc_tier"]
          previous_tier: Database["public"]["Enums"]["kyc_tier"] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_reason: string
          changed_by?: string | null
          created_at?: string
          id?: string
          new_tier: Database["public"]["Enums"]["kyc_tier"]
          previous_tier?: Database["public"]["Enums"]["kyc_tier"] | null
          user_id: string
        }
        Update: {
          change_reason?: string
          changed_by?: string | null
          created_at?: string
          id?: string
          new_tier?: Database["public"]["Enums"]["kyc_tier"]
          previous_tier?: Database["public"]["Enums"]["kyc_tier"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_tier_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_tier_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_tier_limits: {
        Row: {
          can_run_featured_ads: boolean
          can_use_escrow: boolean
          can_use_rent_to_own: boolean
          created_at: string
          daily_transaction_limit: number
          id: string
          property_listing_limit: number | null
          requires_manual_approval: boolean
          tier: Database["public"]["Enums"]["kyc_tier"]
          updated_at: string
          wallet_balance_cap: number
        }
        ComputedFields: never
        Insert: {
          can_run_featured_ads?: boolean
          can_use_escrow?: boolean
          can_use_rent_to_own?: boolean
          created_at?: string
          daily_transaction_limit?: number
          id?: string
          property_listing_limit?: number | null
          requires_manual_approval?: boolean
          tier: Database["public"]["Enums"]["kyc_tier"]
          updated_at?: string
          wallet_balance_cap?: number
        }
        Update: {
          can_run_featured_ads?: boolean
          can_use_escrow?: boolean
          can_use_rent_to_own?: boolean
          created_at?: string
          daily_transaction_limit?: number
          id?: string
          property_listing_limit?: number | null
          requires_manual_approval?: boolean
          tier?: Database["public"]["Enums"]["kyc_tier"]
          updated_at?: string
          wallet_balance_cap?: number
        }
        Relationships: []
      }
      kyc_tier_upgrade_requests: {
        Row: {
          created_at: string
          current_tier: Database["public"]["Enums"]["kyc_tier"]
          id: string
          rejection_reason: string | null
          request_status: string
          requested_tier: Database["public"]["Enums"]["kyc_tier"]
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          uploaded_documents: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_tier: Database["public"]["Enums"]["kyc_tier"]
          id?: string
          rejection_reason?: string | null
          request_status?: string
          requested_tier: Database["public"]["Enums"]["kyc_tier"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          uploaded_documents?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          current_tier?: Database["public"]["Enums"]["kyc_tier"]
          id?: string
          rejection_reason?: string | null
          request_status?: string
          requested_tier?: Database["public"]["Enums"]["kyc_tier"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          uploaded_documents?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_tier_upgrade_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_tier_upgrade_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_validation_logs: {
        Row: {
          amount: number | null
          created_at: string
          current_count: number | null
          current_tier: string
          id: string
          limits_applied: NonNullable<Json>
          user_id: string
          validation_result: boolean
          validation_type: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          current_count?: number | null
          current_tier: string
          id?: string
          limits_applied: NonNullable<Json>
          user_id: string
          validation_result: boolean
          validation_type: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          current_count?: number | null
          current_tier?: string
          id?: string
          limits_applied?: NonNullable<Json>
          user_id?: string
          validation_result?: boolean
          validation_type?: string
        }
        Relationships: []
      }
      lead_activities: {
        Row: {
          activity_type: string
          agent_id: string
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          is_completed: boolean | null
          lead_id: string
          metadata: Json | null
          reminder_at: string | null
          scheduled_for: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          agent_id: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_completed?: boolean | null
          lead_id: string
          metadata?: Json | null
          reminder_at?: string | null
          scheduled_for?: string | null
          title: string
        }
        Update: {
          activity_type?: string
          agent_id?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_completed?: boolean | null
          lead_id?: string
          metadata?: Json | null
          reminder_at?: string | null
          scheduled_for?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_pipeline_stages: {
        Row: {
          color: string | null
          created_at: string
          display_order: number
          id: string
          is_active: boolean | null
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          display_order: number
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      lead_referral_commissions: {
        Row: {
          assignee_agent_id: string
          commission_amount: number
          commission_percentage: number
          commission_status: string | null
          created_at: string
          deal_amount: number
          dispute_reason: string | null
          id: string
          lead_id: string
          paid_at: string | null
          payment_reference: string | null
          referrer_agent_id: string
          resolved_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_agent_id: string
          commission_amount: number
          commission_percentage: number
          commission_status?: string | null
          created_at?: string
          deal_amount: number
          dispute_reason?: string | null
          id?: string
          lead_id: string
          paid_at?: string | null
          payment_reference?: string | null
          referrer_agent_id: string
          resolved_at?: string | null
          updated_at?: string
        }
        Update: {
          assignee_agent_id?: string
          commission_amount?: number
          commission_percentage?: number
          commission_status?: string | null
          created_at?: string
          deal_amount?: number
          dispute_reason?: string | null
          id?: string
          lead_id?: string
          paid_at?: string | null
          payment_reference?: string | null
          referrer_agent_id?: string
          resolved_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_referral_commissions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_sharing_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          lead_id: string
          message: string
          metadata: Json | null
          notification_type: string
          recipient_agent_id: string
          sender_agent_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          lead_id: string
          message: string
          metadata?: Json | null
          notification_type: string
          recipient_agent_id: string
          sender_agent_id?: string | null
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          lead_id?: string
          message?: string
          metadata?: Json | null
          notification_type?: string
          recipient_agent_id?: string
          sender_agent_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_sharing_notifications_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_status_changes: {
        Row: {
          agent_id: string
          created_at: string
          from_stage_id: string | null
          id: string
          lead_id: string
          reason: string | null
          to_stage_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          from_stage_id?: string | null
          id?: string
          lead_id: string
          reason?: string | null
          to_stage_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          from_stage_id?: string | null
          id?: string
          lead_id?: string
          reason?: string | null
          to_stage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_status_changes_from_stage_id_fkey"
            columns: ["from_stage_id"]
            isOneToOne: false
            referencedRelation: "lead_pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_status_changes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_status_changes_to_stage_id_fkey"
            columns: ["to_stage_id"]
            isOneToOne: false
            referencedRelation: "lead_pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_tags: {
        Row: {
          agent_id: string
          color: string | null
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          color?: string | null
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          agent_id?: string
          color?: string | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      lead_transfers: {
        Row: {
          accepted_at: string | null
          created_at: string
          from_agent_id: string
          id: string
          lead_id: string
          referral_commission_percentage: number | null
          status: string | null
          to_agent_id: string
          transfer_notes: string | null
          transfer_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          from_agent_id: string
          id?: string
          lead_id: string
          referral_commission_percentage?: number | null
          status?: string | null
          to_agent_id: string
          transfer_notes?: string | null
          transfer_type: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          from_agent_id?: string
          id?: string
          lead_id?: string
          referral_commission_percentage?: number | null
          status?: string | null
          to_agent_id?: string
          transfer_notes?: string | null
          transfer_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_transfers_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          agent_id: string
          budget_max: number | null
          budget_min: number | null
          claimed_at: string | null
          commission_escrow_id: string | null
          commission_status: string | null
          conversion_probability: number | null
          created_at: string
          current_stage_id: string
          deal_amount: number | null
          deal_closed_at: string | null
          email: string | null
          estimated_value: number | null
          has_referral_commission: boolean | null
          id: string
          is_shared_to_pool: boolean | null
          last_contact_date: string | null
          name: string
          next_follow_up_date: string | null
          notes: string | null
          original_agent_id: string | null
          phone: string | null
          priority: string | null
          property_id: string | null
          property_of_interest: string | null
          referral_commission_percentage: number | null
          referral_notes: string | null
          referral_status: string | null
          referrer_agent_id: string | null
          shared_at: string | null
          source: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          budget_max?: number | null
          budget_min?: number | null
          claimed_at?: string | null
          commission_escrow_id?: string | null
          commission_status?: string | null
          conversion_probability?: number | null
          created_at?: string
          current_stage_id: string
          deal_amount?: number | null
          deal_closed_at?: string | null
          email?: string | null
          estimated_value?: number | null
          has_referral_commission?: boolean | null
          id?: string
          is_shared_to_pool?: boolean | null
          last_contact_date?: string | null
          name: string
          next_follow_up_date?: string | null
          notes?: string | null
          original_agent_id?: string | null
          phone?: string | null
          priority?: string | null
          property_id?: string | null
          property_of_interest?: string | null
          referral_commission_percentage?: number | null
          referral_notes?: string | null
          referral_status?: string | null
          referrer_agent_id?: string | null
          shared_at?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          agent_id?: string
          budget_max?: number | null
          budget_min?: number | null
          claimed_at?: string | null
          commission_escrow_id?: string | null
          commission_status?: string | null
          conversion_probability?: number | null
          created_at?: string
          current_stage_id?: string
          deal_amount?: number | null
          deal_closed_at?: string | null
          email?: string | null
          estimated_value?: number | null
          has_referral_commission?: boolean | null
          id?: string
          is_shared_to_pool?: boolean | null
          last_contact_date?: string | null
          name?: string
          next_follow_up_date?: string | null
          notes?: string | null
          original_agent_id?: string | null
          phone?: string | null
          priority?: string | null
          property_id?: string | null
          property_of_interest?: string | null
          referral_commission_percentage?: number | null
          referral_notes?: string | null
          referral_status?: string | null
          referrer_agent_id?: string | null
          shared_at?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_commission_escrow_id_fkey"
            columns: ["commission_escrow_id"]
            isOneToOne: false
            referencedRelation: "referral_commission_escrow"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "lead_pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_custom_quote_requests: {
        Row: {
          admin_quote_amount: number | null
          admin_response: string | null
          admin_reviewed_at: string | null
          admin_reviewed_by: string | null
          created_at: string
          document_count: number
          document_details: string
          expires_at: string | null
          id: string
          paid_at: string | null
          payment_reference: string | null
          reason_for_request: string
          service_type: string
          status: string | null
          updated_at: string
          uploaded_documents: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_quote_amount?: number | null
          admin_response?: string | null
          admin_reviewed_at?: string | null
          admin_reviewed_by?: string | null
          created_at?: string
          document_count: number
          document_details: string
          expires_at?: string | null
          id?: string
          paid_at?: string | null
          payment_reference?: string | null
          reason_for_request: string
          service_type: string
          status?: string | null
          updated_at?: string
          uploaded_documents?: string[] | null
          user_id: string
        }
        Update: {
          admin_quote_amount?: number | null
          admin_response?: string | null
          admin_reviewed_at?: string | null
          admin_reviewed_by?: string | null
          created_at?: string
          document_count?: number
          document_details?: string
          expires_at?: string | null
          id?: string
          paid_at?: string | null
          payment_reference?: string | null
          reason_for_request?: string
          service_type?: string
          status?: string | null
          updated_at?: string
          uploaded_documents?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      legal_notification_templates: {
        Row: {
          action_required: boolean | null
          action_text_template: string | null
          action_url_template: string | null
          category: string
          created_at: string
          created_by: string | null
          default_channels: string[] | null
          detailed_message_template: string | null
          id: string
          is_active: boolean | null
          message_template: string
          name: string
          notification_type: string
          priority: Database["public"]["Enums"]["notification_priority"] | null
          schedule_offset_days: number | null
          title_template: string
          trigger_conditions: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_required?: boolean | null
          action_text_template?: string | null
          action_url_template?: string | null
          category: string
          created_at?: string
          created_by?: string | null
          default_channels?: string[] | null
          detailed_message_template?: string | null
          id?: string
          is_active?: boolean | null
          message_template: string
          name: string
          notification_type: string
          priority?: Database["public"]["Enums"]["notification_priority"] | null
          schedule_offset_days?: number | null
          title_template: string
          trigger_conditions?: Json | null
          updated_at?: string
        }
        Update: {
          action_required?: boolean | null
          action_text_template?: string | null
          action_url_template?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          default_channels?: string[] | null
          detailed_message_template?: string | null
          id?: string
          is_active?: boolean | null
          message_template?: string
          name?: string
          notification_type?: string
          priority?: Database["public"]["Enums"]["notification_priority"] | null
          schedule_offset_days?: number | null
          title_template?: string
          trigger_conditions?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      legal_service_files: {
        Row: {
          created_at: string
          download_count: number | null
          expires_at: string | null
          file_category: string
          file_name: string
          file_path: string
          file_size_bytes: number | null
          file_type: string
          id: string
          is_final_output: boolean | null
          metadata: Json | null
          mime_type: string | null
          request_id: string
          updated_at: string
          upload_source: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          download_count?: number | null
          expires_at?: string | null
          file_category: string
          file_name: string
          file_path: string
          file_size_bytes?: number | null
          file_type: string
          id?: string
          is_final_output?: boolean | null
          metadata?: Json | null
          mime_type?: string | null
          request_id: string
          updated_at?: string
          upload_source?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          download_count?: number | null
          expires_at?: string | null
          file_category?: string
          file_name?: string
          file_path?: string
          file_size_bytes?: number | null
          file_type?: string
          id?: string
          is_final_output?: boolean | null
          metadata?: Json | null
          mime_type?: string | null
          request_id?: string
          updated_at?: string
          upload_source?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legal_service_files_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "legal_services_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_service_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          notification_type: string
          request_id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          notification_type: string
          request_id: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          notification_type?: string
          request_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_service_notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "legal_services_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_service_pricing: {
        Row: {
          created_at: string
          description: string
          document_count_tier: string
          id: string
          is_active: boolean | null
          max_documents: number | null
          price: number
          service_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          document_count_tier: string
          id?: string
          is_active?: boolean | null
          max_documents?: number | null
          price: number
          service_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          document_count_tier?: string
          id?: string
          is_active?: boolean | null
          max_documents?: number | null
          price?: number
          service_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      legal_service_pricing_config: {
        Row: {
          created_at: string | null
          document_count_category: string
          fixed_fee: number
          id: string
          is_active: boolean | null
          max_fee: number | null
          min_fee: number | null
          percentage_rate: number
          service_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          document_count_category: string
          fixed_fee?: number
          id?: string
          is_active?: boolean | null
          max_fee?: number | null
          min_fee?: number | null
          percentage_rate?: number
          service_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          document_count_category?: string
          fixed_fee?: number
          id?: string
          is_active?: boolean | null
          max_fee?: number | null
          min_fee?: number | null
          percentage_rate?: number
          service_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      legal_services_pricing: {
        Row: {
          base_price: number
          category: string
          created_at: string
          currency: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          service_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_price: number
          category: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          service_type: string
          updated_at?: string
        }
        Update: {
          base_price?: number
          category?: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          service_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      legal_services_requests: {
        Row: {
          admin_remarks: string | null
          admin_response: string | null
          calculated_fixed_fee: number | null
          calculated_percentage_fee: number | null
          completed_at: string | null
          completed_document_url: string | null
          completion_notes: string | null
          created_at: string
          custom_quote_amount: number | null
          custom_quote_reason: string | null
          custom_quote_status: string | null
          delivery_method: string | null
          document_count: number | null
          document_type: string
          documents_uploaded: string[]
          final_amount: number | null
          fraud_detected: boolean | null
          fraud_detected_at: string | null
          fraud_reason: string | null
          id: string
          is_custom_quote: boolean | null
          payment_reference: string | null
          payment_status: string
          pricing_amount: number
          pricing_tier: string
          processed_by: string | null
          property_details: Json | null
          property_value: number | null
          property_value_source: string | null
          request_reference: string
          service_type: string
          status: string
          total_amount: number | null
          total_calculated_fee: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_remarks?: string | null
          admin_response?: string | null
          calculated_fixed_fee?: number | null
          calculated_percentage_fee?: number | null
          completed_at?: string | null
          completed_document_url?: string | null
          completion_notes?: string | null
          created_at?: string
          custom_quote_amount?: number | null
          custom_quote_reason?: string | null
          custom_quote_status?: string | null
          delivery_method?: string | null
          document_count?: number | null
          document_type: string
          documents_uploaded?: string[]
          final_amount?: number | null
          fraud_detected?: boolean | null
          fraud_detected_at?: string | null
          fraud_reason?: string | null
          id?: string
          is_custom_quote?: boolean | null
          payment_reference?: string | null
          payment_status?: string
          pricing_amount: number
          pricing_tier: string
          processed_by?: string | null
          property_details?: Json | null
          property_value?: number | null
          property_value_source?: string | null
          request_reference?: string
          service_type: string
          status?: string
          total_amount?: number | null
          total_calculated_fee?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_remarks?: string | null
          admin_response?: string | null
          calculated_fixed_fee?: number | null
          calculated_percentage_fee?: number | null
          completed_at?: string | null
          completed_document_url?: string | null
          completion_notes?: string | null
          created_at?: string
          custom_quote_amount?: number | null
          custom_quote_reason?: string | null
          custom_quote_status?: string | null
          delivery_method?: string | null
          document_count?: number | null
          document_type?: string
          documents_uploaded?: string[]
          final_amount?: number | null
          fraud_detected?: boolean | null
          fraud_detected_at?: string | null
          fraud_reason?: string | null
          id?: string
          is_custom_quote?: boolean | null
          payment_reference?: string | null
          payment_status?: string
          pricing_amount?: number
          pricing_tier?: string
          processed_by?: string | null
          property_details?: Json | null
          property_value?: number | null
          property_value_source?: string | null
          request_reference?: string
          service_type?: string
          status?: string
          total_amount?: number | null
          total_calculated_fee?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      legal_services_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          setting_key: string
          setting_value: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      login_history: {
        Row: {
          id: string
          ip_address: string | null
          login_at: string
          login_method: string | null
          success: boolean | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip_address?: string | null
          login_at?: string
          login_method?: string | null
          success?: boolean | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          id?: string
          ip_address?: string | null
          login_at?: string
          login_method?: string | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      logistics_bookings: {
        Row: {
          additional_fees: number | null
          base_price: number
          booking_reference: string
          confirmed_at: string | null
          created_at: string
          current_lat: number | null
          current_lng: number | null
          customer_id: string
          delivered_at: string | null
          delivery_address: string
          delivery_contact_name: string
          delivery_contact_phone: string
          delivery_latitude: number | null
          delivery_longitude: number | null
          distance_km: number
          distance_price: number
          driver_location_lat: number | null
          driver_location_lng: number | null
          driver_location_updated_at: string | null
          driver_name: string | null
          driver_phone: string | null
          estimated_arrival: string | null
          estimated_volume_cbm: number | null
          estimated_weight_kg: number | null
          fuel_surcharge: number | null
          id: string
          last_location_update: string | null
          load_description: string | null
          paid_at: string | null
          payment_method: string | null
          payment_reference: string | null
          payment_status: string
          pickup_address: string
          pickup_contact_name: string
          pickup_contact_phone: string
          pickup_date: string
          pickup_latitude: number | null
          pickup_longitude: number | null
          pickup_time: string
          provider_id: string
          special_instructions: string | null
          started_at: string | null
          status: string
          total_amount: number
          tracking_url: string | null
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          additional_fees?: number | null
          base_price: number
          booking_reference: string
          confirmed_at?: string | null
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          customer_id: string
          delivered_at?: string | null
          delivery_address: string
          delivery_contact_name: string
          delivery_contact_phone: string
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          distance_km: number
          distance_price: number
          driver_location_lat?: number | null
          driver_location_lng?: number | null
          driver_location_updated_at?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          estimated_arrival?: string | null
          estimated_volume_cbm?: number | null
          estimated_weight_kg?: number | null
          fuel_surcharge?: number | null
          id?: string
          last_location_update?: string | null
          load_description?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          pickup_address: string
          pickup_contact_name: string
          pickup_contact_phone: string
          pickup_date: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          pickup_time: string
          provider_id: string
          special_instructions?: string | null
          started_at?: string | null
          status?: string
          total_amount: number
          tracking_url?: string | null
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          additional_fees?: number | null
          base_price?: number
          booking_reference?: string
          confirmed_at?: string | null
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          customer_id?: string
          delivered_at?: string | null
          delivery_address?: string
          delivery_contact_name?: string
          delivery_contact_phone?: string
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          distance_km?: number
          distance_price?: number
          driver_location_lat?: number | null
          driver_location_lng?: number | null
          driver_location_updated_at?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          estimated_arrival?: string | null
          estimated_volume_cbm?: number | null
          estimated_weight_kg?: number | null
          fuel_surcharge?: number | null
          id?: string
          last_location_update?: string | null
          load_description?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          pickup_address?: string
          pickup_contact_name?: string
          pickup_contact_phone?: string
          pickup_date?: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          pickup_time?: string
          provider_id?: string
          special_instructions?: string | null
          started_at?: string | null
          status?: string
          total_amount?: number
          tracking_url?: string | null
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "logistics_bookings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "logistics_bookings_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      logistics_provider_documents: {
        Row: {
          created_at: string
          document_type: string
          document_url: string
          id: string
          metadata: Json | null
          provider_id: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_tier: number
          updated_at: string
          uploaded_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_type: string
          document_url: string
          id?: string
          metadata?: Json | null
          provider_id: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_tier?: number
          updated_at?: string
          uploaded_at?: string
        }
        Update: {
          created_at?: string
          document_type?: string
          document_url?: string
          id?: string
          metadata?: Json | null
          provider_id?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_tier?: number
          updated_at?: string
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "logistics_provider_documents_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      logistics_provider_kyc_tiers: {
        Row: {
          created_at: string
          current_tier: number
          id: string
          provider_id: string
          tier_1_approved_at: string | null
          tier_2_approved_at: string | null
          tier_3_approved_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_tier?: number
          id?: string
          provider_id: string
          tier_1_approved_at?: string | null
          tier_2_approved_at?: string | null
          tier_3_approved_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_tier?: number
          id?: string
          provider_id?: string
          tier_1_approved_at?: string | null
          tier_2_approved_at?: string | null
          tier_3_approved_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "logistics_provider_kyc_tiers_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      logistics_provider_tier_upgrades: {
        Row: {
          admin_notes: string | null
          created_at: string
          current_tier: number
          id: string
          provider_id: string
          requested_at: string
          requested_tier: number
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_documents: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          current_tier?: number
          id?: string
          provider_id: string
          requested_at?: string
          requested_tier: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_documents?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          current_tier?: number
          id?: string
          provider_id?: string
          requested_at?: string
          requested_tier?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_documents?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "logistics_provider_tier_upgrades_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      logistics_providers: {
        Row: {
          address: string
          avg_rating: number | null
          business_registration: string | null
          company_name: string
          completed_deliveries: number | null
          contact_person: string
          created_at: string
          current_lat: number | null
          current_lng: number | null
          current_upload_count: number | null
          description: string | null
          dispute_count: number | null
          email: string
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          is_online: boolean | null
          is_verified: boolean | null
          last_ranking_update: string | null
          last_seen: string | null
          last_upload_reset: string | null
          logo_url: string | null
          main_region: string | null
          on_time_deliveries: number | null
          performance_score: number | null
          phone: string
          ranking_position: number | null
          rating: number | null
          regional_ranking: number | null
          resolved_disputes: number | null
          service_areas: string[] | null
          status: string | null
          subscription_expires_at: string | null
          subscription_tier: string | null
          total_bookings: number | null
          total_completed_jobs: number | null
          total_reviews: number | null
          trust_score: number | null
          updated_at: string
          user_id: string
          weighted_score: number | null
        }
        ComputedFields: never
        Insert: {
          address: string
          avg_rating?: number | null
          business_registration?: string | null
          company_name: string
          completed_deliveries?: number | null
          contact_person: string
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          current_upload_count?: number | null
          description?: string | null
          dispute_count?: number | null
          email: string
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_online?: boolean | null
          is_verified?: boolean | null
          last_ranking_update?: string | null
          last_seen?: string | null
          last_upload_reset?: string | null
          logo_url?: string | null
          main_region?: string | null
          on_time_deliveries?: number | null
          performance_score?: number | null
          phone: string
          ranking_position?: number | null
          rating?: number | null
          regional_ranking?: number | null
          resolved_disputes?: number | null
          service_areas?: string[] | null
          status?: string | null
          subscription_expires_at?: string | null
          subscription_tier?: string | null
          total_bookings?: number | null
          total_completed_jobs?: number | null
          total_reviews?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id: string
          weighted_score?: number | null
        }
        Update: {
          address?: string
          avg_rating?: number | null
          business_registration?: string | null
          company_name?: string
          completed_deliveries?: number | null
          contact_person?: string
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          current_upload_count?: number | null
          description?: string | null
          dispute_count?: number | null
          email?: string
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_online?: boolean | null
          is_verified?: boolean | null
          last_ranking_update?: string | null
          last_seen?: string | null
          last_upload_reset?: string | null
          logo_url?: string | null
          main_region?: string | null
          on_time_deliveries?: number | null
          performance_score?: number | null
          phone?: string
          ranking_position?: number | null
          rating?: number | null
          regional_ranking?: number | null
          resolved_disputes?: number | null
          service_areas?: string[] | null
          status?: string | null
          subscription_expires_at?: string | null
          subscription_tier?: string | null
          total_bookings?: number | null
          total_completed_jobs?: number | null
          total_reviews?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id?: string
          weighted_score?: number | null
        }
        Relationships: []
      }
      logistics_reviews: {
        Row: {
          booking_id: string
          created_at: string
          customer_id: string
          id: string
          professionalism: number | null
          provider_id: string
          punctuality: number | null
          rating: number
          review_text: string | null
          service_quality: number | null
          value_for_money: number | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          customer_id: string
          id?: string
          professionalism?: number | null
          provider_id: string
          punctuality?: number | null
          rating: number
          review_text?: string | null
          service_quality?: number | null
          value_for_money?: number | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          customer_id?: string
          id?: string
          professionalism?: number | null
          provider_id?: string
          punctuality?: number | null
          rating?: number
          review_text?: string | null
          service_quality?: number | null
          value_for_money?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "logistics_reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "logistics_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "logistics_reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      logistics_subscriptions: {
        Row: {
          auto_renewal_enabled: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          monthly_amount: number
          next_billing_date: string | null
          provider_id: string
          status: string
          subscription_tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          provider_id: string
          status?: string
          subscription_tier?: string
          updated_at?: string | null
        }
        Update: {
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          provider_id?: string
          status?: string
          subscription_tier?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      logistics_users: {
        Row: {
          created_at: string
          id: string
          status: string
          tier: number
          updated_at: string
          user_id: string
          vehicles_allowed: number
          wallet_balance: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          tier?: number
          updated_at?: string
          user_id: string
          vehicles_allowed?: number
          wallet_balance?: number
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          tier?: number
          updated_at?: string
          user_id?: string
          vehicles_allowed?: number
          wallet_balance?: number
        }
        Relationships: [
          {
            foreignKeyName: "logistics_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_redemptions: {
        Row: {
          applied_to_transaction_id: string | null
          applied_to_transaction_type: string | null
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          naira_value: number
          points_redeemed: number
          redemption_type: string
          status: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_to_transaction_id?: string | null
          applied_to_transaction_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          naira_value: number
          points_redeemed: number
          redemption_type: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          applied_to_transaction_id?: string | null
          applied_to_transaction_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          naira_value?: number
          points_redeemed?: number
          redemption_type?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      loyalty_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          setting_key: string
          setting_value: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          setting_key: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          setting_key?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      loyalty_transactions: {
        Row: {
          created_at: string
          description: string | null
          expires_at: string | null
          id: string
          is_expired: boolean | null
          metadata: Json | null
          naira_value: number | null
          points_amount: number
          points_balance_after: number
          source: Database["public"]["Enums"]["loyalty_source"]
          source_reference: string | null
          source_transaction_id: string | null
          transaction_type: Database["public"]["Enums"]["loyalty_transaction_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          is_expired?: boolean | null
          metadata?: Json | null
          naira_value?: number | null
          points_amount: number
          points_balance_after: number
          source: Database["public"]["Enums"]["loyalty_source"]
          source_reference?: string | null
          source_transaction_id?: string | null
          transaction_type: Database["public"]["Enums"]["loyalty_transaction_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          is_expired?: boolean | null
          metadata?: Json | null
          naira_value?: number | null
          points_amount?: number
          points_balance_after?: number
          source?: Database["public"]["Enums"]["loyalty_source"]
          source_reference?: string | null
          source_transaction_id?: string | null
          transaction_type?: Database["public"]["Enums"]["loyalty_transaction_type"]
          user_id?: string
        }
        Relationships: []
      }
      marketplace_order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string
          product_id: string
          product_name: string
          product_sku: string | null
          quantity: number
          special_instructions: string | null
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          order_id: string
          product_id: string
          product_name: string
          product_sku?: string | null
          quantity: number
          special_instructions?: string | null
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string
          product_id?: string
          product_name?: string
          product_sku?: string | null
          quantity?: number
          special_instructions?: string | null
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_orders: {
        Row: {
          actual_delivery_date: string | null
          admin_notes: string | null
          created_at: string | null
          customer_email: string
          customer_id: string
          customer_name: string
          customer_phone: string | null
          delivery_notes: string | null
          discount_amount: number | null
          escrow_transaction_id: string | null
          estimated_delivery_date: string | null
          id: string
          metadata: Json | null
          order_notes: string | null
          order_number: string
          payment_method: string
          payment_reference: string | null
          payment_status: string
          shipping_address: string
          shipping_city: string
          shipping_cost: number | null
          shipping_postal_code: string | null
          shipping_state: string
          status: string
          subtotal: number
          tax_amount: number | null
          total_amount: number
          tracking_number: string | null
          updated_at: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          actual_delivery_date?: string | null
          admin_notes?: string | null
          created_at?: string | null
          customer_email: string
          customer_id: string
          customer_name: string
          customer_phone?: string | null
          delivery_notes?: string | null
          discount_amount?: number | null
          escrow_transaction_id?: string | null
          estimated_delivery_date?: string | null
          id?: string
          metadata?: Json | null
          order_notes?: string | null
          order_number?: string
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          shipping_address: string
          shipping_city: string
          shipping_cost?: number | null
          shipping_postal_code?: string | null
          shipping_state: string
          status?: string
          subtotal: number
          tax_amount?: number | null
          total_amount: number
          tracking_number?: string | null
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          actual_delivery_date?: string | null
          admin_notes?: string | null
          created_at?: string | null
          customer_email?: string
          customer_id?: string
          customer_name?: string
          customer_phone?: string | null
          delivery_notes?: string | null
          discount_amount?: number | null
          escrow_transaction_id?: string | null
          estimated_delivery_date?: string | null
          id?: string
          metadata?: Json | null
          order_notes?: string | null
          order_number?: string
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          shipping_address?: string
          shipping_city?: string
          shipping_cost?: number | null
          shipping_postal_code?: string | null
          shipping_state?: string
          status?: string
          subtotal?: number
          tax_amount?: number | null
          total_amount?: number
          tracking_number?: string | null
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      message_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id: string
          message_id: string
          thumbnail_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id?: string
          message_id: string
          thumbnail_url?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          file_type?: string
          file_url?: string
          id?: string
          message_id?: string
          thumbnail_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_message_attachments_message"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_status: {
        Row: {
          id: string
          message_id: string
          status: string
          timestamp: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          message_id: string
          status?: string
          timestamp?: string
          user_id: string
        }
        Update: {
          id?: string
          message_id?: string
          status?: string
          timestamp?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_message_status_message"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          contains_property_info: boolean | null
          content: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          escrow_related: boolean | null
          id: string
          is_deleted: boolean | null
          is_edited: boolean | null
          message_priority: string | null
          message_type: string
          metadata: Json | null
          reply_to_message_id: string | null
          sender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contains_property_info?: boolean | null
          content?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          escrow_related?: boolean | null
          id?: string
          is_deleted?: boolean | null
          is_edited?: boolean | null
          message_priority?: string | null
          message_type?: string
          metadata?: Json | null
          reply_to_message_id?: string | null
          sender_id: string
          updated_at?: string
        }
        Update: {
          contains_property_info?: boolean | null
          content?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          escrow_related?: boolean | null
          id?: string
          is_deleted?: boolean | null
          is_edited?: boolean | null
          message_priority?: string | null
          message_type?: string
          metadata?: Json | null
          reply_to_message_id?: string | null
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_messages_conversation"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_messages_reply_to"
            columns: ["reply_to_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      nigerian_insurance_plans: {
        Row: {
          base_premium: number
          category: string
          coverage_details: Json | null
          coverage_type: string
          created_at: string
          deductible_amount: number | null
          description: string | null
          exclusions: string[] | null
          id: string
          is_active: boolean | null
          max_coverage_amount: number | null
          maximum_age: number | null
          minimum_age: number | null
          name: string
          premium_type: string | null
          provider_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_premium: number
          category: string
          coverage_details?: Json | null
          coverage_type: string
          created_at?: string
          deductible_amount?: number | null
          description?: string | null
          exclusions?: string[] | null
          id?: string
          is_active?: boolean | null
          max_coverage_amount?: number | null
          maximum_age?: number | null
          minimum_age?: number | null
          name: string
          premium_type?: string | null
          provider_id?: string | null
          updated_at?: string
        }
        Update: {
          base_premium?: number
          category?: string
          coverage_details?: Json | null
          coverage_type?: string
          created_at?: string
          deductible_amount?: number | null
          description?: string | null
          exclusions?: string[] | null
          id?: string
          is_active?: boolean | null
          max_coverage_amount?: number | null
          maximum_age?: number | null
          minimum_age?: number | null
          name?: string
          premium_type?: string | null
          provider_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nigerian_insurance_plans_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "nigerian_insurance_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      nigerian_insurance_providers: {
        Row: {
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          description: string | null
          established_year: number | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          license_number: string | null
          logo_url: string | null
          name: string
          rating: number | null
          total_policies: number | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          established_year?: number | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          license_number?: string | null
          logo_url?: string | null
          name: string
          rating?: number | null
          total_policies?: number | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          established_year?: number | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          license_number?: string | null
          logo_url?: string | null
          name?: string
          rating?: number | null
          total_policies?: number | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      notification_delivery_log: {
        Row: {
          attempted_at: string
          created_at: string
          delivered_at: string | null
          delivery_channel: string
          delivery_status: Database["public"]["Enums"]["notification_delivery_status"]
          failure_reason: string | null
          id: string
          notification_id: string
          provider_response: Json | null
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          created_at?: string
          delivered_at?: string | null
          delivery_channel: string
          delivery_status: Database["public"]["Enums"]["notification_delivery_status"]
          failure_reason?: string | null
          id?: string
          notification_id: string
          provider_response?: Json | null
        }
        Update: {
          attempted_at?: string
          created_at?: string
          delivered_at?: string | null
          delivery_channel?: string
          delivery_status?: Database["public"]["Enums"]["notification_delivery_status"]
          failure_reason?: string | null
          id?: string
          notification_id?: string
          provider_response?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_delivery_log_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "smart_legal_notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          failed_at: string | null
          id: string
          metadata: Json | null
          notification_type: string
          recipient_email: string
          recipient_id: string | null
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          notification_type: string
          recipient_email: string
          recipient_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          notification_type?: string
          recipient_email?: string
          recipient_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          business_hours_only: boolean | null
          chat_sounds: boolean | null
          created_at: string
          email_notifications: boolean | null
          id: string
          message_previews: boolean | null
          offline_notifications: boolean | null
          push_notifications: boolean | null
          sms_notifications: boolean | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_hours_only?: boolean | null
          chat_sounds?: boolean | null
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          message_previews?: boolean | null
          offline_notifications?: boolean | null
          push_notifications?: boolean | null
          sms_notifications?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_hours_only?: boolean | null
          chat_sounds?: boolean | null
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          message_previews?: boolean | null
          offline_notifications?: boolean | null
          push_notifications?: boolean | null
          sms_notifications?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          setting_key: string
          setting_type: string
          setting_value: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          setting_key: string
          setting_type?: string
          setting_value: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          setting_key?: string
          setting_type?: string
          setting_value?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      order_disputes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          order_id: string
          raised_by: string
          reason: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          order_id: string
          raised_by: string
          reason: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          order_id?: string
          raised_by?: string
          reason?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          product_snapshot: Json | null
          quantity: number
          selected_color: string | null
          total_price: number
          unit_price: number
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id: string
          product_snapshot?: Json | null
          quantity: number
          selected_color?: string | null
          total_price: number
          unit_price: number
          vendor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string
          product_snapshot?: Json | null
          quantity?: number
          selected_color?: string | null
          total_price?: number
          unit_price?: number
          vendor_id?: string
        }
        Relationships: []
      }
      order_status_logs: {
        Row: {
          created_at: string
          id: string
          order_id: string
          reason: string | null
          status: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          reason?: string | null
          status: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          reason?: string | null
          status?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_status_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          delivery_address: NonNullable<Json>
          delivery_date: string | null
          delivery_fee: number | null
          delivery_time_slot: string | null
          discount_amount: number | null
          escrow_status:
            | Database["public"]["Enums"]["escrow_status_type"]
            | null
          escrow_transaction_id: string | null
          final_amount: number
          id: string
          logistics_booking_id: string | null
          logistics_provider_id: string | null
          order_number: string
          order_status: string
          payment_method: string | null
          payment_reference: string | null
          payment_status: string
          special_instructions: string | null
          status_reason: string | null
          tax_amount: number | null
          total_amount: number
          tracking_info: Json | null
          tracking_number: string | null
          updated_at: string
          user_id: string
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_address: NonNullable<Json>
          delivery_date?: string | null
          delivery_fee?: number | null
          delivery_time_slot?: string | null
          discount_amount?: number | null
          escrow_status?:
            | Database["public"]["Enums"]["escrow_status_type"]
            | null
          escrow_transaction_id?: string | null
          final_amount: number
          id?: string
          logistics_booking_id?: string | null
          logistics_provider_id?: string | null
          order_number: string
          order_status?: string
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          special_instructions?: string | null
          status_reason?: string | null
          tax_amount?: number | null
          total_amount: number
          tracking_info?: Json | null
          tracking_number?: string | null
          updated_at?: string
          user_id: string
          vendor_id?: string | null
        }
        Update: {
          created_at?: string
          delivery_address?: NonNullable<Json>
          delivery_date?: string | null
          delivery_fee?: number | null
          delivery_time_slot?: string | null
          discount_amount?: number | null
          escrow_status?:
            | Database["public"]["Enums"]["escrow_status_type"]
            | null
          escrow_transaction_id?: string | null
          final_amount?: number
          id?: string
          logistics_booking_id?: string | null
          logistics_provider_id?: string | null
          order_number?: string
          order_status?: string
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          special_instructions?: string | null
          status_reason?: string | null
          tax_amount?: number | null
          total_amount?: number
          tracking_info?: Json | null
          tracking_number?: string | null
          updated_at?: string
          user_id?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_escrow_transaction_id_fkey"
            columns: ["escrow_transaction_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_logistics_provider_id_fkey"
            columns: ["logistics_provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_activity_log: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          otp_type: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          otp_type: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          otp_type?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      otp_codes: {
        Row: {
          attempts: number | null
          created_at: string | null
          email: string
          expires_at: string
          id: string
          is_used: boolean | null
          max_attempts: number | null
          otp_code: string
          purpose: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          is_used?: boolean | null
          max_attempts?: number | null
          otp_code: string
          purpose: string
          user_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          is_used?: boolean | null
          max_attempts?: number | null
          otp_code?: string
          purpose?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "otp_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_events: {
        Row: {
          created_at: string
          email: string
          error_message: string | null
          event_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          otp_purpose: string
          provider_used: string | null
          success: boolean
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          error_message?: string | null
          event_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          otp_purpose: string
          provider_used?: string | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          error_message?: string | null
          event_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          otp_purpose?: string
          provider_used?: string | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      otp_settings: {
        Row: {
          created_at: string
          fund_transfer_enabled: boolean
          id: string
          login_enabled: boolean
          max_attempts: number
          otp_expiry_minutes: number
          password_reset_enabled: boolean
          property_transactions_enabled: boolean
          resend_cooldown_seconds: number
          signup_enabled: boolean
          updated_at: string
          wallet_funding_enabled: boolean
          withdrawals_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fund_transfer_enabled?: boolean
          id?: string
          login_enabled?: boolean
          max_attempts?: number
          otp_expiry_minutes?: number
          password_reset_enabled?: boolean
          property_transactions_enabled?: boolean
          resend_cooldown_seconds?: number
          signup_enabled?: boolean
          updated_at?: string
          wallet_funding_enabled?: boolean
          withdrawals_enabled?: boolean
        }
        Update: {
          created_at?: string
          fund_transfer_enabled?: boolean
          id?: string
          login_enabled?: boolean
          max_attempts?: number
          otp_expiry_minutes?: number
          password_reset_enabled?: boolean
          property_transactions_enabled?: boolean
          resend_cooldown_seconds?: number
          signup_enabled?: boolean
          updated_at?: string
          wallet_funding_enabled?: boolean
          withdrawals_enabled?: boolean
        }
        Relationships: []
      }
      otp_verifications: {
        Row: {
          attempts: number
          created_at: string
          email: string | null
          expires_at: string
          id: string
          max_attempts: number
          metadata: Json | null
          otp_code: string
          otp_type: string
          user_id: string | null
          verified: boolean | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          email?: string | null
          expires_at: string
          id?: string
          max_attempts?: number
          metadata?: Json | null
          otp_code: string
          otp_type: string
          user_id?: string | null
          verified?: boolean | null
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          max_attempts?: number
          metadata?: Json | null
          otp_code?: string
          otp_type?: string
          user_id?: string | null
          verified?: boolean | null
          verified_at?: string | null
        }
        Relationships: []
      }
      otp_verified_sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          session_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string
          id?: string
          session_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          session_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      password_reset_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          is_used: boolean | null
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          is_used?: boolean | null
          token: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          is_used?: boolean | null
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "password_reset_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      pay_to_own_contracts: {
        Row: {
          auto_debit_enabled: boolean | null
          auto_debit_failures: number | null
          completed_at: string | null
          contract_duration_months: number
          contract_reference: string
          created_at: string
          default_terms: Json | null
          default_threshold_days: number | null
          defaulted_at: string | null
          developer_id: string
          down_payment: number
          escrow_status: string | null
          final_payment_due: string
          id: string
          installment_amount: number
          installment_frequency: string
          installments_paid: number | null
          installments_remaining: number
          interest_free_period_months: number | null
          interest_rate: number | null
          interest_type: string | null
          last_auto_debit_attempt: string | null
          late_payment_penalty_rate: number | null
          missed_payments: number | null
          next_payment_due: string
          ownership_transfer_conditions: Json | null
          payment_mode: string | null
          paystack_authorization_code: string | null
          property_id: string
          property_value: number
          refund_policy: Json | null
          remaining_balance: number
          start_date: string
          status: string
          total_installments: number
          total_interest_accrued: number | null
          total_paid: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_debit_enabled?: boolean | null
          auto_debit_failures?: number | null
          completed_at?: string | null
          contract_duration_months: number
          contract_reference?: string
          created_at?: string
          default_terms?: Json | null
          default_threshold_days?: number | null
          defaulted_at?: string | null
          developer_id: string
          down_payment: number
          escrow_status?: string | null
          final_payment_due: string
          id?: string
          installment_amount: number
          installment_frequency?: string
          installments_paid?: number | null
          installments_remaining: number
          interest_free_period_months?: number | null
          interest_rate?: number | null
          interest_type?: string | null
          last_auto_debit_attempt?: string | null
          late_payment_penalty_rate?: number | null
          missed_payments?: number | null
          next_payment_due: string
          ownership_transfer_conditions?: Json | null
          payment_mode?: string | null
          paystack_authorization_code?: string | null
          property_id: string
          property_value: number
          refund_policy?: Json | null
          remaining_balance: number
          start_date: string
          status?: string
          total_installments: number
          total_interest_accrued?: number | null
          total_paid?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_debit_enabled?: boolean | null
          auto_debit_failures?: number | null
          completed_at?: string | null
          contract_duration_months?: number
          contract_reference?: string
          created_at?: string
          default_terms?: Json | null
          default_threshold_days?: number | null
          defaulted_at?: string | null
          developer_id?: string
          down_payment?: number
          escrow_status?: string | null
          final_payment_due?: string
          id?: string
          installment_amount?: number
          installment_frequency?: string
          installments_paid?: number | null
          installments_remaining?: number
          interest_free_period_months?: number | null
          interest_rate?: number | null
          interest_type?: string | null
          last_auto_debit_attempt?: string | null
          late_payment_penalty_rate?: number | null
          missed_payments?: number | null
          next_payment_due?: string
          ownership_transfer_conditions?: Json | null
          payment_mode?: string | null
          paystack_authorization_code?: string | null
          property_id?: string
          property_value?: number
          refund_policy?: Json | null
          remaining_balance?: number
          start_date?: string
          status?: string
          total_installments?: number
          total_interest_accrued?: number | null
          total_paid?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pay_to_own_tracking: {
        Row: {
          contract_end_date: string | null
          contract_start_date: string
          created_at: string
          equity_percentage: number | null
          id: string
          monthly_equity_portion: number
          monthly_rent_portion: number
          property_id: string
          status: string
          tenant_id: string
          total_paid_toward_equity: number | null
          total_property_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contract_end_date?: string | null
          contract_start_date: string
          created_at?: string
          equity_percentage?: number | null
          id?: string
          monthly_equity_portion: number
          monthly_rent_portion: number
          property_id: string
          status?: string
          tenant_id: string
          total_paid_toward_equity?: number | null
          total_property_value: number
          updated_at?: string
        }
        Update: {
          contract_end_date?: string | null
          contract_start_date?: string
          created_at?: string
          equity_percentage?: number | null
          id?: string
          monthly_equity_portion?: number
          monthly_rent_portion?: number
          property_id?: string
          status?: string
          tenant_id?: string
          total_paid_toward_equity?: number | null
          total_property_value?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pay_to_own_tracking_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_to_own_tracking_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          account_name: string | null
          authorization_code: string
          bank_name: string | null
          card_type: string | null
          created_at: string | null
          expiry_month: number | null
          expiry_year: number | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          last_4_digits: string | null
          metadata: Json | null
          payment_provider: string
          provider_id: string
          provider_type: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_name?: string | null
          authorization_code: string
          bank_name?: string | null
          card_type?: string | null
          created_at?: string | null
          expiry_month?: number | null
          expiry_year?: number | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          last_4_digits?: string | null
          metadata?: Json | null
          payment_provider?: string
          provider_id: string
          provider_type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          account_name?: string | null
          authorization_code?: string
          bank_name?: string | null
          card_type?: string | null
          created_at?: string | null
          expiry_month?: number | null
          expiry_year?: number | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          last_4_digits?: string | null
          metadata?: Json | null
          payment_provider?: string
          provider_id?: string
          provider_type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      payment_notifications: {
        Row: {
          contract_id: string | null
          contract_type: string | null
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          notification_type: string
          scheduled_for: string | null
          sent_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contract_id?: string | null
          contract_type?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          notification_type: string
          scheduled_for?: string | null
          sent_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          contract_id?: string | null
          contract_type?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          notification_type?: string
          scheduled_for?: string | null
          sent_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_penalties: {
        Row: {
          amount: number
          applied_at: string
          contract_id: string
          contract_type: string
          created_at: string
          days_overdue: number
          due_date: string
          id: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          applied_at?: string
          contract_id: string
          contract_type: string
          created_at?: string
          days_overdue?: number
          due_date: string
          id?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          applied_at?: string
          contract_id?: string
          contract_type?: string
          created_at?: string
          days_overdue?: number
          due_date?: string
          id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      payment_reminders: {
        Row: {
          created_at: string
          id: string
          reminder_type: string
          rent_payment_id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reminder_type: string
          rent_payment_id: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          reminder_type?: string
          rent_payment_id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_reminders_rent_payment_id_fkey"
            columns: ["rent_payment_id"]
            isOneToOne: false
            referencedRelation: "rent_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_settings: {
        Row: {
          description: string | null
          id: string
          setting_key: string
          setting_value: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          setting_key: string
          setting_value: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payscribe_settings: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          setting_key: string
          setting_value: string
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          setting_key: string
          setting_value: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          setting_key?: string
          setting_value?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      penalty_settings: {
        Row: {
          auto_escalate_days: number
          created_at: string
          day3_fixed_fee: number
          id: string
          is_active: boolean
          updated_at: string
          weekly_penalty_rate: number
        }
        ComputedFields: never
        Insert: {
          auto_escalate_days?: number
          created_at?: string
          day3_fixed_fee?: number
          id?: string
          is_active?: boolean
          updated_at?: string
          weekly_penalty_rate?: number
        }
        Update: {
          auto_escalate_days?: number
          created_at?: string
          day3_fixed_fee?: number
          id?: string
          is_active?: boolean
          updated_at?: string
          weekly_penalty_rate?: number
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          icon_name: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon_name?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon_name?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      product_reviews: {
        Row: {
          created_at: string
          delivery_rating: number | null
          id: string
          images: string[] | null
          is_verified: boolean | null
          order_item_id: string
          product_id: string
          quality_rating: number | null
          rating: number
          review_text: string | null
          user_id: string
          value_rating: number | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_rating?: number | null
          id?: string
          images?: string[] | null
          is_verified?: boolean | null
          order_item_id: string
          product_id: string
          quality_rating?: number | null
          rating: number
          review_text?: string | null
          user_id: string
          value_rating?: number | null
          vendor_id: string
        }
        Update: {
          created_at?: string
          delivery_rating?: number | null
          id?: string
          images?: string[] | null
          is_verified?: boolean | null
          order_item_id?: string
          product_id?: string
          quality_rating?: number | null
          rating?: number
          review_text?: string | null
          user_id?: string
          value_rating?: number | null
          vendor_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          average_rating: number | null
          brand: string | null
          category_id: string
          color_options: string[] | null
          created_at: string
          description: string | null
          dimensions_cm: string | null
          discount_price: number | null
          featured_until: string | null
          free_shipping_threshold: number | null
          id: string
          images: string[] | null
          is_available: boolean | null
          is_bestseller: boolean | null
          is_featured: boolean | null
          material: string | null
          max_order_quantity: number | null
          min_order_quantity: number | null
          name: string
          price: number
          rating: number | null
          return_policy: string | null
          seo_description: string | null
          seo_title: string | null
          shipping_cost: number | null
          sku: string | null
          specifications: Json | null
          stock_quantity: number | null
          tags: string[] | null
          total_reviews: number | null
          total_sold: number | null
          updated_at: string
          vendor_id: string
          view_count: number | null
          warranty_months: number | null
          warranty_period: string | null
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          average_rating?: number | null
          brand?: string | null
          category_id: string
          color_options?: string[] | null
          created_at?: string
          description?: string | null
          dimensions_cm?: string | null
          discount_price?: number | null
          featured_until?: string | null
          free_shipping_threshold?: number | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          is_bestseller?: boolean | null
          is_featured?: boolean | null
          material?: string | null
          max_order_quantity?: number | null
          min_order_quantity?: number | null
          name: string
          price: number
          rating?: number | null
          return_policy?: string | null
          seo_description?: string | null
          seo_title?: string | null
          shipping_cost?: number | null
          sku?: string | null
          specifications?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          total_reviews?: number | null
          total_sold?: number | null
          updated_at?: string
          vendor_id: string
          view_count?: number | null
          warranty_months?: number | null
          warranty_period?: string | null
          weight_kg?: number | null
        }
        Update: {
          average_rating?: number | null
          brand?: string | null
          category_id?: string
          color_options?: string[] | null
          created_at?: string
          description?: string | null
          dimensions_cm?: string | null
          discount_price?: number | null
          featured_until?: string | null
          free_shipping_threshold?: number | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          is_bestseller?: boolean | null
          is_featured?: boolean | null
          material?: string | null
          max_order_quantity?: number | null
          min_order_quantity?: number | null
          name?: string
          price?: number
          rating?: number | null
          return_policy?: string | null
          seo_description?: string | null
          seo_title?: string | null
          shipping_cost?: number | null
          sku?: string | null
          specifications?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          total_reviews?: number | null
          total_sold?: number | null
          updated_at?: string
          vendor_id?: string
          view_count?: number | null
          warranty_months?: number | null
          warranty_period?: string | null
          weight_kg?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          created_at: string
          full_name: string
          government_id_number: string | null
          government_id_type: string | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          last_login_at: string | null
          phone: string | null
          primary_role: Database["public"]["Enums"]["app_role"] | null
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          created_at?: string
          full_name: string
          government_id_number?: string | null
          government_id_type?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_login_at?: string | null
          phone?: string | null
          primary_role?: Database["public"]["Enums"]["app_role"] | null
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          created_at?: string
          full_name?: string
          government_id_number?: string | null
          government_id_type?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_login_at?: string | null
          phone?: string | null
          primary_role?: Database["public"]["Enums"]["app_role"] | null
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          agent_id: string | null
          allow_weekend_inspections: boolean | null
          amenities: string[] | null
          availability: string
          bathrooms: number | null
          bedrooms: number | null
          created_at: string
          custom_availability_days: string[] | null
          custom_availability_end_time: string | null
          custom_availability_start_time: string | null
          description: string | null
          featured_until: string | null
          furnishing: string | null
          geo_location: unknown
          has_custom_availability: boolean | null
          id: string
          images: string[] | null
          inspection_duration_minutes: number | null
          is_featured: boolean | null
          is_newly_built: boolean | null
          is_verified: boolean | null
          last_inspection_date: string | null
          last_verified_at: string | null
          latitude: number | null
          listing_type: string | null
          location: string
          longitude: number | null
          max_inspection_fee: number | null
          min_inspection_fee: number | null
          needs_status_update: boolean | null
          normalized_address: string | null
          peak_season_rates: Json | null
          price: number
          property_fingerprint: string | null
          property_status: string
          property_type: string
          service_apartment_details: Json | null
          size_sqft: number | null
          status_updated_at: string | null
          status_updated_by: string | null
          title: string
          updated_at: string
          verification_id: string | null
          verification_score: number | null
          weekday_rate: number | null
          weekend_rate: number | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          allow_weekend_inspections?: boolean | null
          amenities?: string[] | null
          availability: string
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          custom_availability_days?: string[] | null
          custom_availability_end_time?: string | null
          custom_availability_start_time?: string | null
          description?: string | null
          featured_until?: string | null
          furnishing?: string | null
          geo_location?: unknown
          has_custom_availability?: boolean | null
          id?: string
          images?: string[] | null
          inspection_duration_minutes?: number | null
          is_featured?: boolean | null
          is_newly_built?: boolean | null
          is_verified?: boolean | null
          last_inspection_date?: string | null
          last_verified_at?: string | null
          latitude?: number | null
          listing_type?: string | null
          location: string
          longitude?: number | null
          max_inspection_fee?: number | null
          min_inspection_fee?: number | null
          needs_status_update?: boolean | null
          normalized_address?: string | null
          peak_season_rates?: Json | null
          price: number
          property_fingerprint?: string | null
          property_status?: string
          property_type: string
          service_apartment_details?: Json | null
          size_sqft?: number | null
          status_updated_at?: string | null
          status_updated_by?: string | null
          title: string
          updated_at?: string
          verification_id?: string | null
          verification_score?: number | null
          weekday_rate?: number | null
          weekend_rate?: number | null
        }
        Update: {
          agent_id?: string | null
          allow_weekend_inspections?: boolean | null
          amenities?: string[] | null
          availability?: string
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          custom_availability_days?: string[] | null
          custom_availability_end_time?: string | null
          custom_availability_start_time?: string | null
          description?: string | null
          featured_until?: string | null
          furnishing?: string | null
          geo_location?: unknown
          has_custom_availability?: boolean | null
          id?: string
          images?: string[] | null
          inspection_duration_minutes?: number | null
          is_featured?: boolean | null
          is_newly_built?: boolean | null
          is_verified?: boolean | null
          last_inspection_date?: string | null
          last_verified_at?: string | null
          latitude?: number | null
          listing_type?: string | null
          location?: string
          longitude?: number | null
          max_inspection_fee?: number | null
          min_inspection_fee?: number | null
          needs_status_update?: boolean | null
          normalized_address?: string | null
          peak_season_rates?: Json | null
          price?: number
          property_fingerprint?: string | null
          property_status?: string
          property_type?: string
          service_apartment_details?: Json | null
          size_sqft?: number | null
          status_updated_at?: string | null
          status_updated_by?: string | null
          title?: string
          updated_at?: string
          verification_id?: string | null
          verification_score?: number | null
          weekday_rate?: number | null
          weekend_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_properties_agent"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
        ]
      }
      property_co_listings: {
        Row: {
          agreement_status: string | null
          agreement_terms: string | null
          co_agent_ids: string[] | null
          co_broking_request_id: string | null
          commission_splits: Json | null
          created_at: string | null
          id: string
          primary_agent_id: string | null
          property_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agreement_status?: string | null
          agreement_terms?: string | null
          co_agent_ids?: string[] | null
          co_broking_request_id?: string | null
          commission_splits?: Json | null
          created_at?: string | null
          id?: string
          primary_agent_id?: string | null
          property_id?: string | null
          updated_at?: string | null
        }
        Update: {
          agreement_status?: string | null
          agreement_terms?: string | null
          co_agent_ids?: string[] | null
          co_broking_request_id?: string | null
          commission_splits?: Json | null
          created_at?: string | null
          id?: string
          primary_agent_id?: string | null
          property_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_co_listings_co_broking_request_id_fkey"
            columns: ["co_broking_request_id"]
            isOneToOne: false
            referencedRelation: "co_broking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_co_listings_primary_agent_id_fkey"
            columns: ["primary_agent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_co_listings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_co_listings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      property_duplicate_groups: {
        Row: {
          created_at: string | null
          detection_method: string | null
          duplicate_property_ids: string[] | null
          id: string
          master_property_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          similarity_score: number | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          detection_method?: string | null
          duplicate_property_ids?: string[] | null
          id?: string
          master_property_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          similarity_score?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          detection_method?: string | null
          duplicate_property_ids?: string[] | null
          id?: string
          master_property_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          similarity_score?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_duplicate_groups_master_property_id_fkey"
            columns: ["master_property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_duplicate_groups_master_property_id_fkey"
            columns: ["master_property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      property_location_analytics: {
        Row: {
          created_at: string | null
          discovery_method: string
          distance_km: number | null
          id: string
          property_id: string
          search_radius: number | null
          user_id: string | null
          user_lat: number | null
          user_lng: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          discovery_method: string
          distance_km?: number | null
          id?: string
          property_id: string
          search_radius?: number | null
          user_id?: string | null
          user_lat?: number | null
          user_lng?: number | null
        }
        Update: {
          created_at?: string | null
          discovery_method?: string
          distance_km?: number | null
          id?: string
          property_id?: string
          search_radius?: number | null
          user_id?: string | null
          user_lat?: number | null
          user_lng?: number | null
        }
        Relationships: []
      }
      property_recommendations: {
        Row: {
          created_at: string | null
          email_clicked: boolean | null
          email_opened: boolean | null
          email_sent: boolean | null
          expires_at: string | null
          generated_at: string | null
          id: string
          is_active: boolean | null
          property_id: string
          recommendation_reason: string | null
          recommendation_score: number
          recommendation_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email_clicked?: boolean | null
          email_opened?: boolean | null
          email_sent?: boolean | null
          expires_at?: string | null
          generated_at?: string | null
          id?: string
          is_active?: boolean | null
          property_id: string
          recommendation_reason?: string | null
          recommendation_score?: number
          recommendation_type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          email_clicked?: boolean | null
          email_opened?: boolean | null
          email_sent?: boolean | null
          expires_at?: string | null
          generated_at?: string | null
          id?: string
          is_active?: boolean | null
          property_id?: string
          recommendation_reason?: string | null
          recommendation_score?: number
          recommendation_type?: string
          user_id?: string
        }
        Relationships: []
      }
      property_status_logs: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          new_status: string
          previous_status: string
          property_id: string
          reason: string | null
          update_source: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          new_status: string
          previous_status: string
          property_id: string
          reason?: string | null
          update_source: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          new_status?: string
          previous_status?: string
          property_id?: string
          reason?: string | null
          update_source?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      property_status_reports: {
        Row: {
          admin_notes: string | null
          created_at: string
          evidence_urls: string[] | null
          id: string
          property_id: string
          report_reason: string | null
          report_type: string
          reported_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          evidence_urls?: string[] | null
          id?: string
          property_id: string
          report_reason?: string | null
          report_type: string
          reported_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          evidence_urls?: string[] | null
          id?: string
          property_id?: string
          report_reason?: string | null
          report_type?: string
          reported_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      property_verifications: {
        Row: {
          certificate_of_occupancy: string | null
          created_at: string
          id: string
          owner_name: string
          property_address: string
          property_id: string | null
          status: string
          survey_plan_number: string | null
          updated_at: string
          user_id: string | null
          verification_results: Json | null
          verification_type: string
        }
        ComputedFields: never
        Insert: {
          certificate_of_occupancy?: string | null
          created_at?: string
          id: string
          owner_name: string
          property_address: string
          property_id?: string | null
          status?: string
          survey_plan_number?: string | null
          updated_at?: string
          user_id?: string | null
          verification_results?: Json | null
          verification_type: string
        }
        Update: {
          certificate_of_occupancy?: string | null
          created_at?: string
          id?: string
          owner_name?: string
          property_address?: string
          property_id?: string | null
          status?: string
          survey_plan_number?: string | null
          updated_at?: string
          user_id?: string | null
          verification_results?: Json | null
          verification_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_verifications_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_verifications_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      property_views: {
        Row: {
          created_at: string
          device_type: string | null
          id: string
          interaction_type: string
          property_id: string
          referrer_source: string | null
          user_id: string | null
          view_duration: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string | null
          id?: string
          interaction_type: string
          property_id: string
          referrer_source?: string | null
          user_id?: string | null
          view_duration?: number | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          id?: string
          interaction_type?: string
          property_id?: string
          referrer_source?: string | null
          user_id?: string | null
          view_duration?: number | null
        }
        Relationships: []
      }
      provider_earnings: {
        Row: {
          booking_id: string
          commission_amount: number
          commission_rate: number
          created_at: string
          gross_amount: number
          id: string
          net_amount: number
          paid_at: string | null
          provider_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          commission_amount: number
          commission_rate: number
          created_at?: string
          gross_amount: number
          id?: string
          net_amount: number
          paid_at?: string | null
          provider_id: string
          status?: string
        }
        Update: {
          booking_id?: string
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          gross_amount?: number
          id?: string
          net_amount?: number
          paid_at?: string | null
          provider_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_earnings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "logistics_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_earnings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_limits: {
        Row: {
          created_at: string
          expansion_bonus_uploads: number
          free_upload_limit: number
          id: string
          is_active: boolean | null
          provider_type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expansion_bonus_uploads?: number
          free_upload_limit?: number
          id?: string
          is_active?: boolean | null
          provider_type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          expansion_bonus_uploads?: number
          free_upload_limit?: number
          id?: string
          is_active?: boolean | null
          provider_type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      provider_location_history: {
        Row: {
          accuracy: number | null
          booking_id: string | null
          created_at: string | null
          heading: number | null
          id: string
          latitude: number
          longitude: number
          provider_id: string | null
          speed: number | null
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          booking_id?: string | null
          created_at?: string | null
          heading?: number | null
          id?: string
          latitude: number
          longitude: number
          provider_id?: string | null
          speed?: number | null
        }
        Update: {
          accuracy?: number | null
          booking_id?: string | null
          created_at?: string | null
          heading?: number | null
          id?: string
          latitude?: number
          longitude?: number
          provider_id?: string | null
          speed?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_location_history_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "logistics_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_location_history_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_rankings: {
        Row: {
          avg_rating: number | null
          completed_deliveries: number | null
          created_at: string | null
          global_position: number | null
          id: string
          main_region: string | null
          performance_score: number | null
          provider_id: string | null
          ranking_date: string
          regional_position: number | null
          total_bookings: number | null
          trust_score: number | null
          weighted_score: number | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          completed_deliveries?: number | null
          created_at?: string | null
          global_position?: number | null
          id?: string
          main_region?: string | null
          performance_score?: number | null
          provider_id?: string | null
          ranking_date?: string
          regional_position?: number | null
          total_bookings?: number | null
          trust_score?: number | null
          weighted_score?: number | null
        }
        Update: {
          avg_rating?: number | null
          completed_deliveries?: number | null
          created_at?: string | null
          global_position?: number | null
          id?: string
          main_region?: string | null
          performance_score?: number | null
          provider_id?: string | null
          ranking_date?: string
          regional_position?: number | null
          total_bookings?: number | null
          trust_score?: number | null
          weighted_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_rankings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_subscriptions: {
        Row: {
          amount_paid: number
          auto_renew: boolean | null
          billing_provider: string | null
          created_at: string
          expires_at: string
          id: string
          last_renewal_attempt: string | null
          next_billing_date: string | null
          payment_method_token: string | null
          payment_reference: string | null
          plan_id: string | null
          provider_id: string
          provider_type: string
          renewal_attempts: number | null
          renewal_failure_reason: string | null
          started_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          auto_renew?: boolean | null
          billing_provider?: string | null
          created_at?: string
          expires_at: string
          id?: string
          last_renewal_attempt?: string | null
          next_billing_date?: string | null
          payment_method_token?: string | null
          payment_reference?: string | null
          plan_id?: string | null
          provider_id: string
          provider_type: string
          renewal_attempts?: number | null
          renewal_failure_reason?: string | null
          started_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          auto_renew?: boolean | null
          billing_provider?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          last_renewal_attempt?: string | null
          next_billing_date?: string | null
          payment_method_token?: string | null
          payment_reference?: string | null
          plan_id?: string | null
          provider_id?: string
          provider_type?: string
          renewal_attempts?: number | null
          renewal_failure_reason?: string | null
          started_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      ranking_notifications: {
        Row: {
          created_at: string | null
          current_position: number | null
          id: string
          is_read: boolean | null
          message: string
          notification_type: string
          previous_position: number | null
          provider_id: string | null
          region: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_position?: number | null
          id?: string
          is_read?: boolean | null
          message: string
          notification_type: string
          previous_position?: number | null
          provider_id?: string | null
          region?: string | null
        }
        Update: {
          created_at?: string | null
          current_position?: number | null
          id?: string
          is_read?: boolean | null
          message?: string
          notification_type?: string
          previous_position?: number | null
          provider_id?: string | null
          region?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ranking_notifications_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_email_logs: {
        Row: {
          clicked_at: string | null
          created_at: string
          email: string
          error_message: string | null
          id: string
          opened_at: string | null
          properties_count: number
          properties_sent: string[]
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string | null
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          properties_count?: number
          properties_sent?: string[]
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          clicked_at?: string | null
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          properties_count?: number
          properties_sent?: string[]
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recommendation_interactions: {
        Row: {
          created_at: string | null
          id: string
          interaction_data: Json | null
          interaction_type: string
          property_id: string
          recommendation_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          interaction_data?: Json | null
          interaction_type: string
          property_id: string
          recommendation_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          interaction_data?: Json | null
          interaction_type?: string
          property_id?: string
          recommendation_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_interactions_recommendation_id_fkey"
            columns: ["recommendation_id"]
            isOneToOne: false
            referencedRelation: "property_recommendations"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_results: {
        Row: {
          algorithm_version: string | null
          confidence_score: number | null
          created_at: string
          expires_at: string | null
          id: string
          property_id: string
          ranking_position: number | null
          recommendation_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          algorithm_version?: string | null
          confidence_score?: number | null
          created_at?: string
          expires_at?: string | null
          id?: string
          property_id: string
          ranking_position?: number | null
          recommendation_type: string
          user_id: string
        }
        Update: {
          algorithm_version?: string | null
          confidence_score?: number | null
          created_at?: string
          expires_at?: string | null
          id?: string
          property_id?: string
          ranking_position?: number | null
          recommendation_type?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_commission_escrow: {
        Row: {
          assignee_id: string
          commission_amount: number
          commission_type: string
          commission_value: number
          created_at: string
          deal_amount: number
          deal_confirmed_by_assignee: boolean
          deal_confirmed_by_referrer: boolean
          dispute_reason: string | null
          disputed_by: string | null
          escrow_status: string
          escrow_transaction_id: string | null
          id: string
          lead_id: string
          referrer_id: string
          release_date: string | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          updated_at: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          assignee_id: string
          commission_amount: number
          commission_type?: string
          commission_value: number
          created_at?: string
          deal_amount: number
          deal_confirmed_by_assignee?: boolean
          deal_confirmed_by_referrer?: boolean
          dispute_reason?: string | null
          disputed_by?: string | null
          escrow_status?: string
          escrow_transaction_id?: string | null
          id?: string
          lead_id: string
          referrer_id: string
          release_date?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          updated_at?: string
          wallet_transaction_id?: string | null
        }
        Update: {
          assignee_id?: string
          commission_amount?: number
          commission_type?: string
          commission_value?: number
          created_at?: string
          deal_amount?: number
          deal_confirmed_by_assignee?: boolean
          deal_confirmed_by_referrer?: boolean
          dispute_reason?: string | null
          disputed_by?: string | null
          escrow_status?: string
          escrow_transaction_id?: string | null
          id?: string
          lead_id?: string
          referrer_id?: string
          release_date?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          updated_at?: string
          wallet_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_commission_escrow_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_commission_notifications: {
        Row: {
          commission_escrow_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          metadata: NonNullable<Json>
          notification_type: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          commission_escrow_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          metadata?: NonNullable<Json>
          notification_type: string
          title: string
          user_id: string
        }
        Update: {
          commission_escrow_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          metadata?: NonNullable<Json>
          notification_type?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_commission_notifications_commission_escrow_id_fkey"
            columns: ["commission_escrow_id"]
            isOneToOne: false
            referencedRelation: "referral_commission_escrow"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_commission_settings: {
        Row: {
          auto_release_enabled: boolean
          created_at: string
          default_commission_percentage: number
          escrow_hold_days: number
          id: string
          is_active: boolean
          max_commission_percentage: number
          min_commission_percentage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_release_enabled?: boolean
          created_at?: string
          default_commission_percentage?: number
          escrow_hold_days?: number
          id?: string
          is_active?: boolean
          max_commission_percentage?: number
          min_commission_percentage?: number
          updated_at?: string
        }
        Update: {
          auto_release_enabled?: boolean
          created_at?: string
          default_commission_percentage?: number
          escrow_hold_days?: number
          id?: string
          is_active?: boolean
          max_commission_percentage?: number
          min_commission_percentage?: number
          updated_at?: string
        }
        Relationships: []
      }
      rent_payments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          id: string
          landlord_id: string | null
          late_fee: number | null
          paid_date: string | null
          payment_method: string | null
          payment_reference: string | null
          property_id: string
          receipt_url: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date: string
          id?: string
          landlord_id?: string | null
          late_fee?: number | null
          paid_date?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          property_id: string
          receipt_url?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          id?: string
          landlord_id?: string | null
          late_fee?: number | null
          paid_date?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          property_id?: string
          receipt_url?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rent_payments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rent_payments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      rent_to_own_contracts: {
        Row: {
          auto_debit_enabled: boolean | null
          auto_debit_failures: number | null
          completed_at: string | null
          contract_duration_months: number
          contract_reference: string
          created_at: string
          default_terms: Json | null
          default_threshold_days: number | null
          defaulted_at: string | null
          developer_id: string
          down_payment: number | null
          end_date: string
          equity_percentage: number | null
          equity_portion: number
          id: string
          interest_rate: number | null
          last_auto_debit_attempt: string | null
          late_payment_penalty_rate: number | null
          missed_payments: number | null
          monthly_rent: number
          move_in_date: string | null
          next_payment_due: string
          payment_mode: string | null
          payments_made: number | null
          paystack_authorization_code: string | null
          property_id: string
          property_value: number
          refund_policy: Json | null
          rental_portion: number
          special_conditions: string | null
          start_date: string
          status: string
          total_paid_toward_equity: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_debit_enabled?: boolean | null
          auto_debit_failures?: number | null
          completed_at?: string | null
          contract_duration_months: number
          contract_reference?: string
          created_at?: string
          default_terms?: Json | null
          default_threshold_days?: number | null
          defaulted_at?: string | null
          developer_id: string
          down_payment?: number | null
          end_date: string
          equity_percentage?: number | null
          equity_portion: number
          id?: string
          interest_rate?: number | null
          last_auto_debit_attempt?: string | null
          late_payment_penalty_rate?: number | null
          missed_payments?: number | null
          monthly_rent: number
          move_in_date?: string | null
          next_payment_due: string
          payment_mode?: string | null
          payments_made?: number | null
          paystack_authorization_code?: string | null
          property_id: string
          property_value: number
          refund_policy?: Json | null
          rental_portion: number
          special_conditions?: string | null
          start_date: string
          status?: string
          total_paid_toward_equity?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_debit_enabled?: boolean | null
          auto_debit_failures?: number | null
          completed_at?: string | null
          contract_duration_months?: number
          contract_reference?: string
          created_at?: string
          default_terms?: Json | null
          default_threshold_days?: number | null
          defaulted_at?: string | null
          developer_id?: string
          down_payment?: number | null
          end_date?: string
          equity_percentage?: number | null
          equity_portion?: number
          id?: string
          interest_rate?: number | null
          last_auto_debit_attempt?: string | null
          late_payment_penalty_rate?: number | null
          missed_payments?: number | null
          monthly_rent?: number
          move_in_date?: string | null
          next_payment_due?: string
          payment_mode?: string | null
          payments_made?: number | null
          paystack_authorization_code?: string | null
          property_id?: string
          property_value?: number
          refund_policy?: Json | null
          rental_portion?: number
          special_conditions?: string | null
          start_date?: string
          status?: string
          total_paid_toward_equity?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      review_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          notification_type: string
          recipient_id: string
          review_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          notification_type: string
          recipient_id: string
          review_id?: string | null
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          notification_type?: string
          recipient_id?: string
          review_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_notifications_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "agent_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      review_replies: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          reply_text: string
          review_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          reply_text: string
          review_id: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          reply_text?: string
          review_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_replies_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "agent_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      review_reports: {
        Row: {
          created_at: string
          id: string
          report_details: string | null
          report_reason: string
          reporter_id: string
          review_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          report_details?: string | null
          report_reason: string
          reporter_id: string
          review_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          report_details?: string | null
          report_reason?: string
          reporter_id?: string
          review_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_reports_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "agent_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      review_reward_analytics: {
        Row: {
          average_reward_amount: number
          created_at: string
          date: string
          id: string
          top_reward_transaction_type: string | null
          total_amount_spent: number
          total_reviews_incentivized: number
          total_rewards_given: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          average_reward_amount?: number
          created_at?: string
          date?: string
          id?: string
          top_reward_transaction_type?: string | null
          total_amount_spent?: number
          total_reviews_incentivized?: number
          total_rewards_given?: number
          updated_at?: string
        }
        Update: {
          average_reward_amount?: number
          created_at?: string
          date?: string
          id?: string
          top_reward_transaction_type?: string | null
          total_amount_spent?: number
          total_reviews_incentivized?: number
          total_rewards_given?: number
          updated_at?: string
        }
        Relationships: []
      }
      review_reward_settings: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          max_rewards_per_user_per_month: number | null
          min_review_rating: number | null
          reward_amount: number
          reward_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          max_rewards_per_user_per_month?: number | null
          min_review_rating?: number | null
          reward_amount?: number
          reward_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          max_rewards_per_user_per_month?: number | null
          min_review_rating?: number | null
          reward_amount?: number
          reward_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      review_rewards: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          processed_at: string | null
          review_id: string
          review_type: string
          reward_amount: number
          reward_type: string
          status: string
          transaction_id: string | null
          transaction_type: string
          updated_at: string
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          processed_at?: string | null
          review_id: string
          review_type: string
          reward_amount: number
          reward_type?: string
          status?: string
          transaction_id?: string | null
          transaction_type: string
          updated_at?: string
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          processed_at?: string | null
          review_id?: string
          review_type?: string
          reward_amount?: number
          reward_type?: string
          status?: string
          transaction_id?: string | null
          transaction_type?: string
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string | null
          id: string
          module: Database["public"]["Enums"]["module_type"]
          permission: Database["public"]["Enums"]["permission_type"]
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          module: Database["public"]["Enums"]["module_type"]
          permission: Database["public"]["Enums"]["permission_type"]
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          module?: Database["public"]["Enums"]["module_type"]
          permission?: Database["public"]["Enums"]["permission_type"]
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Relationships: []
      }
      saved_searches: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          last_notified_at: string | null
          notification_enabled: boolean
          search_filters: NonNullable<Json>
          search_lat: number | null
          search_lng: number | null
          search_name: string
          search_radius: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_notified_at?: string | null
          notification_enabled?: boolean
          search_filters?: NonNullable<Json>
          search_lat?: number | null
          search_lng?: number | null
          search_name: string
          search_radius?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_notified_at?: string | null
          notification_enabled?: boolean
          search_filters?: NonNullable<Json>
          search_lat?: number | null
          search_lng?: number | null
          search_name?: string
          search_radius?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      security_vendors: {
        Row: {
          certifications: string[] | null
          created_at: string
          id: string
          installation_service: boolean | null
          service_areas: string[] | null
          specialization: string[] | null
          updated_at: string
          vendor_id: string
          warranty_period: string | null
        }
        ComputedFields: never
        Insert: {
          certifications?: string[] | null
          created_at?: string
          id?: string
          installation_service?: boolean | null
          service_areas?: string[] | null
          specialization?: string[] | null
          updated_at?: string
          vendor_id: string
          warranty_period?: string | null
        }
        Update: {
          certifications?: string[] | null
          created_at?: string
          id?: string
          installation_service?: boolean | null
          service_areas?: string[] | null
          specialization?: string[] | null
          updated_at?: string
          vendor_id?: string
          warranty_period?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_vendors_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      service_apartment_bookings: {
        Row: {
          admin_notes: string | null
          agent_id: string
          booking_reference: string
          booking_status: string
          caution_fee: number
          caution_fee_escrow_id: string | null
          caution_fee_status: string
          caution_refund_amount: number | null
          check_in_date: string
          check_out_date: string
          created_at: string
          daily_rate: number | null
          damage_description: string | null
          damage_evidence_urls: string[] | null
          damage_reported: boolean | null
          duration_days: number
          duration_type: string
          escrow_transaction_id: string | null
          id: string
          inspection_fee: number
          monthly_rate: number | null
          payment_method: string | null
          payment_reference: string | null
          payment_status: string
          property_id: string
          rent_amount: number
          total_amount: number
          updated_at: string
          user_id: string
          weekly_rate: number | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          agent_id: string
          booking_reference?: string
          booking_status?: string
          caution_fee?: number
          caution_fee_escrow_id?: string | null
          caution_fee_status?: string
          caution_refund_amount?: number | null
          check_in_date: string
          check_out_date: string
          created_at?: string
          daily_rate?: number | null
          damage_description?: string | null
          damage_evidence_urls?: string[] | null
          damage_reported?: boolean | null
          duration_days: number
          duration_type: string
          escrow_transaction_id?: string | null
          id?: string
          inspection_fee?: number
          monthly_rate?: number | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          property_id: string
          rent_amount: number
          total_amount: number
          updated_at?: string
          user_id: string
          weekly_rate?: number | null
        }
        Update: {
          admin_notes?: string | null
          agent_id?: string
          booking_reference?: string
          booking_status?: string
          caution_fee?: number
          caution_fee_escrow_id?: string | null
          caution_fee_status?: string
          caution_refund_amount?: number | null
          check_in_date?: string
          check_out_date?: string
          created_at?: string
          daily_rate?: number | null
          damage_description?: string | null
          damage_evidence_urls?: string[] | null
          damage_reported?: boolean | null
          duration_days?: number
          duration_type?: string
          escrow_transaction_id?: string | null
          id?: string
          inspection_fee?: number
          monthly_rate?: number | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          property_id?: string
          rent_amount?: number
          total_amount?: number
          updated_at?: string
          user_id?: string
          weekly_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "service_apartment_bookings_caution_fee_escrow_id_fkey"
            columns: ["caution_fee_escrow_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_apartment_bookings_escrow_transaction_id_fkey"
            columns: ["escrow_transaction_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_apartment_bookings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_apartment_bookings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      service_apartment_notifications: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          notification_type: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          notification_type: string
          title: string
          user_id: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          notification_type?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_apartment_notifications_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "service_apartment_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      service_apartment_peak_seasons: {
        Row: {
          created_at: string
          daily_rate: number
          end_date: string
          id: string
          is_active: boolean | null
          property_id: string
          season_name: string
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_rate: number
          end_date: string
          id?: string
          is_active?: boolean | null
          property_id: string
          season_name: string
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          daily_rate?: number
          end_date?: string
          id?: string
          is_active?: boolean | null
          property_id?: string
          season_name?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_apartment_peak_seasons_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_apartment_peak_seasons_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      service_apartment_promotions: {
        Row: {
          advance_booking_days: number | null
          created_at: string
          current_usage_count: number | null
          description: string | null
          fixed_amount_off: number | null
          free_nights_offered: number | null
          id: string
          is_active: boolean | null
          last_minute_hours: number | null
          max_usage_limit: number | null
          min_booking_amount: number | null
          min_nights_required: number | null
          percentage_off: number | null
          promotion_name: string
          promotion_type: string
          property_id: string
          terms_conditions: string | null
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          advance_booking_days?: number | null
          created_at?: string
          current_usage_count?: number | null
          description?: string | null
          fixed_amount_off?: number | null
          free_nights_offered?: number | null
          id?: string
          is_active?: boolean | null
          last_minute_hours?: number | null
          max_usage_limit?: number | null
          min_booking_amount?: number | null
          min_nights_required?: number | null
          percentage_off?: number | null
          promotion_name: string
          promotion_type: string
          property_id: string
          terms_conditions?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          advance_booking_days?: number | null
          created_at?: string
          current_usage_count?: number | null
          description?: string | null
          fixed_amount_off?: number | null
          free_nights_offered?: number | null
          id?: string
          is_active?: boolean | null
          last_minute_hours?: number | null
          max_usage_limit?: number | null
          min_booking_amount?: number | null
          min_nights_required?: number | null
          percentage_off?: number | null
          promotion_name?: string
          promotion_type?: string
          property_id?: string
          terms_conditions?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_apartment_promotions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_apartment_promotions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      service_bookings: {
        Row: {
          booking_reference: string
          booking_status: string
          completed_at: string | null
          created_at: string
          customer_phone: string
          deposit_amount: number | null
          duration_hours: number
          id: string
          payment_method: string | null
          payment_reference: string | null
          payment_status: string
          service_address: NonNullable<Json>
          service_date: string
          service_id: string
          service_time: string
          special_requirements: string | null
          started_at: string | null
          total_amount: number
          updated_at: string
          user_id: string
          vendor_id: string
          vendor_notes: string | null
        }
        ComputedFields: never
        Insert: {
          booking_reference: string
          booking_status?: string
          completed_at?: string | null
          created_at?: string
          customer_phone: string
          deposit_amount?: number | null
          duration_hours: number
          id?: string
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          service_address: NonNullable<Json>
          service_date: string
          service_id: string
          service_time: string
          special_requirements?: string | null
          started_at?: string | null
          total_amount: number
          updated_at?: string
          user_id: string
          vendor_id: string
          vendor_notes?: string | null
        }
        Update: {
          booking_reference?: string
          booking_status?: string
          completed_at?: string | null
          created_at?: string
          customer_phone?: string
          deposit_amount?: number | null
          duration_hours?: number
          id?: string
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          service_address?: NonNullable<Json>
          service_date?: string
          service_id?: string
          service_time?: string
          special_requirements?: string | null
          started_at?: string | null
          total_amount?: number
          updated_at?: string
          user_id?: string
          vendor_id?: string
          vendor_notes?: string | null
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          created_at: string
          description: string | null
          hourly_rate_range: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          hourly_rate_range?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          hourly_rate_range?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      service_reviews: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          images: string[] | null
          is_verified: boolean | null
          professionalism_rating: number | null
          punctuality_rating: number | null
          quality_rating: number | null
          rating: number
          review_text: string | null
          service_id: string
          user_id: string
          value_rating: number | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          images?: string[] | null
          is_verified?: boolean | null
          professionalism_rating?: number | null
          punctuality_rating?: number | null
          quality_rating?: number | null
          rating: number
          review_text?: string | null
          service_id: string
          user_id: string
          value_rating?: number | null
          vendor_id: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          images?: string[] | null
          is_verified?: boolean | null
          professionalism_rating?: number | null
          punctuality_rating?: number | null
          quality_rating?: number | null
          rating?: number
          review_text?: string | null
          service_id?: string
          user_id?: string
          value_rating?: number | null
          vendor_id?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          base_price: number
          category_id: string
          completed_transactions: number | null
          created_at: string
          current_upload_count: number | null
          daily_rate: number | null
          description: string | null
          duration_hours: number | null
          experience_years: number | null
          featured_until: string | null
          hourly_rate: number | null
          id: string
          images: string[] | null
          is_available: boolean | null
          is_featured: boolean | null
          is_verified: boolean | null
          last_upload_reset: string | null
          name: string
          performance_score: number | null
          provider_email: string | null
          provider_logo: string | null
          provider_phone: string | null
          qualifications: string[] | null
          rating: number | null
          service_areas: string[] | null
          service_provider_name: string | null
          subscription_tier: string | null
          total_bookings: number | null
          total_reviews: number | null
          trust_score: number | null
          updated_at: string
          user_id: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          base_price: number
          category_id: string
          completed_transactions?: number | null
          created_at?: string
          current_upload_count?: number | null
          daily_rate?: number | null
          description?: string | null
          duration_hours?: number | null
          experience_years?: number | null
          featured_until?: string | null
          hourly_rate?: number | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          is_featured?: boolean | null
          is_verified?: boolean | null
          last_upload_reset?: string | null
          name: string
          performance_score?: number | null
          provider_email?: string | null
          provider_logo?: string | null
          provider_phone?: string | null
          qualifications?: string[] | null
          rating?: number | null
          service_areas?: string[] | null
          service_provider_name?: string | null
          subscription_tier?: string | null
          total_bookings?: number | null
          total_reviews?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id?: string | null
          vendor_id: string
        }
        Update: {
          base_price?: number
          category_id?: string
          completed_transactions?: number | null
          created_at?: string
          current_upload_count?: number | null
          daily_rate?: number | null
          description?: string | null
          duration_hours?: number | null
          experience_years?: number | null
          featured_until?: string | null
          hourly_rate?: number | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          is_featured?: boolean | null
          is_verified?: boolean | null
          last_upload_reset?: string | null
          name?: string
          performance_score?: number | null
          provider_email?: string | null
          provider_logo?: string | null
          provider_phone?: string | null
          qualifications?: string[] | null
          rating?: number | null
          service_areas?: string[] | null
          service_provider_name?: string | null
          subscription_tier?: string | null
          total_bookings?: number | null
          total_reviews?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id?: string | null
          vendor_id?: string
        }
        Relationships: []
      }
      shared_leads_pool: {
        Row: {
          claimed_at: string | null
          claimed_by_agent_id: string | null
          commission_percentage: number | null
          created_at: string
          description: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          lead_id: string
          minimum_tier_required: string | null
          sharing_agent_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          claimed_by_agent_id?: string | null
          commission_percentage?: number | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          lead_id: string
          minimum_tier_required?: string | null
          sharing_agent_id: string
          updated_at?: string
        }
        Update: {
          claimed_at?: string | null
          claimed_by_agent_id?: string | null
          commission_percentage?: number | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          lead_id?: string
          minimum_tier_required?: string | null
          sharing_agent_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_leads_pool_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_legal_notifications: {
        Row: {
          action_required: boolean | null
          action_text: string | null
          action_url: string | null
          category: string
          created_at: string
          created_by: string | null
          delivery_channels: string[] | null
          detailed_message: string | null
          dismissed_at: string | null
          expires_at: string | null
          id: string
          is_read: boolean | null
          is_system_generated: boolean | null
          message: string
          metadata: Json | null
          notification_type: string
          priority: Database["public"]["Enums"]["notification_priority"] | null
          read_at: string | null
          related_entity_id: string | null
          related_entity_type: string | null
          scheduled_for: string
          status:
            | Database["public"]["Enums"]["notification_delivery_status"]
            | null
          template_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_required?: boolean | null
          action_text?: string | null
          action_url?: string | null
          category: string
          created_at?: string
          created_by?: string | null
          delivery_channels?: string[] | null
          detailed_message?: string | null
          dismissed_at?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          is_system_generated?: boolean | null
          message: string
          metadata?: Json | null
          notification_type: string
          priority?: Database["public"]["Enums"]["notification_priority"] | null
          read_at?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          scheduled_for?: string
          status?:
            | Database["public"]["Enums"]["notification_delivery_status"]
            | null
          template_id?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_required?: boolean | null
          action_text?: string | null
          action_url?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          delivery_channels?: string[] | null
          detailed_message?: string | null
          dismissed_at?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          is_system_generated?: boolean | null
          message?: string
          metadata?: Json | null
          notification_type?: string
          priority?: Database["public"]["Enums"]["notification_priority"] | null
          read_at?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          scheduled_for?: string
          status?:
            | Database["public"]["Enums"]["notification_delivery_status"]
            | null
          template_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_legal_notifications_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "legal_notification_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      smtp_settings: {
        Row: {
          created_at: string
          created_by: string | null
          encryption_type: string
          from_email: string
          from_name: string
          id: string
          is_enabled: boolean
          primary_provider: string
          resend_api_key_encrypted: string | null
          resend_status: string | null
          smtp_host: string
          smtp_password_encrypted: string
          smtp_port: number
          smtp_status: string | null
          smtp_username: string
          test_email_sent_at: string | null
          test_email_status: string | null
          updated_at: string
          use_default_supabase: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          encryption_type?: string
          from_email?: string
          from_name?: string
          id?: string
          is_enabled?: boolean
          primary_provider?: string
          resend_api_key_encrypted?: string | null
          resend_status?: string | null
          smtp_host: string
          smtp_password_encrypted: string
          smtp_port?: number
          smtp_status?: string | null
          smtp_username: string
          test_email_sent_at?: string | null
          test_email_status?: string | null
          updated_at?: string
          use_default_supabase?: boolean
        }
        Update: {
          created_at?: string
          created_by?: string | null
          encryption_type?: string
          from_email?: string
          from_name?: string
          id?: string
          is_enabled?: boolean
          primary_provider?: string
          resend_api_key_encrypted?: string | null
          resend_status?: string | null
          smtp_host?: string
          smtp_password_encrypted?: string
          smtp_port?: number
          smtp_status?: string | null
          smtp_username?: string
          test_email_sent_at?: string | null
          test_email_status?: string | null
          updated_at?: string
          use_default_supabase?: boolean
        }
        Relationships: []
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        ComputedFields: never
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      statement_defaults_disputes: {
        Row: {
          action_required: string | null
          amount_overdue: number | null
          created_at: string
          days_overdue: number | null
          dispute_description: string | null
          id: string
          issue_type: string
          property_title: string
          statement_id: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          action_required?: string | null
          amount_overdue?: number | null
          created_at?: string
          days_overdue?: number | null
          dispute_description?: string | null
          id?: string
          issue_type: string
          property_title: string
          statement_id: string
          user_id: string
          user_name: string
        }
        Update: {
          action_required?: string | null
          amount_overdue?: number | null
          created_at?: string
          days_overdue?: number | null
          dispute_description?: string | null
          id?: string
          issue_type?: string
          property_title?: string
          statement_id?: string
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "statement_defaults_disputes_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "developer_monthly_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      statement_payment_items: {
        Row: {
          amount_paid: number
          buyer_name: string
          buyer_user_id: string
          commission_deducted: number
          contract_id: string
          contract_type: string
          created_at: string
          days_late: number | null
          id: string
          net_credited: number
          payment_date: string
          payment_status: string
          property_title: string
          statement_id: string
        }
        ComputedFields: never
        Insert: {
          amount_paid: number
          buyer_name: string
          buyer_user_id: string
          commission_deducted: number
          contract_id: string
          contract_type: string
          created_at?: string
          days_late?: number | null
          id?: string
          net_credited: number
          payment_date: string
          payment_status: string
          property_title: string
          statement_id: string
        }
        Update: {
          amount_paid?: number
          buyer_name?: string
          buyer_user_id?: string
          commission_deducted?: number
          contract_id?: string
          contract_type?: string
          created_at?: string
          days_late?: number | null
          id?: string
          net_credited?: number
          payment_date?: string
          payment_status?: string
          property_title?: string
          statement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "statement_payment_items_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "developer_monthly_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      statement_property_changes: {
        Row: {
          change_date: string
          change_type: string
          created_at: string
          id: string
          new_status: string | null
          previous_status: string | null
          property_id: string
          property_title: string
          revenue_impact: number | null
          statement_id: string
          trust_impact: string | null
        }
        ComputedFields: never
        Insert: {
          change_date: string
          change_type: string
          created_at?: string
          id?: string
          new_status?: string | null
          previous_status?: string | null
          property_id: string
          property_title: string
          revenue_impact?: number | null
          statement_id: string
          trust_impact?: string | null
        }
        Update: {
          change_date?: string
          change_type?: string
          created_at?: string
          id?: string
          new_status?: string | null
          previous_status?: string | null
          property_id?: string
          property_title?: string
          revenue_impact?: number | null
          statement_id?: string
          trust_impact?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "statement_property_changes_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "developer_monthly_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_notifications: {
        Row: {
          created_at: string
          days_before_expiry: number | null
          id: string
          is_sent: boolean | null
          notification_type: string
          sent_at: string | null
          subscription_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days_before_expiry?: number | null
          id?: string
          is_sent?: boolean | null
          notification_type: string
          sent_at?: string | null
          subscription_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_before_expiry?: number | null
          id?: string
          is_sent?: boolean | null
          notification_type?: string
          sent_at?: string | null
          subscription_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_notifications_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          currency: string
          duration_days: number
          extra_uploads: number | null
          features: Json | null
          id: string
          is_active: boolean | null
          plan_name: string
          plan_type: string
          price: number
          provider_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          duration_days?: number
          extra_uploads?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          plan_name: string
          plan_type: string
          price?: number
          provider_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          duration_days?: number
          extra_uploads?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          plan_name?: string
          plan_type?: string
          price?: number
          provider_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscription_tiers: {
        Row: {
          created_at: string
          description: string | null
          featured_listings: number | null
          features: Json | null
          id: string
          is_active: boolean | null
          is_unlimited_listings: boolean | null
          max_listings: number | null
          name: string
          price_monthly: number
          price_quarterly: number | null
          price_yearly: number | null
          role: string
          tier_level: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          featured_listings?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          is_unlimited_listings?: boolean | null
          max_listings?: number | null
          name: string
          price_monthly: number
          price_quarterly?: number | null
          price_yearly?: number | null
          role: string
          tier_level: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          featured_listings?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          is_unlimited_listings?: boolean | null
          max_listings?: number | null
          name?: string
          price_monthly?: number
          price_quarterly?: number | null
          price_yearly?: number | null
          role?: string
          tier_level?: string
          updated_at?: string
        }
        Relationships: []
      }
      system_notifications: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          priority: string | null
          read_at: string | null
          title: string
          type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          priority?: string | null
          read_at?: string | null
          title: string
          type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          priority?: string | null
          read_at?: string | null
          title?: string
          type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      transaction_otp_requests: {
        Row: {
          attempts: number | null
          created_at: string | null
          expires_at: string
          id: string
          is_used: boolean | null
          max_attempts: number | null
          metadata: Json | null
          otp_code: string
          transaction_amount: number | null
          transaction_reference: string
          transaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string | null
          expires_at: string
          id?: string
          is_used?: boolean | null
          max_attempts?: number | null
          metadata?: Json | null
          otp_code: string
          transaction_amount?: number | null
          transaction_reference: string
          transaction_type: string
          user_id: string
        }
        Update: {
          attempts?: number | null
          created_at?: string | null
          expires_at?: string
          id?: string
          is_used?: boolean | null
          max_attempts?: number | null
          metadata?: Json | null
          otp_code?: string
          transaction_amount?: number | null
          transaction_reference?: string
          transaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      transaction_otps: {
        Row: {
          attempts: number | null
          created_at: string
          escrow_transaction_id: string | null
          expires_at: string
          id: string
          is_used: boolean | null
          max_attempts: number | null
          otp_code: string
          otp_type: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          escrow_transaction_id?: string | null
          expires_at: string
          id?: string
          is_used?: boolean | null
          max_attempts?: number | null
          otp_code: string
          otp_type: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          escrow_transaction_id?: string | null
          expires_at?: string
          id?: string
          is_used?: boolean | null
          max_attempts?: number | null
          otp_code?: string
          otp_type?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transaction_otps_escrow_transaction_id_fkey"
            columns: ["escrow_transaction_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      transaction_receipts: {
        Row: {
          created_at: string
          email_sent_at: string | null
          escrow_transaction_id: string | null
          id: string
          pdf_url: string | null
          receipt_data: NonNullable<Json>
          receipt_number: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_sent_at?: string | null
          escrow_transaction_id?: string | null
          id?: string
          pdf_url?: string | null
          receipt_data: NonNullable<Json>
          receipt_number: string
        }
        Update: {
          created_at?: string
          email_sent_at?: string | null
          escrow_transaction_id?: string | null
          id?: string
          pdf_url?: string | null
          receipt_data?: NonNullable<Json>
          receipt_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaction_receipts_escrow_transaction_id_fkey"
            columns: ["escrow_transaction_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      trusted_devices: {
        Row: {
          browser_info: Json | null
          created_at: string | null
          device_id: string
          device_name: string
          first_login_at: string | null
          id: string
          ip_address: unknown
          is_active: boolean | null
          is_trusted: boolean | null
          last_login_at: string | null
          location: string | null
          login_count: number | null
          updated_at: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser_info?: Json | null
          created_at?: string | null
          device_id: string
          device_name: string
          first_login_at?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          is_trusted?: boolean | null
          last_login_at?: string | null
          location?: string | null
          login_count?: number | null
          updated_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          browser_info?: Json | null
          created_at?: string | null
          device_id?: string
          device_name?: string
          first_login_at?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          is_trusted?: boolean | null
          last_login_at?: string | null
          location?: string | null
          login_count?: number | null
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_addon_subscriptions: {
        Row: {
          addon_id: string
          auto_renewal: boolean | null
          created_at: string | null
          expires_at: string | null
          id: string
          monthly_amount: number
          payment_reference: string | null
          started_at: string | null
          status: string
          updated_at: string | null
          user_id: string
          user_type: string
        }
        ComputedFields: never
        Insert: {
          addon_id: string
          auto_renewal?: boolean | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          monthly_amount: number
          payment_reference?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string | null
          user_id: string
          user_type: string
        }
        Update: {
          addon_id?: string
          auto_renewal?: boolean | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          monthly_amount?: number
          payment_reference?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
          user_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_addon_subscriptions_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "addon_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      user_documents: {
        Row: {
          api_verification_status: string | null
          created_at: string
          document_type: string
          extracted_data: Json | null
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          is_required_for_signup: boolean | null
          kyc_tier_purpose:
            | Database["public"]["Enums"]["kyc_verification_tier"]
            | null
          updated_at: string
          upload_status: string
          user_id: string
          verification_notes: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          api_verification_status?: string | null
          created_at?: string
          document_type: string
          extracted_data?: Json | null
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          is_required_for_signup?: boolean | null
          kyc_tier_purpose?:
            | Database["public"]["Enums"]["kyc_verification_tier"]
            | null
          updated_at?: string
          upload_status?: string
          user_id: string
          verification_notes?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          api_verification_status?: string | null
          created_at?: string
          document_type?: string
          extracted_data?: Json | null
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          is_required_for_signup?: boolean | null
          kyc_tier_purpose?:
            | Database["public"]["Enums"]["kyc_verification_tier"]
            | null
          updated_at?: string
          upload_status?: string
          user_id?: string
          verification_notes?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          created_at: string
          id: string
          property_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          property_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          property_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_insurance_policies: {
        Row: {
          auto_renewal: boolean | null
          bundle_id: string | null
          coverage_amount: number
          created_at: string
          daily_premium: number | null
          deductible_amount: number
          grace_period_days: number | null
          id: string
          next_payment_date: string | null
          payment_frequency: string | null
          plan_id: string
          policy_document_url: string | null
          policy_end_date: string
          policy_number: string
          policy_start_date: string
          premium_amount: number
          property_address: string
          property_size_sqft: number | null
          property_type: string
          property_value: number | null
          provider_id: string
          referral_code: string | null
          status: string
          updated_at: string
          user_id: string
          weekly_premium: number | null
        }
        ComputedFields: never
        Insert: {
          auto_renewal?: boolean | null
          bundle_id?: string | null
          coverage_amount: number
          created_at?: string
          daily_premium?: number | null
          deductible_amount: number
          grace_period_days?: number | null
          id?: string
          next_payment_date?: string | null
          payment_frequency?: string | null
          plan_id: string
          policy_document_url?: string | null
          policy_end_date: string
          policy_number?: string
          policy_start_date: string
          premium_amount: number
          property_address: string
          property_size_sqft?: number | null
          property_type: string
          property_value?: number | null
          provider_id: string
          referral_code?: string | null
          status?: string
          updated_at?: string
          user_id: string
          weekly_premium?: number | null
        }
        Update: {
          auto_renewal?: boolean | null
          bundle_id?: string | null
          coverage_amount?: number
          created_at?: string
          daily_premium?: number | null
          deductible_amount?: number
          grace_period_days?: number | null
          id?: string
          next_payment_date?: string | null
          payment_frequency?: string | null
          plan_id?: string
          policy_document_url?: string | null
          policy_end_date?: string
          policy_number?: string
          policy_start_date?: string
          premium_amount?: number
          property_address?: string
          property_size_sqft?: number | null
          property_type?: string
          property_value?: number | null
          provider_id?: string
          referral_code?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          weekly_premium?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_insurance_policies_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "insurance_bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_insurance_policies_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "insurance_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_insurance_policies_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "insurance_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_insurance_policies_referral_code_fkey"
            columns: ["referral_code"]
            isOneToOne: false
            referencedRelation: "insurance_referrals"
            referencedColumns: ["referral_code"]
          },
        ]
      }
      user_legal_notification_preferences: {
        Row: {
          created_at: string
          document_expiry_enabled: boolean | null
          email_enabled: boolean | null
          id: string
          in_app_enabled: boolean | null
          preferred_email: string | null
          preferred_phone: string | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          reminder_days_before_expiry: number | null
          service_updates_enabled: boolean | null
          sms_enabled: boolean | null
          timezone: string | null
          transaction_alerts_enabled: boolean | null
          updated_at: string
          user_id: string
          verification_nudges_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_expiry_enabled?: boolean | null
          email_enabled?: boolean | null
          id?: string
          in_app_enabled?: boolean | null
          preferred_email?: string | null
          preferred_phone?: string | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          reminder_days_before_expiry?: number | null
          service_updates_enabled?: boolean | null
          sms_enabled?: boolean | null
          timezone?: string | null
          transaction_alerts_enabled?: boolean | null
          updated_at?: string
          user_id: string
          verification_nudges_enabled?: boolean | null
        }
        Update: {
          created_at?: string
          document_expiry_enabled?: boolean | null
          email_enabled?: boolean | null
          id?: string
          in_app_enabled?: boolean | null
          preferred_email?: string | null
          preferred_phone?: string | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          reminder_days_before_expiry?: number | null
          service_updates_enabled?: boolean | null
          sms_enabled?: boolean | null
          timezone?: string | null
          transaction_alerts_enabled?: boolean | null
          updated_at?: string
          user_id?: string
          verification_nudges_enabled?: boolean | null
        }
        Relationships: []
      }
      user_location_preferences: {
        Row: {
          auto_detect_location: boolean | null
          created_at: string | null
          default_radius: number | null
          id: string
          location_notifications: boolean | null
          saved_location_lat: number | null
          saved_location_lng: number | null
          saved_location_name: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_detect_location?: boolean | null
          created_at?: string | null
          default_radius?: number | null
          id?: string
          location_notifications?: boolean | null
          saved_location_lat?: number | null
          saved_location_lng?: number | null
          saved_location_name?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          auto_detect_location?: boolean | null
          created_at?: string | null
          default_radius?: number | null
          id?: string
          location_notifications?: boolean | null
          saved_location_lat?: number | null
          saved_location_lng?: number | null
          saved_location_name?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_loyalty_profiles: {
        Row: {
          created_at: string
          current_points_balance: number | null
          current_tier: Database["public"]["Enums"]["loyalty_tier"] | null
          id: string
          next_tier_points_needed: number | null
          referral_code: string | null
          referred_by_user_id: string | null
          tier_achieved_at: string | null
          total_points_earned: number | null
          total_points_redeemed: number | null
          total_referrals: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_points_balance?: number | null
          current_tier?: Database["public"]["Enums"]["loyalty_tier"] | null
          id?: string
          next_tier_points_needed?: number | null
          referral_code?: string | null
          referred_by_user_id?: string | null
          tier_achieved_at?: string | null
          total_points_earned?: number | null
          total_points_redeemed?: number | null
          total_referrals?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_points_balance?: number | null
          current_tier?: Database["public"]["Enums"]["loyalty_tier"] | null
          id?: string
          next_tier_points_needed?: number | null
          referral_code?: string | null
          referred_by_user_id?: string | null
          tier_achieved_at?: string | null
          total_points_earned?: number | null
          total_points_redeemed?: number | null
          total_referrals?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_payment_methods: {
        Row: {
          account_number_masked: string | null
          bank_name: string | null
          card_brand: string | null
          created_at: string
          exp_month: number | null
          exp_year: number | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          last_four: string | null
          method_type: string
          provider: string
          provider_authorization_code: string | null
          provider_customer_code: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_number_masked?: string | null
          bank_name?: string | null
          card_brand?: string | null
          created_at?: string
          exp_month?: number | null
          exp_year?: number | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          last_four?: string | null
          method_type: string
          provider: string
          provider_authorization_code?: string | null
          provider_customer_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_number_masked?: string | null
          bank_name?: string | null
          card_brand?: string | null
          created_at?: string
          exp_month?: number | null
          exp_year?: number | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          last_four?: string | null
          method_type?: string
          provider?: string
          provider_authorization_code?: string | null
          provider_customer_code?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          amenities: string[] | null
          bathrooms: number | null
          bedrooms: number | null
          commute_preferences: Json | null
          created_at: string
          family_size: number | null
          id: string
          income_range: string | null
          lifestyle_tags: string[] | null
          max_price: number | null
          min_price: number | null
          preferred_locations: string[] | null
          property_types: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          commute_preferences?: Json | null
          created_at?: string
          family_size?: number | null
          id?: string
          income_range?: string | null
          lifestyle_tags?: string[] | null
          max_price?: number | null
          min_price?: number | null
          preferred_locations?: string[] | null
          property_types?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          commute_preferences?: Json | null
          created_at?: string
          family_size?: number | null
          id?: string
          income_range?: string | null
          lifestyle_tags?: string[] | null
          max_price?: number | null
          min_price?: number | null
          preferred_locations?: string[] | null
          property_types?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_presence: {
        Row: {
          created_at: string
          device_type: string | null
          id: string
          last_seen: string
          location_info: Json | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string | null
          id?: string
          last_seen?: string
          location_info?: Json | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_type?: string | null
          id?: string
          last_seen?: string
          location_info?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_property_views: {
        Row: {
          created_at: string | null
          id: string
          property_id: string
          user_id: string
          view_duration_seconds: number | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          property_id: string
          user_id: string
          view_duration_seconds?: number | null
          viewed_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          property_id?: string
          user_id?: string
          view_duration_seconds?: number | null
          viewed_at?: string | null
        }
        Relationships: []
      }
      user_recommendation_preferences: {
        Row: {
          budget_alerts: boolean | null
          created_at: string | null
          email_notifications: boolean | null
          excluded_property_types: string[] | null
          id: string
          location_preferences: string[] | null
          max_recommendation_price: number | null
          min_recommendation_price: number | null
          preferred_bedrooms: number[] | null
          push_notifications: boolean | null
          updated_at: string | null
          user_id: string
          weekly_digest: boolean | null
        }
        ComputedFields: never
        Insert: {
          budget_alerts?: boolean | null
          created_at?: string | null
          email_notifications?: boolean | null
          excluded_property_types?: string[] | null
          id?: string
          location_preferences?: string[] | null
          max_recommendation_price?: number | null
          min_recommendation_price?: number | null
          preferred_bedrooms?: number[] | null
          push_notifications?: boolean | null
          updated_at?: string | null
          user_id: string
          weekly_digest?: boolean | null
        }
        Update: {
          budget_alerts?: boolean | null
          created_at?: string | null
          email_notifications?: boolean | null
          excluded_property_types?: string[] | null
          id?: string
          location_preferences?: string[] | null
          max_recommendation_price?: number | null
          min_recommendation_price?: number | null
          preferred_bedrooms?: number[] | null
          push_notifications?: boolean | null
          updated_at?: string | null
          user_id?: string
          weekly_digest?: boolean | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_search_history: {
        Row: {
          bathrooms: number | null
          bedrooms: number | null
          clicked_properties: string[] | null
          created_at: string | null
          filters_applied: Json | null
          id: string
          location_searched: string | null
          max_price: number | null
          min_price: number | null
          property_type: string | null
          results_count: number | null
          search_query: string | null
          searched_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bathrooms?: number | null
          bedrooms?: number | null
          clicked_properties?: string[] | null
          created_at?: string | null
          filters_applied?: Json | null
          id?: string
          location_searched?: string | null
          max_price?: number | null
          min_price?: number | null
          property_type?: string | null
          results_count?: number | null
          search_query?: string | null
          searched_at?: string | null
          user_id: string
        }
        Update: {
          bathrooms?: number | null
          bedrooms?: number | null
          clicked_properties?: string[] | null
          created_at?: string | null
          filters_applied?: Json | null
          id?: string
          location_searched?: string | null
          max_price?: number | null
          min_price?: number | null
          property_type?: string | null
          results_count?: number | null
          search_query?: string | null
          searched_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          last_accessed_at: string | null
          session_token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          last_accessed_at?: string | null
          session_token: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          last_accessed_at?: string | null
          session_token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          amount_paid: number
          auto_renew: boolean | null
          billing_cycle: string
          created_at: string
          currency: string | null
          expires_at: string
          id: string
          payment_reference: string | null
          started_at: string
          status: string
          tier_id: string
          updated_at: string
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid: number
          auto_renew?: boolean | null
          billing_cycle?: string
          created_at?: string
          currency?: string | null
          expires_at: string
          id?: string
          payment_reference?: string | null
          started_at?: string
          status?: string
          tier_id: string
          updated_at?: string
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          amount_paid?: number
          auto_renew?: boolean | null
          billing_cycle?: string
          created_at?: string
          currency?: string | null
          expires_at?: string
          id?: string
          payment_reference?: string | null
          started_at?: string
          status?: string
          tier_id?: string
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "subscription_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_verification_status: {
        Row: {
          admin_notes: string | null
          api_verification_attempts: number | null
          auto_verification_enabled: boolean | null
          cac_verification_result: Json | null
          cac_verification_status: string | null
          created_at: string
          documents_submitted_at: string | null
          id: string
          id_verification_result: Json | null
          id_verification_status: string | null
          last_api_verification_at: string | null
          notification_sent: boolean | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          user_id: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          api_verification_attempts?: number | null
          auto_verification_enabled?: boolean | null
          cac_verification_result?: Json | null
          cac_verification_status?: string | null
          created_at?: string
          documents_submitted_at?: string | null
          id?: string
          id_verification_result?: Json | null
          id_verification_status?: string | null
          last_api_verification_at?: string | null
          notification_sent?: boolean | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string
        }
        Update: {
          admin_notes?: string | null
          api_verification_attempts?: number | null
          auto_verification_enabled?: boolean | null
          cac_verification_result?: Json | null
          cac_verification_status?: string | null
          created_at?: string
          documents_submitted_at?: string | null
          id?: string
          id_verification_result?: Json | null
          id_verification_status?: string | null
          last_api_verification_at?: string | null
          notification_sent?: boolean | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_verification_status_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_verifications: {
        Row: {
          created_at: string
          document_urls: string[] | null
          expires_at: string | null
          id: string
          status: string
          updated_at: string
          user_id: string
          verification_data: Json | null
          verification_type: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_urls?: string[] | null
          expires_at?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id: string
          verification_data?: Json | null
          verification_type: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          document_urls?: string[] | null
          expires_at?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
          verification_data?: Json | null
          verification_type?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      user_wallets: {
        Row: {
          available_balance: number
          created_at: string
          currency: string
          escrow_balance: number
          id: string
          pin_enabled: boolean | null
          pin_hash: string | null
          total_balance: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available_balance?: number
          created_at?: string
          currency?: string
          escrow_balance?: number
          id?: string
          pin_enabled?: boolean | null
          pin_hash?: string | null
          total_balance?: never
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance?: number
          created_at?: string
          currency?: string
          escrow_balance?: number
          id?: string
          pin_enabled?: boolean | null
          pin_hash?: string | null
          total_balance?: never
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          additional_info: Json | null
          business_type: string | null
          company_name: string | null
          created_at: string | null
          email: string
          fleet_size: number | null
          government_id_number: string | null
          id: string
          invite_code: string | null
          is_active: boolean | null
          is_company_verified: boolean | null
          is_verified: boolean | null
          kyc_tier: Database["public"]["Enums"]["kyc_tier"]
          kyc_tier_change_reason: string | null
          kyc_tier_updated_at: string | null
          kyc_tier_updated_by: string | null
          name: string
          nin_number: string | null
          office_address: string | null
          password_hash: string
          phone: string | null
          preferred_location: string | null
          registration_number: string | null
          requires_documents: boolean | null
          role: string
          tin_number: string | null
          updated_at: string | null
          vehicle_types: string[] | null
          verification_status: string | null
        }
        ComputedFields: never
        Insert: {
          additional_info?: Json | null
          business_type?: string | null
          company_name?: string | null
          created_at?: string | null
          email: string
          fleet_size?: number | null
          government_id_number?: string | null
          id?: string
          invite_code?: string | null
          is_active?: boolean | null
          is_company_verified?: boolean | null
          is_verified?: boolean | null
          kyc_tier?: Database["public"]["Enums"]["kyc_tier"]
          kyc_tier_change_reason?: string | null
          kyc_tier_updated_at?: string | null
          kyc_tier_updated_by?: string | null
          name: string
          nin_number?: string | null
          office_address?: string | null
          password_hash: string
          phone?: string | null
          preferred_location?: string | null
          registration_number?: string | null
          requires_documents?: boolean | null
          role?: string
          tin_number?: string | null
          updated_at?: string | null
          vehicle_types?: string[] | null
          verification_status?: string | null
        }
        Update: {
          additional_info?: Json | null
          business_type?: string | null
          company_name?: string | null
          created_at?: string | null
          email?: string
          fleet_size?: number | null
          government_id_number?: string | null
          id?: string
          invite_code?: string | null
          is_active?: boolean | null
          is_company_verified?: boolean | null
          is_verified?: boolean | null
          kyc_tier?: Database["public"]["Enums"]["kyc_tier"]
          kyc_tier_change_reason?: string | null
          kyc_tier_updated_at?: string | null
          kyc_tier_updated_by?: string | null
          name?: string
          nin_number?: string | null
          office_address?: string | null
          password_hash?: string
          phone?: string | null
          preferred_location?: string | null
          registration_number?: string | null
          requires_documents?: boolean | null
          role?: string
          tin_number?: string | null
          updated_at?: string | null
          vehicle_types?: string[] | null
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_kyc_tier_updated_by_fkey"
            columns: ["kyc_tier_updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      utilities_provider_settings: {
        Row: {
          active_provider: string
          auto_failover: boolean | null
          created_at: string | null
          id: string
          payscribe_enabled: boolean | null
          updated_at: string | null
          vtpass_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          active_provider?: string
          auto_failover?: boolean | null
          created_at?: string | null
          id?: string
          payscribe_enabled?: boolean | null
          updated_at?: string | null
          vtpass_enabled?: boolean | null
        }
        Update: {
          active_provider?: string
          auto_failover?: boolean | null
          created_at?: string | null
          id?: string
          payscribe_enabled?: boolean | null
          updated_at?: string | null
          vtpass_enabled?: boolean | null
        }
        Relationships: []
      }
      utility_accounts: {
        Row: {
          account_name: string | null
          account_number: string
          created_at: string
          id: string
          is_active: boolean | null
          provider_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_name?: string | null
          account_number: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          provider_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_name?: string | null
          account_number?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          provider_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "utility_accounts_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "utility_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      utility_bills: {
        Row: {
          account_id: string
          amount: number
          bill_period_end: string | null
          bill_period_start: string | null
          bill_reference: string
          created_at: string
          due_date: string
          id: string
          provider_id: string
          service_fee: number | null
          status: string
          total_amount: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          bill_period_end?: string | null
          bill_period_start?: string | null
          bill_reference: string
          created_at?: string
          due_date: string
          id?: string
          provider_id: string
          service_fee?: number | null
          status?: string
          total_amount: number
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          bill_period_end?: string | null
          bill_period_start?: string | null
          bill_reference?: string
          created_at?: string
          due_date?: string
          id?: string
          provider_id?: string
          service_fee?: number | null
          status?: string
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "utility_bills_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "utility_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "utility_bills_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "utility_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      utility_payments: {
        Row: {
          account_id: string
          amount: number
          bill_id: string | null
          created_at: string
          id: string
          payment_method: string
          payment_reference: string
          payment_status: string
          provider_id: string
          provider_response: Json | null
          receipt_url: string | null
          service_fee: number | null
          total_amount: number
          updated_at: string
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          bill_id?: string | null
          created_at?: string
          id?: string
          payment_method: string
          payment_reference?: string
          payment_status?: string
          provider_id: string
          provider_response?: Json | null
          receipt_url?: string | null
          service_fee?: number | null
          total_amount: number
          updated_at?: string
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          account_id?: string
          amount?: number
          bill_id?: string | null
          created_at?: string
          id?: string
          payment_method?: string
          payment_reference?: string
          payment_status?: string
          provider_id?: string
          provider_response?: Json | null
          receipt_url?: string | null
          service_fee?: number | null
          total_amount?: number
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "utility_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "utility_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "utility_payments_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "utility_bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "utility_payments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "utility_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      utility_providers: {
        Row: {
          api_endpoint: string | null
          api_key_required: boolean | null
          category: string
          created_at: string
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          service_category: string | null
          service_fee_percentage: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_endpoint?: string | null
          api_key_required?: boolean | null
          category: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          service_category?: string | null
          service_fee_percentage?: number | null
          updated_at?: string
        }
        Update: {
          api_endpoint?: string | null
          api_key_required?: boolean | null
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          service_category?: string | null
          service_fee_percentage?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      utility_recurring_payments: {
        Row: {
          account_id: string
          amount: number | null
          auto_amount_detection: boolean | null
          created_at: string
          frequency: string
          id: string
          is_active: boolean | null
          last_payment_date: string | null
          next_payment_date: string | null
          payment_method: string
          provider_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount?: number | null
          auto_amount_detection?: boolean | null
          created_at?: string
          frequency: string
          id?: string
          is_active?: boolean | null
          last_payment_date?: string | null
          next_payment_date?: string | null
          payment_method: string
          provider_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number | null
          auto_amount_detection?: boolean | null
          created_at?: string
          frequency?: string
          id?: string
          is_active?: boolean | null
          last_payment_date?: string | null
          next_payment_date?: string | null
          payment_method?: string
          provider_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "utility_recurring_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "utility_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "utility_recurring_payments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "utility_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      utility_service_categories: {
        Row: {
          category_code: string
          category_name: string
          created_at: string | null
          description: string | null
          icon_name: string | null
          id: string
          is_active: boolean | null
          sort_order: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category_code: string
          category_name: string
          created_at?: string | null
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          category_code?: string
          category_name?: string
          created_at?: string | null
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      utility_service_providers: {
        Row: {
          category: string
          created_at: string
          id: string
          is_active: boolean | null
          logo_url: string | null
          maximum_amount: number | null
          minimum_amount: number | null
          name: string
          provider_type: string
          service_id: string
          supports_lookup: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          maximum_amount?: number | null
          minimum_amount?: number | null
          name: string
          provider_type: string
          service_id: string
          supports_lookup?: boolean | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          maximum_amount?: number | null
          minimum_amount?: number | null
          name?: string
          provider_type?: string
          service_id?: string
          supports_lookup?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          base_price: number
          capacity_volume_cbm: number
          capacity_weight_kg: number
          created_at: string
          features: string[] | null
          fuel_surcharge: number | null
          id: string
          images: string[] | null
          insurance_valid_until: string | null
          is_available: boolean | null
          license_plate: string
          make_model: string
          price_per_km: number
          provider_id: string
          updated_at: string
          vehicle_type: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          base_price: number
          capacity_volume_cbm: number
          capacity_weight_kg: number
          created_at?: string
          features?: string[] | null
          fuel_surcharge?: number | null
          id?: string
          images?: string[] | null
          insurance_valid_until?: string | null
          is_available?: boolean | null
          license_plate: string
          make_model: string
          price_per_km: number
          provider_id: string
          updated_at?: string
          vehicle_type: string
          year?: number | null
        }
        Update: {
          base_price?: number
          capacity_volume_cbm?: number
          capacity_weight_kg?: number
          created_at?: string
          features?: string[] | null
          fuel_surcharge?: number | null
          id?: string
          images?: string[] | null
          insurance_valid_until?: string | null
          is_available?: boolean | null
          license_plate?: string
          make_model?: string
          price_per_km?: number
          provider_id?: string
          updated_at?: string
          vehicle_type?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "logistics_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_admin_actions: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string
          id: string
          metadata: Json | null
          new_value: string | null
          notes: string | null
          previous_value: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          new_value?: string | null
          notes?: string | null
          previous_value?: string | null
          vendor_id: string
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          new_value?: string | null
          notes?: string | null
          previous_value?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_admin_actions_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_analytics_summary: {
        Row: {
          active_vendors: number | null
          created_at: string
          date: string
          id: string
          pending_vendors: number | null
          suspended_vendors: number | null
          tier_1_count: number | null
          tier_2_count: number | null
          tier_3_count: number | null
          total_products: number | null
          total_revenue: number | null
          total_vendors: number | null
        }
        ComputedFields: never
        Insert: {
          active_vendors?: number | null
          created_at?: string
          date?: string
          id?: string
          pending_vendors?: number | null
          suspended_vendors?: number | null
          tier_1_count?: number | null
          tier_2_count?: number | null
          tier_3_count?: number | null
          total_products?: number | null
          total_revenue?: number | null
          total_vendors?: number | null
        }
        Update: {
          active_vendors?: number | null
          created_at?: string
          date?: string
          id?: string
          pending_vendors?: number | null
          suspended_vendors?: number | null
          tier_1_count?: number | null
          tier_2_count?: number | null
          tier_3_count?: number | null
          total_products?: number | null
          total_revenue?: number | null
          total_vendors?: number | null
        }
        Relationships: []
      }
      vendor_customers: {
        Row: {
          created_at: string | null
          customer_email: string | null
          customer_id: string
          customer_name: string | null
          customer_phone: string | null
          customer_type: string | null
          id: string
          last_order_date: string | null
          notes: string | null
          total_orders: number | null
          total_spent: number | null
          updated_at: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_email?: string | null
          customer_id: string
          customer_name?: string | null
          customer_phone?: string | null
          customer_type?: string | null
          id?: string
          last_order_date?: string | null
          notes?: string | null
          total_orders?: number | null
          total_spent?: number | null
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          created_at?: string | null
          customer_email?: string | null
          customer_id?: string
          customer_name?: string | null
          customer_phone?: string | null
          customer_type?: string | null
          id?: string
          last_order_date?: string | null
          notes?: string | null
          total_orders?: number | null
          total_spent?: number | null
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_customers_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_disputes: {
        Row: {
          admin_notes: string | null
          buyer_evidence: Json | null
          buyer_id: string
          created_at: string | null
          description: string
          dispute_type: string
          id: string
          order_id: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
          title: string
          updated_at: string | null
          vendor_evidence: Json | null
          vendor_id: string
          vendor_response: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          buyer_evidence?: Json | null
          buyer_id: string
          created_at?: string | null
          description: string
          dispute_type: string
          id?: string
          order_id: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
          vendor_evidence?: Json | null
          vendor_id: string
          vendor_response?: string | null
        }
        Update: {
          admin_notes?: string | null
          buyer_evidence?: Json | null
          buyer_id?: string
          created_at?: string | null
          description?: string
          dispute_type?: string
          id?: string
          order_id?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
          vendor_evidence?: Json | null
          vendor_id?: string
          vendor_response?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_disputes_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_documents: {
        Row: {
          created_at: string
          document_name: string
          document_type: string
          document_url: string
          file_size: number | null
          id: string
          mime_type: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          vendor_id: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_name: string
          document_type: string
          document_url: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          vendor_id: string
          verification_status?: string
        }
        Update: {
          created_at?: string
          document_name?: string
          document_type?: string
          document_url?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          vendor_id?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_documents_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_earnings: {
        Row: {
          available_at: string | null
          booking_id: string | null
          commission_amount: number
          commission_rate: number
          created_at: string
          gross_amount: number
          id: string
          net_amount: number
          order_id: string | null
          status: string
          vendor_id: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          available_at?: string | null
          booking_id?: string | null
          commission_amount: number
          commission_rate: number
          created_at?: string
          gross_amount: number
          id?: string
          net_amount: number
          order_id?: string | null
          status?: string
          vendor_id: string
          withdrawn_at?: string | null
        }
        Update: {
          available_at?: string | null
          booking_id?: string | null
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          gross_amount?: number
          id?: string
          net_amount?: number
          order_id?: string | null
          status?: string
          vendor_id?: string
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      vendor_email_logs: {
        Row: {
          created_at: string | null
          email_status: string
          email_type: string
          id: string
          provider_response: Json | null
          recipient_email: string
          sent_at: string | null
          updated_at: string | null
          vendor_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email_status?: string
          email_type: string
          id?: string
          provider_response?: Json | null
          recipient_email: string
          sent_at?: string | null
          updated_at?: string | null
          vendor_user_id: string
        }
        Update: {
          created_at?: string | null
          email_status?: string
          email_type?: string
          id?: string
          provider_response?: Json | null
          recipient_email?: string
          sent_at?: string | null
          updated_at?: string | null
          vendor_user_id?: string
        }
        Relationships: []
      }
      vendor_promotions: {
        Row: {
          applicable_products: string[] | null
          created_at: string | null
          description: string | null
          discount_amount: number | null
          discount_percentage: number | null
          end_date: string | null
          id: string
          is_active: boolean | null
          promotion_type: string
          start_date: string | null
          title: string
          updated_at: string | null
          usage_count: number | null
          usage_limit: number | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          applicable_products?: string[] | null
          created_at?: string | null
          description?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          promotion_type: string
          start_date?: string | null
          title: string
          updated_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          vendor_id: string
        }
        Update: {
          applicable_products?: string[] | null
          created_at?: string | null
          description?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          promotion_type?: string
          start_date?: string | null
          title?: string
          updated_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_promotions_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_reviews: {
        Row: {
          comment: string | null
          communication_rating: number | null
          created_at: string | null
          delivery_rating: number | null
          helpful_votes: number | null
          id: string
          is_approved: boolean | null
          is_verified_purchase: boolean | null
          order_id: string | null
          rating: number
          review_text: string | null
          review_title: string | null
          reviewer_id: string
          service_quality_rating: number | null
          updated_at: string | null
          vendor_id: string
          vendor_reply: string | null
          vendor_reply_date: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          communication_rating?: number | null
          created_at?: string | null
          delivery_rating?: number | null
          helpful_votes?: number | null
          id?: string
          is_approved?: boolean | null
          is_verified_purchase?: boolean | null
          order_id?: string | null
          rating: number
          review_text?: string | null
          review_title?: string | null
          reviewer_id: string
          service_quality_rating?: number | null
          updated_at?: string | null
          vendor_id: string
          vendor_reply?: string | null
          vendor_reply_date?: string | null
        }
        Update: {
          comment?: string | null
          communication_rating?: number | null
          created_at?: string | null
          delivery_rating?: number | null
          helpful_votes?: number | null
          id?: string
          is_approved?: boolean | null
          is_verified_purchase?: boolean | null
          order_id?: string | null
          rating?: number
          review_text?: string | null
          review_title?: string | null
          reviewer_id?: string
          service_quality_rating?: number | null
          updated_at?: string | null
          vendor_id?: string
          vendor_reply?: string | null
          vendor_reply_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_reviews_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_signups: {
        Row: {
          business_name: string
          business_permit_url: string | null
          business_type: string
          cac_document_url: string | null
          created_at: string
          government_id_number: string
          government_id_type: string
          id: string
          tier: string
          updated_at: string
          user_id: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          business_name: string
          business_permit_url?: string | null
          business_type: string
          cac_document_url?: string | null
          created_at?: string
          government_id_number: string
          government_id_type: string
          id?: string
          tier?: string
          updated_at?: string
          user_id?: string | null
          verification_status?: string
        }
        Update: {
          business_name?: string
          business_permit_url?: string | null
          business_type?: string
          cac_document_url?: string | null
          created_at?: string
          government_id_number?: string
          government_id_type?: string
          id?: string
          tier?: string
          updated_at?: string
          user_id?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      vendor_stock_alerts: {
        Row: {
          alert_threshold: number
          created_at: string | null
          id: string
          is_active: boolean | null
          last_alerted_at: string | null
          product_id: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          alert_threshold?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_alerted_at?: string | null
          product_id: string
          vendor_id: string
        }
        Update: {
          alert_threshold?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_alerted_at?: string | null
          product_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_stock_alerts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_stock_alerts_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_subscriptions: {
        Row: {
          auto_renewal_enabled: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          monthly_amount: number
          next_billing_date: string | null
          status: string
          subscription_tier: string
          updated_at: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          status?: string
          subscription_tier?: string
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          auto_renewal_enabled?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          monthly_amount?: number
          next_billing_date?: string | null
          status?: string
          subscription_tier?: string
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: []
      }
      vendor_tier_upgrade_notifications: {
        Row: {
          created_at: string
          email_sent: boolean | null
          id: string
          message: string
          notification_type: string
          push_sent: boolean | null
          sms_sent: boolean | null
          upgrade_request_id: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_sent?: boolean | null
          id?: string
          message: string
          notification_type: string
          push_sent?: boolean | null
          sms_sent?: boolean | null
          upgrade_request_id: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          email_sent?: boolean | null
          id?: string
          message?: string
          notification_type?: string
          push_sent?: boolean | null
          sms_sent?: boolean | null
          upgrade_request_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_tier_upgrade_notifications_upgrade_request_id_fkey"
            columns: ["upgrade_request_id"]
            isOneToOne: false
            referencedRelation: "vendor_tier_upgrade_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_tier_upgrade_notifications_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_tier_upgrade_requests: {
        Row: {
          admin_notes: string | null
          created_at: string
          current_tier: Database["public"]["Enums"]["vendor_tier"]
          documents_uploaded: Json | null
          id: string
          payment_amount: number | null
          payment_reference: string | null
          payment_status: string | null
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_tier: Database["public"]["Enums"]["vendor_tier"]
          status: string
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          current_tier: Database["public"]["Enums"]["vendor_tier"]
          documents_uploaded?: Json | null
          id?: string
          payment_amount?: number | null
          payment_reference?: string | null
          payment_status?: string | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_tier: Database["public"]["Enums"]["vendor_tier"]
          status?: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          current_tier?: Database["public"]["Enums"]["vendor_tier"]
          documents_uploaded?: Json | null
          id?: string
          payment_amount?: number | null
          payment_reference?: string | null
          payment_status?: string | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_tier?: Database["public"]["Enums"]["vendor_tier"]
          status?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_tier_upgrade_requests_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_welcome_emails: {
        Row: {
          created_at: string
          email: string
          email_status: string
          id: string
          sent_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          email_status?: string
          id?: string
          sent_at?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          email?: string
          email_status?: string
          id?: string
          sent_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_welcome_emails_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          about_vendor: string | null
          address: string
          business_address: string | null
          business_category: string | null
          business_name: string
          business_permit_url: string | null
          business_registration: string | null
          business_type: string
          cac_certificate_url: string | null
          commission_rate: number | null
          completed_transactions: number | null
          contact_person: string
          contact_phone: string | null
          created_at: string
          current_upload_count: number | null
          description: string | null
          email: string
          featured_until: string | null
          fulfillment_rate: number | null
          government_id_number: string | null
          government_id_type: string | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          last_upload_reset: string | null
          logo_url: string | null
          performance_score: number | null
          phone: string
          product_limit: number | null
          rating: number | null
          return_policy: string | null
          shipping_policy: string | null
          store_address: string | null
          storefront_banner: string | null
          subscription_tier: string | null
          tier: Database["public"]["Enums"]["vendor_tier"] | null
          tier_updated_at: string | null
          tier_upgraded_at: string | null
          total_orders: number | null
          total_reviews: number | null
          total_sales: number | null
          trust_score: number | null
          updated_at: string
          user_id: string
          username: string | null
          verification_documents: Json | null
        }
        ComputedFields: never
        Insert: {
          about_vendor?: string | null
          address?: string
          business_address?: string | null
          business_category?: string | null
          business_name: string
          business_permit_url?: string | null
          business_registration?: string | null
          business_type: string
          cac_certificate_url?: string | null
          commission_rate?: number | null
          completed_transactions?: number | null
          contact_person: string
          contact_phone?: string | null
          created_at?: string
          current_upload_count?: number | null
          description?: string | null
          email: string
          featured_until?: string | null
          fulfillment_rate?: number | null
          government_id_number?: string | null
          government_id_type?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_upload_reset?: string | null
          logo_url?: string | null
          performance_score?: number | null
          phone?: string
          product_limit?: number | null
          rating?: number | null
          return_policy?: string | null
          shipping_policy?: string | null
          store_address?: string | null
          storefront_banner?: string | null
          subscription_tier?: string | null
          tier?: Database["public"]["Enums"]["vendor_tier"] | null
          tier_updated_at?: string | null
          tier_upgraded_at?: string | null
          total_orders?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id: string
          username?: string | null
          verification_documents?: Json | null
        }
        Update: {
          about_vendor?: string | null
          address?: string
          business_address?: string | null
          business_category?: string | null
          business_name?: string
          business_permit_url?: string | null
          business_registration?: string | null
          business_type?: string
          cac_certificate_url?: string | null
          commission_rate?: number | null
          completed_transactions?: number | null
          contact_person?: string
          contact_phone?: string | null
          created_at?: string
          current_upload_count?: number | null
          description?: string | null
          email?: string
          featured_until?: string | null
          fulfillment_rate?: number | null
          government_id_number?: string | null
          government_id_type?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_upload_reset?: string | null
          logo_url?: string | null
          performance_score?: number | null
          phone?: string
          product_limit?: number | null
          rating?: number | null
          return_policy?: string | null
          shipping_policy?: string | null
          store_address?: string | null
          storefront_banner?: string | null
          subscription_tier?: string | null
          tier?: Database["public"]["Enums"]["vendor_tier"] | null
          tier_updated_at?: string | null
          tier_upgraded_at?: string | null
          total_orders?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id?: string
          username?: string | null
          verification_documents?: Json | null
        }
        Relationships: []
      }
      verification_logs: {
        Row: {
          api_provider: string
          created_at: string
          document_type: string | null
          error_message: string | null
          id: string
          request_payload: Json | null
          response_payload: Json | null
          user_id: string
          verification_score: number | null
          verification_status: string
          verification_type: string
        }
        ComputedFields: never
        Insert: {
          api_provider: string
          created_at?: string
          document_type?: string | null
          error_message?: string | null
          id?: string
          request_payload?: Json | null
          response_payload?: Json | null
          user_id: string
          verification_score?: number | null
          verification_status: string
          verification_type: string
        }
        Update: {
          api_provider?: string
          created_at?: string
          document_type?: string | null
          error_message?: string | null
          id?: string
          request_payload?: Json | null
          response_payload?: Json | null
          user_id?: string
          verification_score?: number | null
          verification_status?: string
          verification_type?: string
        }
        Relationships: []
      }
      video_calls: {
        Row: {
          call_metadata: Json | null
          call_type: string
          conversation_id: string
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          initiator_id: string
          participants: NonNullable<Json>
          recording_url: string | null
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          call_metadata?: Json | null
          call_type?: string
          conversation_id: string
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          initiator_id: string
          participants?: NonNullable<Json>
          recording_url?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          call_metadata?: Json | null
          call_type?: string
          conversation_id?: string
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          initiator_id?: string
          participants?: NonNullable<Json>
          recording_url?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_video_calls_conversation"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_admin_actions: {
        Row: {
          action_metadata: Json | null
          action_reason: string | null
          action_type: string
          admin_id: string
          created_at: string | null
          id: string
          session_id: string
          target_participant_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_metadata?: Json | null
          action_reason?: string | null
          action_type: string
          admin_id: string
          created_at?: string | null
          id?: string
          session_id: string
          target_participant_id?: string | null
        }
        Update: {
          action_metadata?: Json | null
          action_reason?: string | null
          action_type?: string
          admin_id?: string
          created_at?: string | null
          id?: string
          session_id?: string
          target_participant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_admin_actions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_chat: {
        Row: {
          id: string
          message_content: string
          message_metadata: Json | null
          message_type: string
          participant_id: string
          participant_name: string
          sent_at: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          message_content: string
          message_metadata?: Json | null
          message_type?: string
          participant_id: string
          participant_name: string
          sent_at?: string | null
          session_id: string
        }
        Update: {
          id?: string
          message_content?: string
          message_metadata?: Json | null
          message_type?: string
          participant_id?: string
          participant_name?: string
          sent_at?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_chat_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          is_sent_email: boolean | null
          is_sent_push: boolean | null
          message: string
          notification_metadata: Json | null
          notification_type: string
          read_at: string | null
          recipient_id: string
          session_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          is_sent_push?: boolean | null
          message: string
          notification_metadata?: Json | null
          notification_type: string
          read_at?: string | null
          recipient_id: string
          session_id: string
          title: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          is_sent_email?: boolean | null
          is_sent_push?: boolean | null
          message?: string
          notification_metadata?: Json | null
          notification_type?: string
          read_at?: string | null
          recipient_id?: string
          session_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_notifications_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_participants: {
        Row: {
          connection_quality: string | null
          created_at: string | null
          id: string
          invitation_sent_at: string | null
          invitation_status: string
          is_muted: boolean | null
          joined_at: string | null
          left_at: string | null
          participant_email: string
          participant_id: string
          participant_metadata: Json | null
          participant_name: string
          participant_role: string
          peer_id: string | null
          screen_sharing_active: boolean | null
          session_id: string
          updated_at: string | null
          video_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          connection_quality?: string | null
          created_at?: string | null
          id?: string
          invitation_sent_at?: string | null
          invitation_status?: string
          is_muted?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          participant_email: string
          participant_id: string
          participant_metadata?: Json | null
          participant_name: string
          participant_role?: string
          peer_id?: string | null
          screen_sharing_active?: boolean | null
          session_id: string
          updated_at?: string | null
          video_enabled?: boolean | null
        }
        Update: {
          connection_quality?: string | null
          created_at?: string | null
          id?: string
          invitation_sent_at?: string | null
          invitation_status?: string
          is_muted?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          participant_email?: string
          participant_id?: string
          participant_metadata?: Json | null
          participant_name?: string
          participant_role?: string
          peer_id?: string | null
          screen_sharing_active?: boolean | null
          session_id?: string
          updated_at?: string | null
          video_enabled?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_participants_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_recordings: {
        Row: {
          accessible_to: string[] | null
          admin_access_only: boolean | null
          created_at: string | null
          download_count: number | null
          expiry_date: string | null
          id: string
          recording_duration_minutes: number | null
          recording_format: string | null
          recording_quality: string | null
          recording_size_bytes: number | null
          recording_url: string
          session_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accessible_to?: string[] | null
          admin_access_only?: boolean | null
          created_at?: string | null
          download_count?: number | null
          expiry_date?: string | null
          id?: string
          recording_duration_minutes?: number | null
          recording_format?: string | null
          recording_quality?: string | null
          recording_size_bytes?: number | null
          recording_url: string
          session_id: string
          updated_at?: string | null
        }
        Update: {
          accessible_to?: string[] | null
          admin_access_only?: boolean | null
          created_at?: string | null
          download_count?: number | null
          expiry_date?: string | null
          id?: string
          recording_duration_minutes?: number | null
          recording_format?: string | null
          recording_quality?: string | null
          recording_size_bytes?: number | null
          recording_url?: string
          session_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_recordings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_sessions: {
        Row: {
          actual_end_time: string | null
          actual_start_time: string | null
          chat_enabled: boolean | null
          created_at: string | null
          duration_minutes: number | null
          escrow_transaction_id: string | null
          host_agent_id: string
          id: string
          inspection_fee_amount: number | null
          inspection_fee_required: boolean | null
          max_participants: number | null
          payment_reference: string | null
          payment_status: string | null
          property_id: string
          recording_enabled: boolean | null
          recording_url: string | null
          scheduled_end_time: string
          scheduled_start_time: string
          screen_sharing_enabled: boolean | null
          session_description: string | null
          session_metadata: Json | null
          session_status: string
          session_title: string
          session_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          actual_end_time?: string | null
          actual_start_time?: string | null
          chat_enabled?: boolean | null
          created_at?: string | null
          duration_minutes?: number | null
          escrow_transaction_id?: string | null
          host_agent_id: string
          id?: string
          inspection_fee_amount?: number | null
          inspection_fee_required?: boolean | null
          max_participants?: number | null
          payment_reference?: string | null
          payment_status?: string | null
          property_id: string
          recording_enabled?: boolean | null
          recording_url?: string | null
          scheduled_end_time: string
          scheduled_start_time: string
          screen_sharing_enabled?: boolean | null
          session_description?: string | null
          session_metadata?: Json | null
          session_status?: string
          session_title: string
          session_type?: string
          updated_at?: string | null
        }
        Update: {
          actual_end_time?: string | null
          actual_start_time?: string | null
          chat_enabled?: boolean | null
          created_at?: string | null
          duration_minutes?: number | null
          escrow_transaction_id?: string | null
          host_agent_id?: string
          id?: string
          inspection_fee_amount?: number | null
          inspection_fee_required?: boolean | null
          max_participants?: number | null
          payment_reference?: string | null
          payment_status?: string | null
          property_id?: string
          recording_enabled?: boolean | null
          recording_url?: string | null
          scheduled_end_time?: string
          scheduled_start_time?: string
          screen_sharing_enabled?: boolean | null
          session_description?: string | null
          session_metadata?: Json | null
          session_status?: string
          session_title?: string
          session_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_sessions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_tour_sessions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_webrtc_signals: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          processed: boolean | null
          recipient_id: string
          sender_id: string
          session_id: string
          signal_data: NonNullable<Json>
          signal_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          processed?: boolean | null
          recipient_id: string
          sender_id: string
          session_id: string
          signal_data: NonNullable<Json>
          signal_type: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          processed?: boolean | null
          recipient_id?: string
          sender_id?: string
          session_id?: string
          signal_data?: NonNullable<Json>
          signal_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_webrtc_signals_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_daily_usage: {
        Row: {
          created_at: string
          id: string
          total_credited_today: number
          total_debited_today: number
          transaction_count: number
          transaction_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          total_credited_today?: number
          total_debited_today?: number
          transaction_count?: number
          transaction_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          total_credited_today?: number
          total_debited_today?: number
          transaction_count?: number
          transaction_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          commission_amount: number | null
          created_at: string
          description: string
          id: string
          invoice_number: string | null
          metadata: Json | null
          payment_method: string | null
          reference: string | null
          service_category: string | null
          source_type: string | null
          status: string
          tax_amount: number | null
          transaction_type: string
          updated_at: string | null
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          commission_amount?: number | null
          created_at?: string
          description: string
          id?: string
          invoice_number?: string | null
          metadata?: Json | null
          payment_method?: string | null
          reference?: string | null
          service_category?: string | null
          source_type?: string | null
          status?: string
          tax_amount?: number | null
          transaction_type: string
          updated_at?: string | null
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          commission_amount?: number | null
          created_at?: string
          description?: string
          id?: string
          invoice_number?: string | null
          metadata?: Json | null
          payment_method?: string | null
          reference?: string | null
          service_category?: string | null
          source_type?: string | null
          status?: string
          tax_amount?: number | null
          transaction_type?: string
          updated_at?: string | null
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "user_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          available_balance: number | null
          balance: number | null
          created_at: string
          currency: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available_balance?: number | null
          balance?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance?: number | null
          balance?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawal_otp_codes: {
        Row: {
          attempts: number
          bank_details: NonNullable<Json>
          created_at: string
          expires_at: string
          id: string
          max_attempts: number
          otp_code: string
          user_id: string
          verified: boolean
          verified_at: string | null
          withdrawal_amount: number
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          bank_details: NonNullable<Json>
          created_at?: string
          expires_at?: string
          id?: string
          max_attempts?: number
          otp_code: string
          user_id: string
          verified?: boolean
          verified_at?: string | null
          withdrawal_amount: number
        }
        Update: {
          attempts?: number
          bank_details?: NonNullable<Json>
          created_at?: string
          expires_at?: string
          id?: string
          max_attempts?: number
          otp_code?: string
          user_id?: string
          verified?: boolean
          verified_at?: string | null
          withdrawal_amount?: number
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          bank_account_details: Json | null
          bank_details: Json | null
          created_at: string | null
          id: string
          net_amount: number | null
          otp_verified: boolean | null
          paystack_recipient_code: string | null
          paystack_transfer_code: string | null
          processed_at: string | null
          processing_fee: number | null
          requested_at: string
          status: string
          updated_at: string | null
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount: number
          bank_account_details?: Json | null
          bank_details?: Json | null
          created_at?: string | null
          id?: string
          net_amount?: number | null
          otp_verified?: boolean | null
          paystack_recipient_code?: string | null
          paystack_transfer_code?: string | null
          processed_at?: string | null
          processing_fee?: number | null
          requested_at?: string
          status?: string
          updated_at?: string | null
          user_id: string
          wallet_id: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          bank_account_details?: Json | null
          bank_details?: Json | null
          created_at?: string | null
          id?: string
          net_amount?: number | null
          otp_verified?: boolean | null
          paystack_recipient_code?: string | null
          paystack_transfer_code?: string | null
          processed_at?: string | null
          processing_fee?: number | null
          requested_at?: string
          status?: string
          updated_at?: string | null
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_requests_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
      property_listings: {
        Row: {
          agent_email: string | null
          agent_id: string | null
          agent_name: string | null
          agent_phone: string | null
          agent_rating: number | null
          agent_verified: boolean | null
          amenities: string[] | null
          availability: string | null
          bathrooms: number | null
          bedrooms: number | null
          created_at: string | null
          description: string | null
          featured_until: string | null
          id: string | null
          images: string[] | null
          is_featured: boolean | null
          is_verified: boolean | null
          last_inspection_date: string | null
          last_verified_at: string | null
          latitude: number | null
          listing_type: string | null
          location: string | null
          longitude: number | null
          needs_status_update: boolean | null
          peak_season_rates: Json | null
          price: number | null
          property_status: string | null
          property_type: string | null
          service_apartment_details: Json | null
          size_sqft: number | null
          status_updated_at: string | null
          status_updated_by: string | null
          title: string | null
          updated_at: string | null
          verification_id: string | null
          verification_score: number | null
          weekday_rate: number | null
          weekend_rate: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "fk_properties_agent"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_scripts_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      calculate_agent_rating_stats: {
        Args: { target_agent_id: string }
        Returns: {
          average_rating: number
          rating_breakdown: Json
          total_reviews: number
        }[]
      }
      calculate_agent_trust_score: {
        Args: { target_agent_id: string }
        Returns: number
      }
      calculate_auto_release_time: {
        Args: { scheduled_date: string; scheduled_time: string }
        Returns: string
      }
      calculate_contract_payment_amounts: {
        Args: {
          contract_id_param: string
          contract_type_param: string
          payment_date_param?: string
        }
        Returns: {
          base_amount: number
          equity_portion: number
          interest_amount: number
          late_fee_amount: number
          rental_portion: number
          total_amount: number
        }[]
      }
      calculate_cross_provider_score: {
        Args: {
          avg_rating_param: number
          performance_score_param: number
          subscription_tier_param: string
          trust_score_param: number
        }
        Returns: number
      }
      calculate_dynamic_service_apartment_totals: {
        Args: {
          base_daily_rate_param: number
          caution_fee_param?: number
          check_in_date_param: string
          check_out_date_param: string
          inspection_fee_param?: number
          property_id_param: string
          weekday_rate_param?: number
          weekend_rate_param?: number
        }
        Returns: {
          base_rate_total: number
          peak_nights: number
          peak_rate_total: number
          pricing_breakdown: Json
          rent_amount: number
          total_amount: number
          total_nights: number
          weekday_nights: number
          weekday_rate_total: number
          weekend_nights: number
          weekend_rate_total: number
        }[]
      }
      calculate_dynamic_service_apartment_totals_with_discounts: {
        Args: {
          base_daily_rate_param: number
          caution_fee_param?: number
          check_in_date_param: string
          check_out_date_param: string
          inspection_fee_param?: number
          property_id_param: string
          weekday_rate_param?: number
          weekend_rate_param?: number
        }
        Returns: {
          applicable_promotions: Json
          base_rate_total: number
          discounted_rent_amount: number
          peak_nights: number
          peak_rate_total: number
          pricing_breakdown: Json
          rent_amount: number
          total_amount: number
          total_discount_amount: number
          total_nights: number
          weekday_nights: number
          weekday_rate_total: number
          weekend_nights: number
          weekend_rate_total: number
        }[]
      }
      calculate_logistics_pricing: {
        Args: { distance_km: number; vehicle_id: string }
        Returns: {
          base_price: number
          distance_price: number
          fuel_surcharge: number
          total_amount: number
        }[]
      }
      calculate_next_billing_date: {
        Args: { base_date?: string; billing_cycle: string }
        Returns: string
      }
      calculate_next_tier_points: {
        Args: { current_total: number }
        Returns: number
      }
      calculate_provider_ranking_score: {
        Args: {
          avg_rating_param: number
          completed_deliveries_param: number
          on_time_deliveries_param: number
          total_bookings_param: number
          trust_score_param: number
        }
        Returns: number
      }
      calculate_service_apartment_totals: {
        Args: {
          caution_fee_param: number
          daily_rate_param: number
          duration_days_param: number
          inspection_fee_param: number
          monthly_rate_param: number
          weekly_rate_param: number
        }
        Returns: {
          duration_type: string
          rent_amount: number
          total_amount: number
        }[]
      }
      calculate_user_tier: {
        Args: { total_points: number }
        Returns: Database["public"]["Enums"]["loyalty_tier"]
      }
      can_provider_upload: {
        Args: { provider_id_param: string; provider_type_param: string }
        Returns: boolean
      }
      can_upgrade_kyc_tier: {
        Args: {
          target_tier: Database["public"]["Enums"]["kyc_verification_tier"]
          user_id_param: string
        }
        Returns: {
          can_upgrade: boolean
          missing_documents: string[]
          missing_info: string[]
        }[]
      }
      can_user_review_agent: {
        Args: {
          target_agent_id: string
          target_property_id?: string
          user_id: string
        }
        Returns: {
          can_review: boolean
          reason: string
          transaction_id: string
          transaction_type: string
        }[]
      }
      check_review_reward_eligibility: {
        Args: {
          p_review_id: string
          p_review_type: string
          p_transaction_id: string
          p_transaction_type: string
          p_user_id: string
        }
        Returns: Json
      }
      check_wallet_transaction_limits: {
        Args: {
          p_amount: number
          p_transaction_type: string
          p_user_id: string
        }
        Returns: Json
      }
      claim_shared_lead: { Args: { p_shared_lead_id: string }; Returns: Json }
      cleanup_expired_otp_codes: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_otp_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_otps: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_virtual_tour_signals: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_webrtc_signals: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_user_otps: {
        Args: { p_email: string; p_purpose: string }
        Returns: undefined
      }
      confirm_commission_deal: {
        Args: { p_confirming_user_id: string; p_escrow_id: string }
        Returns: boolean
      }
      create_call_notification: {
        Args: {
          p_call_metadata?: Json
          p_call_session_id: string
          p_message: string
          p_notification_type: string
          p_recipient_id: string
          p_title: string
        }
        Returns: string
      }
      create_co_broking_activity: {
        Args: {
          p_activity_type: string
          p_agent_id: string
          p_deal_id: string
          p_description?: string
          p_metadata?: Json
          p_title: string
        }
        Returns: string
      }
      create_commission_escrow: {
        Args: {
          p_assignee_id: string
          p_commission_type?: string
          p_commission_value?: number
          p_deal_amount: number
          p_lead_id: string
          p_referrer_id: string
        }
        Returns: string
      }
      create_fraud_alert: {
        Args: {
          _description: string
          _flagged_by?: string
          _fraud_category: string
          _legal_request_id: string
        }
        Returns: string
      }
      create_virtual_tour_notification: {
        Args: {
          p_message: string
          p_metadata?: Json
          p_notification_type: string
          p_recipient_id: string
          p_session_id: string
          p_title: string
        }
        Returns: string
      }
      disablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      enablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      find_duplicate_properties: {
        Args: {
          p_bathrooms: number
          p_bedrooms: number
          p_fingerprint: string
          p_geo_location: unknown
          p_property_id: string
          p_property_type: string
        }
        Returns: {
          agent_email: string
          agent_id: string
          agent_name: string
          detection_method: string
          property_id: string
          similarity_score: number
        }[]
      }
      generate_booking_reference: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_device_fingerprint: {
        Args: {
          additional_info?: Json
          ip_address_param?: unknown
          user_agent_param: string
        }
        Returns: string
      }
      generate_order_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_property_fingerprint: {
        Args: {
          p_address: string
          p_bathrooms: number
          p_bedrooms: number
          p_property_type: string
        }
        Returns: string
      }
      generate_receipt_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_secure_download_url: {
        Args: { expires_in_minutes?: number; file_id: string }
        Returns: string
      }
      generate_service_booking_reference: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_session_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_transaction_reference: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_agent_available_slots: {
        Args: {
          slot_duration_minutes?: number
          target_agent_id: string
          target_date: string
        }
        Returns: {
          is_available: boolean
          slot_end: string
          slot_start: string
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_default_kyc_tier_for_role: {
        Args: { user_role: string }
        Returns: Database["public"]["Enums"]["kyc_tier"]
      }
      get_due_payments_for_auto_debit: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          auto_debit_enabled: boolean
          auto_debit_failures: number
          contract_id: string
          contract_type: string
          due_date: string
          payment_mode: string
          paystack_authorization_code: string
          user_id: string
        }[]
      }
      get_kyc_tier_limits: {
        Args: { user_tier: Database["public"]["Enums"]["kyc_tier"] }
        Returns: {
          daily_limit: number
          escrow_allowed: boolean
          featured_ads: boolean
          listing_limit: number
          manual_approval_required: boolean
          rent_to_own_allowed: boolean
          wallet_cap: number
        }[]
      }
      get_provider_upload_limit: {
        Args: { provider_id_param: string; provider_type_param: string }
        Returns: number
      }
      get_required_documents_by_role: {
        Args: { user_role: string }
        Returns: string[]
      }
      get_user_kyc_limits: {
        Args: { user_id_param: string }
        Returns: {
          can_upload_more_properties: boolean
          current_property_count: number
          max_escrow_amount: number
          max_properties: number
          tier: Database["public"]["Enums"]["kyc_verification_tier"]
        }[]
      }
      get_user_permissions: {
        Args: { _user_id: string }
        Returns: {
          module: Database["public"]["Enums"]["module_type"]
          permission: Database["public"]["Enums"]["permission_type"]
        }[]
      }
      get_user_wallet: {
        Args: { p_user_id: string }
        Returns: {
          available_balance: number
          created_at: string
          currency: string
          escrow_balance: number
          id: string
          updated_at: string
          user_id: string
        }[]
      }
      gettransactionid: { Args: Record<PropertyKey, never>; Returns: unknown }
      has_permission: {
        Args: {
          _module: Database["public"]["Enums"]["module_type"]
          _permission: Database["public"]["Enums"]["permission_type"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hash_password: { Args: { password: string }; Returns: string }
      increment_provider_upload_count: {
        Args: { provider_id_param: string; provider_type_param: string }
        Returns: undefined
      }
      is_device_trusted: {
        Args: { device_id_param: string; user_id_param: string }
        Returns: boolean
      }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_transaction_otp_required: {
        Args: { amount?: number; transaction_type: string }
        Returns: boolean
      }
      log_admin_action: {
        Args: {
          _action_details?: Json
          _action_type: string
          _admin_user_id: string
          _module_name: string
          _target_id?: string
          _target_type?: string
        }
        Returns: undefined
      }
      log_dispute_event: {
        Args: {
          p_created_by_id?: string
          p_created_by_type: string
          p_dispute_id: string
          p_event_description: string
          p_event_type: string
          p_metadata?: Json
        }
        Returns: string
      }
      log_vendor_admin_action: {
        Args: {
          p_action_type: string
          p_admin_id: string
          p_metadata?: Json
          p_new_value?: string
          p_notes?: string
          p_previous_value?: string
          p_vendor_id: string
        }
        Returns: string
      }
      longtransactionsenabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      normalize_address: { Args: { address_text: string }; Returns: string }
      notify_admin_alert: { Args: { payload: Json }; Returns: undefined }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_full_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_geos_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_revision: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_libjson_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_liblwgeom_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libprotobuf_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libxml_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_proj_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_installed: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_released: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_svn_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_wagyu_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      process_review_reward: {
        Args: {
          p_review_id: string
          p_review_rating?: number
          p_review_type: string
          p_transaction_id: string
          p_transaction_type: string
          p_user_id: string
        }
        Returns: Json
      }
      process_vendor_tier_upgrade: {
        Args: {
          admin_notes?: string
          approved: boolean
          processed_by_id?: string
          request_id: string
        }
        Returns: boolean
      }
      recalculate_agent_trust_with_reviews: {
        Args: { target_agent_id: string }
        Returns: number
      }
      recalculate_wallet_balance: {
        Args: { p_wallet_id: string }
        Returns: undefined
      }
      register_device_login: {
        Args: {
          browser_info_param?: Json
          device_id_param: string
          device_name_param: string
          ip_address_param?: unknown
          location_param?: string
          user_agent_param?: string
          user_id_param: string
        }
        Returns: Json
      }
      release_commission_escrow: {
        Args: { p_escrow_id: string; p_released_by?: string }
        Returns: boolean
      }
      search_properties_near_location: {
        Args: {
          bedrooms_param?: number
          listing_type_param?: string
          max_price_param?: number
          min_price_param?: number
          property_type_param?: string
          radius_km?: number
          search_lat: number
          search_lng: number
        }
        Returns: {
          agent_name: string
          agent_verified: boolean
          amenities: string[]
          bathrooms: number
          bedrooms: number
          description: string
          distance_km: number
          images: string[]
          latitude: number
          listing_type: string
          location: string
          longitude: number
          price: number
          property_id: string
          property_type: string
          size_sqft: number
          title: string
        }[]
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      suggest_commission_split: {
        Args: { p_request_id: string; p_total_participants: number }
        Returns: Json
      }
      transfer_lead: {
        Args: {
          p_commission_percentage?: number
          p_lead_id: string
          p_notes?: string
          p_to_agent_id: string
          p_transfer_type: string
        }
        Returns: Json
      }
      unlockrows: { Args: { "": string }; Returns: number }
      update_agent_trust_badge: {
        Args: { target_agent_id: string }
        Returns: string
      }
      update_agent_trust_badge_with_reviews: {
        Args: { target_agent_id: string }
        Returns: string
      }
      update_cross_provider_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_dispute_status: {
        Args: {
          p_admin_id: string
          p_admin_notes?: string
          p_dispute_id: string
          p_new_status: Database["public"]["Enums"]["dispute_status"]
          p_refund_amount?: number
          p_resolution_type?: Database["public"]["Enums"]["dispute_resolution_type"]
        }
        Returns: boolean
      }
      update_email_provider_status: {
        Args: {
          p_error_message?: string
          p_provider_name: string
          p_response_time_ms?: number
          p_success: boolean
        }
        Returns: undefined
      }
      update_expired_featured_listings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_insurance_statistics: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_legal_request_status: {
        Args: { admin_notes?: string; new_status: string; request_id: string }
        Returns: boolean
      }
      update_logistics_provider_tier: {
        Args: { p_new_tier: number; p_provider_id: string }
        Returns: boolean
      }
      update_property_status_with_log: {
        Args: {
          new_status: string
          reason?: string
          target_property_id: string
          update_source?: string
          updated_by_user?: string
        }
        Returns: boolean
      }
      update_provider_rankings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
      user_has_required_documents: {
        Args: { user_id_param: string; user_role: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "sub_admin"
        | "admin"
        | "agent"
        | "developer"
        | "vendor"
        | "logistics_provider"
        | "end_user"
        | "finance_admin"
        | "property_admin"
        | "support_admin"
        | "content_admin"
      dispute_category:
        | "product_quality"
        | "delivery_issue"
        | "wrong_item"
        | "damaged_goods"
        | "service_issue"
        | "payment_issue"
        | "other"
      dispute_resolution_type:
        | "full_refund"
        | "partial_refund"
        | "replacement"
        | "store_credit"
        | "no_action"
      dispute_status:
        | "open"
        | "under_review"
        | "resolved_buyer_favor"
        | "resolved_vendor_favor"
        | "escalated"
        | "closed"
      escrow_status_type:
        | "none"
        | "created"
        | "funded"
        | "released"
        | "disputed"
      kyc_tier:
        | "tier_1_basic"
        | "tier_2_business_lite"
        | "tier_3_verified_business"
        | "tier_4_enterprise"
      kyc_verification_tier:
        | "tier_1_basic"
        | "tier_2_business"
        | "tier_3_fully_verified"
      lead_priority: "low" | "medium" | "high" | "urgent"
      lead_stage:
        | "new"
        | "contacted"
        | "inspection_scheduled"
        | "negotiation"
        | "closed"
        | "lost"
      loyalty_source:
        | "service_apartment_booking"
        | "rent_payment"
        | "rent_to_own_payment"
        | "pay_to_own_payment"
        | "utility_payment"
        | "inspection_booking"
        | "user_referral"
        | "signup_bonus"
        | "tier_bonus"
        | "admin_adjustment"
      loyalty_tier: "bronze" | "silver" | "gold" | "platinum"
      loyalty_transaction_type:
        | "earned"
        | "redeemed"
        | "bonus"
        | "expired"
        | "adjustment"
      module_type:
        | "users"
        | "agents"
        | "developers"
        | "properties"
        | "inspections"
        | "escrow"
        | "payments"
        | "wallets"
        | "commissions"
        | "disputes"
        | "contracts"
        | "subscriptions"
        | "settings"
        | "content"
        | "analytics"
        | "notifications"
        | "logistics"
        | "insurance"
        | "marketplace"
      notification_delivery_status:
        | "pending"
        | "sent"
        | "delivered"
        | "failed"
        | "read"
      notification_priority: "low" | "medium" | "high" | "critical"
      permission_type: "create" | "read" | "update" | "delete"
      vendor_tier: "tier_1_basic" | "tier_2_verified" | "tier_3_trusted"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "sub_admin",
        "admin",
        "agent",
        "developer",
        "vendor",
        "logistics_provider",
        "end_user",
        "finance_admin",
        "property_admin",
        "support_admin",
        "content_admin",
      ],
      dispute_category: [
        "product_quality",
        "delivery_issue",
        "wrong_item",
        "damaged_goods",
        "service_issue",
        "payment_issue",
        "other",
      ],
      dispute_resolution_type: [
        "full_refund",
        "partial_refund",
        "replacement",
        "store_credit",
        "no_action",
      ],
      dispute_status: [
        "open",
        "under_review",
        "resolved_buyer_favor",
        "resolved_vendor_favor",
        "escalated",
        "closed",
      ],
      escrow_status_type: ["none", "created", "funded", "released", "disputed"],
      kyc_tier: [
        "tier_1_basic",
        "tier_2_business_lite",
        "tier_3_verified_business",
        "tier_4_enterprise",
      ],
      kyc_verification_tier: [
        "tier_1_basic",
        "tier_2_business",
        "tier_3_fully_verified",
      ],
      lead_priority: ["low", "medium", "high", "urgent"],
      lead_stage: [
        "new",
        "contacted",
        "inspection_scheduled",
        "negotiation",
        "closed",
        "lost",
      ],
      loyalty_source: [
        "service_apartment_booking",
        "rent_payment",
        "rent_to_own_payment",
        "pay_to_own_payment",
        "utility_payment",
        "inspection_booking",
        "user_referral",
        "signup_bonus",
        "tier_bonus",
        "admin_adjustment",
      ],
      loyalty_tier: ["bronze", "silver", "gold", "platinum"],
      loyalty_transaction_type: [
        "earned",
        "redeemed",
        "bonus",
        "expired",
        "adjustment",
      ],
      module_type: [
        "users",
        "agents",
        "developers",
        "properties",
        "inspections",
        "escrow",
        "payments",
        "wallets",
        "commissions",
        "disputes",
        "contracts",
        "subscriptions",
        "settings",
        "content",
        "analytics",
        "notifications",
        "logistics",
        "insurance",
        "marketplace",
      ],
      notification_delivery_status: [
        "pending",
        "sent",
        "delivered",
        "failed",
        "read",
      ],
      notification_priority: ["low", "medium", "high", "critical"],
      permission_type: ["create", "read", "update", "delete"],
      vendor_tier: ["tier_1_basic", "tier_2_verified", "tier_3_trusted"],
    },
  },
} as const
