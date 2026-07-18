export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      builder_ai_generations: {
        Row: {
          created_at: string;
          id: string;
          kind: string;
          output: Json;
          owner_id: string;
          prompt: string;
          site_id: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          kind: string;
          output: Json;
          owner_id: string;
          prompt: string;
          site_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: string;
          output?: Json;
          owner_id?: string;
          prompt?: string;
          site_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "builder_ai_generations_site_id_fkey";
            columns: ["site_id"];
            isOneToOne: false;
            referencedRelation: "builder_sites";
            referencedColumns: ["id"];
          },
        ];
      };
      builder_sites: {
        Row: {
          body_font: string | null;
          content: Json;
          created_at: string;
          id: string;
          owner_id: string;
          palette: Json;
          primary_font: string | null;
          published: boolean;
          published_at: string | null;
          seo_description: string | null;
          seo_og_image: string | null;
          seo_title: string | null;
          slug: string;
          template_code: string | null;
          tenant_id: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          body_font?: string | null;
          content?: Json;
          created_at?: string;
          id?: string;
          owner_id: string;
          palette?: Json;
          primary_font?: string | null;
          published?: boolean;
          published_at?: string | null;
          seo_description?: string | null;
          seo_og_image?: string | null;
          seo_title?: string | null;
          slug: string;
          template_code?: string | null;
          tenant_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Update: {
          body_font?: string | null;
          content?: Json;
          created_at?: string;
          id?: string;
          owner_id?: string;
          palette?: Json;
          primary_font?: string | null;
          published?: boolean;
          published_at?: string | null;
          seo_description?: string | null;
          seo_og_image?: string | null;
          seo_title?: string | null;
          slug?: string;
          template_code?: string | null;
          tenant_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      builder_templates: {
        Row: {
          active: boolean;
          category: string;
          code: string;
          created_at: string;
          id: string;
          name: string;
          sections: Json;
          tint: string | null;
        };
        Insert: {
          active?: boolean;
          category?: string;
          code: string;
          created_at?: string;
          id?: string;
          name: string;
          sections?: Json;
          tint?: string | null;
        };
        Update: {
          active?: boolean;
          category?: string;
          code?: string;
          created_at?: string;
          id?: string;
          name?: string;
          sections?: Json;
          tint?: string | null;
        };
        Relationships: [];
      };
      builder_versions: {
        Row: {
          content: Json;
          created_at: string;
          id: string;
          label: string | null;
          owner_id: string;
          site_id: string;
        };
        Insert: {
          content: Json;
          created_at?: string;
          id?: string;
          label?: string | null;
          owner_id: string;
          site_id: string;
        };
        Update: {
          content?: Json;
          created_at?: string;
          id?: string;
          label?: string | null;
          owner_id?: string;
          site_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "builder_versions_site_id_fkey";
            columns: ["site_id"];
            isOneToOne: false;
            referencedRelation: "builder_sites";
            referencedColumns: ["id"];
          },
        ];
      };
      calendar_events: {
        Row: {
          studio_id: string | null;
          all_day: boolean;
          color: string;
          created_at: string;
          description: string | null;
          ends_at: string | null;
          event_type: string;
          id: string;
          location: string | null;
          owner_id: string;
          project_id: string | null;
          starts_at: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          all_day?: boolean;
          color?: string;
          created_at?: string;
          description?: string | null;
          ends_at?: string | null;
          event_type?: string;
          id?: string;
          location?: string | null;
          owner_id: string;
          project_id?: string | null;
          starts_at: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          all_day?: boolean;
          color?: string;
          created_at?: string;
          description?: string | null;
          ends_at?: string | null;
          event_type?: string;
          id?: string;
          location?: string | null;
          owner_id?: string;
          project_id?: string | null;
          starts_at?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "calendar_events_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      coupons: {
        Row: {
          active: boolean;
          code: string;
          created_at: string;
          expires_at: string | null;
          id: string;
          percent_off: number;
          redemptions: number;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          code: string;
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          percent_off?: number;
          redemptions?: number;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          code?: string;
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          percent_off?: number;
          redemptions?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      crm_leads: {
        Row: {
          studio_id: string | null;
          budget_amount: number | null;
          city: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          couple_name: string;
          created_at: string;
          currency: string;
          event_type: string | null;
          id: string;
          last_activity_at: string | null;
          notes: string | null;
          owner_id: string;
          pipeline_id: string;
          position: number;
          score: number;
          source: string | null;
          stage_id: string;
          status: string;
          updated_at: string;
          wedding_date: string | null;
        };
        Insert: {
          studio_id?: string | null;
          budget_amount?: number | null;
          city?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          couple_name: string;
          created_at?: string;
          currency?: string;
          event_type?: string | null;
          id?: string;
          last_activity_at?: string | null;
          notes?: string | null;
          owner_id: string;
          pipeline_id: string;
          position?: number;
          score?: number;
          source?: string | null;
          stage_id: string;
          status?: string;
          updated_at?: string;
          wedding_date?: string | null;
        };
        Update: {
          studio_id?: string | null;
          budget_amount?: number | null;
          city?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          couple_name?: string;
          created_at?: string;
          currency?: string;
          event_type?: string | null;
          id?: string;
          last_activity_at?: string | null;
          notes?: string | null;
          owner_id?: string;
          pipeline_id?: string;
          position?: number;
          score?: number;
          source?: string | null;
          stage_id?: string;
          status?: string;
          updated_at?: string;
          wedding_date?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "crm_leads_pipeline_id_fkey";
            columns: ["pipeline_id"];
            isOneToOne: false;
            referencedRelation: "crm_pipelines";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "crm_leads_stage_id_fkey";
            columns: ["stage_id"];
            isOneToOne: false;
            referencedRelation: "crm_stages";
            referencedColumns: ["id"];
          },
        ];
      };
      crm_pipelines: {
        Row: {
          studio_id: string | null;
          created_at: string;
          id: string;
          is_default: boolean;
          name: string;
          owner_id: string;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          created_at?: string;
          id?: string;
          is_default?: boolean;
          name: string;
          owner_id: string;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          created_at?: string;
          id?: string;
          is_default?: boolean;
          name?: string;
          owner_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      crm_stages: {
        Row: {
          studio_id: string | null;
          color: string;
          created_at: string;
          id: string;
          is_lost: boolean;
          is_won: boolean;
          name: string;
          owner_id: string;
          pipeline_id: string;
          position: number;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          color?: string;
          created_at?: string;
          id?: string;
          is_lost?: boolean;
          is_won?: boolean;
          name: string;
          owner_id: string;
          pipeline_id: string;
          position?: number;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          color?: string;
          created_at?: string;
          id?: string;
          is_lost?: boolean;
          is_won?: boolean;
          name?: string;
          owner_id?: string;
          pipeline_id?: string;
          position?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "crm_stages_pipeline_id_fkey";
            columns: ["pipeline_id"];
            isOneToOne: false;
            referencedRelation: "crm_pipelines";
            referencedColumns: ["id"];
          },
        ];
      };
      crm_tasks: {
        Row: {
          studio_id: string | null;
          assignee: string | null;
          completed_at: string | null;
          created_at: string;
          due_date: string | null;
          id: string;
          lead_id: string | null;
          notes: string | null;
          owner_id: string;
          position: number;
          priority: string;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          assignee?: string | null;
          completed_at?: string | null;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          lead_id?: string | null;
          notes?: string | null;
          owner_id: string;
          position?: number;
          priority?: string;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          assignee?: string | null;
          completed_at?: string | null;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          lead_id?: string | null;
          notes?: string | null;
          owner_id?: string;
          position?: number;
          priority?: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "crm_tasks_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "crm_leads";
            referencedColumns: ["id"];
          },
        ];
      };
      domains: {
        Row: {
          created_at: string;
          domain: string;
          id: string;
          ssl: boolean;
          studio_id: string | null;
          updated_at: string;
          verified: boolean;
        };
        Insert: {
          created_at?: string;
          domain: string;
          id?: string;
          ssl?: boolean;
          studio_id?: string | null;
          updated_at?: string;
          verified?: boolean;
        };
        Update: {
          created_at?: string;
          domain?: string;
          id?: string;
          ssl?: boolean;
          studio_id?: string | null;
          updated_at?: string;
          verified?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "domains_studio_id_fkey";
            columns: ["studio_id"];
            isOneToOne: false;
            referencedRelation: "studios";
            referencedColumns: ["id"];
          },
        ];
      };
      gallery_albums: {
        Row: {
          studio_id: string | null;
          cover_tint: string;
          created_at: string;
          id: string;
          name: string;
          owner_id: string;
          project_id: string | null;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          cover_tint?: string;
          created_at?: string;
          id?: string;
          name: string;
          owner_id: string;
          project_id?: string | null;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          cover_tint?: string;
          created_at?: string;
          id?: string;
          name?: string;
          owner_id?: string;
          project_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gallery_albums_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      invoices: {
        Row: {
          studio_id: string | null;
          amount: number;
          client_name: string;
          created_at: string;
          currency: string;
          due_date: string | null;
          id: string;
          issued_at: string;
          lead_id: string | null;
          metadata: Json;
          notes: string | null;
          number: string;
          owner_id: string;
          paid_at: string | null;
          status: string;
          tax_amount: number;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          amount?: number;
          client_name: string;
          created_at?: string;
          currency?: string;
          due_date?: string | null;
          id?: string;
          issued_at?: string;
          lead_id?: string | null;
          metadata?: Json;
          notes?: string | null;
          number: string;
          owner_id: string;
          paid_at?: string | null;
          status?: string;
          tax_amount?: number;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          amount?: number;
          client_name?: string;
          created_at?: string;
          currency?: string;
          due_date?: string | null;
          id?: string;
          issued_at?: string;
          lead_id?: string | null;
          metadata?: Json;
          notes?: string | null;
          number?: string;
          owner_id?: string;
          paid_at?: string | null;
          status?: string;
          tax_amount?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "crm_leads";
            referencedColumns: ["id"];
          },
        ];
      };
      marketplace_vendors: {
        Row: {
          category: string;
          city: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          cover_tint: string | null;
          created_at: string;
          description: string | null;
          id: string;
          is_pro: boolean;
          is_verified: boolean;
          jobs_completed: number;
          name: string;
          owner_id: string;
          price_unit: string | null;
          rating: number | null;
          starting_price: number | null;
          status: string;
          tags: string[];
          updated_at: string;
        };
        Insert: {
          category: string;
          city?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          cover_tint?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_pro?: boolean;
          is_verified?: boolean;
          jobs_completed?: number;
          name: string;
          owner_id: string;
          price_unit?: string | null;
          rating?: number | null;
          starting_price?: number | null;
          status?: string;
          tags?: string[];
          updated_at?: string;
        };
        Update: {
          category?: string;
          city?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          cover_tint?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_pro?: boolean;
          is_verified?: boolean;
          jobs_completed?: number;
          name?: string;
          owner_id?: string;
          price_unit?: string | null;
          rating?: number | null;
          starting_price?: number | null;
          status?: string;
          tags?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          studio_id: string | null;
          amount: number;
          client_name: string | null;
          created_at: string;
          currency: string;
          id: string;
          invoice_id: string | null;
          metadata: Json;
          method: string;
          owner_id: string;
          received_at: string;
          reference: string | null;
        };
        Insert: {
          studio_id?: string | null;
          amount: number;
          client_name?: string | null;
          created_at?: string;
          currency?: string;
          id?: string;
          invoice_id?: string | null;
          metadata?: Json;
          method: string;
          owner_id: string;
          received_at?: string;
          reference?: string | null;
        };
        Update: {
          studio_id?: string | null;
          amount?: number;
          client_name?: string | null;
          created_at?: string;
          currency?: string;
          id?: string;
          invoice_id?: string | null;
          metadata?: Json;
          method?: string;
          owner_id?: string;
          received_at?: string;
          reference?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoices";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          studio_id: string | null;
          address: string | null;
          avatar_url: string | null;
          categories: Json;
          company_type: string | null;
          created_at: string;
          disabled_modules: Json;
          email: string;
          full_name: string | null;
          gstin: string | null;
          id: string;
          legal_name: string | null;
          onboarded_at: string | null;
          phone: string | null;
          preferences: Json;
          recommended_plan: string | null;
          studio: string | null;
          team_size: number | null;
          website: string | null;
          weddings_per_month: number | null;
        };
        Insert: {
          studio_id?: string | null;
          address?: string | null;
          avatar_url?: string | null;
          categories?: Json;
          company_type?: string | null;
          created_at?: string;
          disabled_modules?: Json;
          email: string;
          full_name?: string | null;
          gstin?: string | null;
          id: string;
          legal_name?: string | null;
          onboarded_at?: string | null;
          phone?: string | null;
          preferences?: Json;
          recommended_plan?: string | null;
          studio?: string | null;
          team_size?: number | null;
          website?: string | null;
          weddings_per_month?: number | null;
        };
        Update: {
          studio_id?: string | null;
          address?: string | null;
          avatar_url?: string | null;
          categories?: Json;
          company_type?: string | null;
          created_at?: string;
          disabled_modules?: Json;
          email?: string;
          full_name?: string | null;
          gstin?: string | null;
          id?: string;
          legal_name?: string | null;
          onboarded_at?: string | null;
          phone?: string | null;
          preferences?: Json;
          recommended_plan?: string | null;
          studio?: string | null;
          team_size?: number | null;
          website?: string | null;
          weddings_per_month?: number | null;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          studio_id: string | null;
          accent: string;
          budget_inr: number;
          created_at: string;
          event_date: string | null;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          progress: number;
          status: string;
          team_size: number;
          type: string;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          accent?: string;
          budget_inr?: number;
          created_at?: string;
          event_date?: string | null;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id: string;
          progress?: number;
          status?: string;
          team_size?: number;
          type?: string;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          accent?: string;
          budget_inr?: number;
          created_at?: string;
          event_date?: string | null;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          progress?: number;
          status?: string;
          team_size?: number;
          type?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      storage_assets: {
        Row: {
          album_id: string | null;
          avif_status: string;
          bucket_id: string | null;
          bytes: number;
          checksum: string | null;
          created_at: string;
          derivatives: Json;
          id: string;
          last_accessed_at: string | null;
          metadata: Json;
          mime: string | null;
          original_name: string | null;
          owner_id: string | null;
          path: string;
          signed_url_ttl_seconds: number;
          starred: boolean;
          tenant_id: string | null;
          thumb_status: string;
          tier: string;
          updated_at: string;
          webp_status: string;
        };
        Insert: {
          album_id?: string | null;
          avif_status?: string;
          bucket_id?: string | null;
          bytes?: number;
          checksum?: string | null;
          created_at?: string;
          derivatives?: Json;
          id?: string;
          last_accessed_at?: string | null;
          metadata?: Json;
          mime?: string | null;
          original_name?: string | null;
          owner_id?: string | null;
          path: string;
          signed_url_ttl_seconds?: number;
          starred?: boolean;
          tenant_id?: string | null;
          thumb_status?: string;
          tier?: string;
          updated_at?: string;
          webp_status?: string;
        };
        Update: {
          album_id?: string | null;
          avif_status?: string;
          bucket_id?: string | null;
          bytes?: number;
          checksum?: string | null;
          created_at?: string;
          derivatives?: Json;
          id?: string;
          last_accessed_at?: string | null;
          metadata?: Json;
          mime?: string | null;
          original_name?: string | null;
          owner_id?: string | null;
          path?: string;
          signed_url_ttl_seconds?: number;
          starred?: boolean;
          tenant_id?: string | null;
          thumb_status?: string;
          tier?: string;
          updated_at?: string;
          webp_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "storage_assets_album_id_fkey";
            columns: ["album_id"];
            isOneToOne: false;
            referencedRelation: "gallery_albums";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "storage_assets_bucket_id_fkey";
            columns: ["bucket_id"];
            isOneToOne: false;
            referencedRelation: "storage_buckets";
            referencedColumns: ["id"];
          },
        ];
      };
      storage_buckets: {
        Row: {
          active: boolean;
          code: string;
          created_at: string;
          id: string;
          name: string;
          price_per_gb_egress: number;
          price_per_gb_month: number;
          provider: string;
          region: string | null;
          tier: string;
        };
        Insert: {
          active?: boolean;
          code: string;
          created_at?: string;
          id?: string;
          name: string;
          price_per_gb_egress?: number;
          price_per_gb_month?: number;
          provider: string;
          region?: string | null;
          tier: string;
        };
        Update: {
          active?: boolean;
          code?: string;
          created_at?: string;
          id?: string;
          name?: string;
          price_per_gb_egress?: number;
          price_per_gb_month?: number;
          provider?: string;
          region?: string | null;
          tier?: string;
        };
        Relationships: [];
      };
      storage_pipeline_jobs: {
        Row: {
          asset_id: string;
          attempts: number;
          created_at: string;
          error: string | null;
          id: string;
          kind: string;
          output_path: string | null;
          owner_id: string;
          status: string;
          updated_at: string;
        };
        Insert: {
          asset_id: string;
          attempts?: number;
          created_at?: string;
          error?: string | null;
          id?: string;
          kind: string;
          output_path?: string | null;
          owner_id: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          asset_id?: string;
          attempts?: number;
          created_at?: string;
          error?: string | null;
          id?: string;
          kind?: string;
          output_path?: string | null;
          owner_id?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "storage_pipeline_jobs_asset_id_fkey";
            columns: ["asset_id"];
            isOneToOne: false;
            referencedRelation: "storage_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      storage_tier_rules: {
        Row: {
          created_at: string;
          enabled: boolean;
          from_tier: string;
          id: string;
          mime_prefix: string | null;
          name: string;
          older_than_days: number;
          tenant_id: string | null;
          to_tier: string;
        };
        Insert: {
          created_at?: string;
          enabled?: boolean;
          from_tier: string;
          id?: string;
          mime_prefix?: string | null;
          name: string;
          older_than_days: number;
          tenant_id?: string | null;
          to_tier: string;
        };
        Update: {
          created_at?: string;
          enabled?: boolean;
          from_tier?: string;
          id?: string;
          mime_prefix?: string | null;
          name?: string;
          older_than_days?: number;
          tenant_id?: string | null;
          to_tier?: string;
        };
        Relationships: [];
      };
      storage_usage_daily: {
        Row: {
          bucket_id: string | null;
          bytes_egress: number;
          bytes_stored: number;
          cost_estimate: number;
          day: string;
          id: string;
          requests_get: number;
          requests_put: number;
          tenant_id: string | null;
        };
        Insert: {
          bucket_id?: string | null;
          bytes_egress?: number;
          bytes_stored?: number;
          cost_estimate?: number;
          day: string;
          id?: string;
          requests_get?: number;
          requests_put?: number;
          tenant_id?: string | null;
        };
        Update: {
          bucket_id?: string | null;
          bytes_egress?: number;
          bytes_stored?: number;
          cost_estimate?: number;
          day?: string;
          id?: string;
          requests_get?: number;
          requests_put?: number;
          tenant_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "storage_usage_daily_bucket_id_fkey";
            columns: ["bucket_id"];
            isOneToOne: false;
            referencedRelation: "storage_buckets";
            referencedColumns: ["id"];
          },
        ];
      };
      studios: {
        Row: {
          created_at: string;
          health: number;
          id: string;
          mrr: number;
          name: string;
          owner_email: string | null;
          plan: string;
          status: string;
          storage_gb: number;
          updated_at: string;
          users_count: number;
        };
        Insert: {
          created_at?: string;
          health?: number;
          id?: string;
          mrr?: number;
          name: string;
          owner_email?: string | null;
          plan?: string;
          status?: string;
          storage_gb?: number;
          updated_at?: string;
          users_count?: number;
        };
        Update: {
          created_at?: string;
          health?: number;
          id?: string;
          mrr?: number;
          name?: string;
          owner_email?: string | null;
          plan?: string;
          status?: string;
          storage_gb?: number;
          updated_at?: string;
          users_count?: number;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          plan: string;
          renews_at: string | null;
          status: string;
          studio_id: string | null;
          updated_at: string;
        };
        Insert: {
          amount?: number;
          created_at?: string;
          id?: string;
          plan: string;
          renews_at?: string | null;
          status?: string;
          studio_id?: string | null;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          plan?: string;
          renews_at?: string | null;
          status?: string;
          studio_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_studio_id_fkey";
            columns: ["studio_id"];
            isOneToOne: false;
            referencedRelation: "studios";
            referencedColumns: ["id"];
          },
        ];
      };
      support_tickets: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          priority: string;
          requester_email: string | null;
          status: string;
          studio_id: string | null;
          subject: string;
          updated_at: string;
        };
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          priority?: string;
          requester_email?: string | null;
          status?: string;
          studio_id?: string | null;
          subject: string;
          updated_at?: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          priority?: string;
          requester_email?: string | null;
          status?: string;
          studio_id?: string | null;
          subject?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "support_tickets_studio_id_fkey";
            columns: ["studio_id"];
            isOneToOne: false;
            referencedRelation: "studios";
            referencedColumns: ["id"];
          },
        ];
      };
      team_attendance: {
        Row: {
          studio_id: string | null;
          created_at: string;
          day: string;
          id: string;
          member_id: string;
          note: string | null;
          owner_id: string;
          status: string;
        };
        Insert: {
          studio_id?: string | null;
          created_at?: string;
          day?: string;
          id?: string;
          member_id: string;
          note?: string | null;
          owner_id: string;
          status?: string;
        };
        Update: {
          studio_id?: string | null;
          created_at?: string;
          day?: string;
          id?: string;
          member_id?: string;
          note?: string | null;
          owner_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_attendance_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "team_members";
            referencedColumns: ["id"];
          },
        ];
      };
      team_members: {
        Row: {
          studio_id: string | null;
          base_salary: number | null;
          city: string | null;
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          jobs_count: number;
          load_pct: number;
          notes: string | null;
          owner_id: string;
          phone: string | null;
          rating: number | null;
          role: string;
          status: string;
          tint: string | null;
          updated_at: string;
        };
        Insert: {
          studio_id?: string | null;
          base_salary?: number | null;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          full_name: string;
          id?: string;
          jobs_count?: number;
          load_pct?: number;
          notes?: string | null;
          owner_id: string;
          phone?: string | null;
          rating?: number | null;
          role?: string;
          status?: string;
          tint?: string | null;
          updated_at?: string;
        };
        Update: {
          studio_id?: string | null;
          base_salary?: number | null;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          jobs_count?: number;
          load_pct?: number;
          notes?: string | null;
          owner_id?: string;
          phone?: string | null;
          rating?: number | null;
          role?: string;
          status?: string;
          tint?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      templates: {
        Row: {
          category: string;
          created_at: string;
          id: string;
          name: string;
          preview_url: string | null;
          published: boolean;
          updated_at: string;
          uses: number;
        };
        Insert: {
          category?: string;
          created_at?: string;
          id?: string;
          name: string;
          preview_url?: string | null;
          published?: boolean;
          updated_at?: string;
          uses?: number;
        };
        Update: {
          category?: string;
          created_at?: string;
          id?: string;
          name?: string;
          preview_url?: string | null;
          published?: boolean;
          updated_at?: string;
          uses?: number;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      vendor_quotes: {
        Row: {
          budget: number | null;
          created_at: string;
          event_date: string | null;
          id: string;
          message: string | null;
          requester_id: string;
          status: string;
          vendor_id: string;
        };
        Insert: {
          budget?: number | null;
          created_at?: string;
          event_date?: string | null;
          id?: string;
          message?: string | null;
          requester_id: string;
          status?: string;
          vendor_id: string;
        };
        Update: {
          budget?: number | null;
          created_at?: string;
          event_date?: string | null;
          id?: string;
          message?: string | null;
          requester_id?: string;
          status?: string;
          vendor_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vendor_quotes_vendor_id_fkey";
            columns: ["vendor_id"];
            isOneToOne: false;
            referencedRelation: "marketplace_vendors";
            referencedColumns: ["id"];
          },
        ];
      };
      wedding_invites: {
        Row: {
          studio_id: string | null;
          channels: Json;
          couple_a: string;
          couple_b: string;
          created_at: string;
          id: string;
          owner_id: string;
          recipient_count: number;
          rsvp_slug: string;
          status: string;
          template: string;
          updated_at: string;
          venue: string;
          version: number;
          wedding_date: string | null;
        };
        Insert: {
          studio_id?: string | null;
          channels?: Json;
          couple_a?: string;
          couple_b?: string;
          created_at?: string;
          id?: string;
          owner_id: string;
          recipient_count?: number;
          rsvp_slug?: string;
          status?: string;
          template?: string;
          updated_at?: string;
          venue?: string;
          version?: number;
          wedding_date?: string | null;
        };
        Update: {
          studio_id?: string | null;
          channels?: Json;
          couple_a?: string;
          couple_b?: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          recipient_count?: number;
          rsvp_slug?: string;
          status?: string;
          template?: string;
          updated_at?: string;
          venue?: string;
          version?: number;
          wedding_date?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      enqueue_derivative_jobs: {
        Args: { _asset: string };
        Returns: {
          asset_id: string;
          attempts: number;
          created_at: string;
          error: string | null;
          id: string;
          kind: string;
          output_path: string | null;
          owner_id: string;
          status: string;
          updated_at: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "storage_pipeline_jobs";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      ensure_default_pipeline: { Args: { _user: string }; Returns: string };
      has_role: {
        Args: {
          _role: string;
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: [] as never[],
    },
  },
} as const;
