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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      action_attempts: {
        Row: {
          action: string
          environment: string
          expires_at: string
          used: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          environment: string
          expires_at: string
          used?: number
          user_id: string
        }
        Update: {
          action?: string
          environment?: string
          expires_at?: string
          used?: number
          user_id?: string
        }
        Relationships: []
      }
      affiliate_account_tokens: {
        Row: {
          access_expires_at: string
          access_token: string
          account_id: string
          linked_at: string
          refresh_expires_at: string
          refresh_token: string
          renewal_owner: string | null
          renewal_until: string | null
        }
        ComputedFields: never
        Insert: {
          access_expires_at: string
          access_token: string
          account_id: string
          linked_at?: string
          refresh_expires_at: string
          refresh_token: string
          renewal_owner?: string | null
          renewal_until?: string | null
        }
        Update: {
          access_expires_at?: string
          access_token?: string
          account_id?: string
          linked_at?: string
          refresh_expires_at?: string
          refresh_token?: string
          renewal_owner?: string | null
          renewal_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_account_tokens_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: true
            referencedRelation: "affiliate_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_accounts: {
        Row: {
          created_at: string
          creator_open_id: string
          environment: string
          id: string
          linked_at: string
          permissions: string[] | null
          profile_read_at: string | null
          scopes: string[]
          social_account_id: string | null
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_open_id: string
          environment: string
          id?: string
          linked_at?: string
          permissions?: string[] | null
          profile_read_at?: string | null
          scopes: string[]
          social_account_id?: string | null
          user_id: string
          username?: string | null
        }
        Update: {
          created_at?: string
          creator_open_id?: string
          environment?: string
          id?: string
          linked_at?: string
          permissions?: string[] | null
          profile_read_at?: string | null
          scopes?: string[]
          social_account_id?: string | null
          user_id?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_accounts_social_account_id_user_id_environment_fkey"
            columns: ["social_account_id", "user_id", "environment"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id", "user_id", "environment"]
          },
        ]
      }
      ai_model_image_prices: {
        Row: {
          created_at: string
          id: string
          image_size: string
          model_id: string
          sort_order: number
          sparks: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_size: string
          model_id: string
          sort_order?: number
          sparks: number
        }
        Update: {
          created_at?: string
          id?: string
          image_size?: string
          model_id?: string
          sort_order?: number
          sparks?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_image_prices_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_model_text_prices: {
        Row: {
          created_at: string
          id: string
          job_kind: string
          model_id: string
          sort_order: number
          sparks: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_kind: string
          model_id: string
          sort_order?: number
          sparks: number
        }
        Update: {
          created_at?: string
          id?: string
          job_kind?: string
          model_id?: string
          sort_order?: number
          sparks?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_text_prices_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_model_video_prices: {
        Row: {
          created_at: string
          duration_seconds: number
          id: string
          model_id: string
          real_cost_cents: number
          resolution: string
          sort_order: number
          sparks: number
          with_audio: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds: number
          id?: string
          model_id: string
          real_cost_cents: number
          resolution: string
          sort_order?: number
          sparks: number
          with_audio?: boolean
        }
        Update: {
          created_at?: string
          duration_seconds?: number
          id?: string
          model_id?: string
          real_cost_cents?: number
          resolution?: string
          sort_order?: number
          sparks?: number
          with_audio?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_video_prices_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_models: {
        Row: {
          aspect_ratios: string[] | null
          capabilities: string[]
          created_at: string
          display_name: string
          enabled: boolean
          extraction_sparks: number | null
          id: string
          image_sparks: number | null
          is_default: boolean
          is_product_reading_default: boolean
          model_family: string | null
          model_line: string | null
          provider_id: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          aspect_ratios?: string[] | null
          capabilities?: string[]
          created_at?: string
          display_name: string
          enabled?: boolean
          extraction_sparks?: number | null
          id?: string
          image_sparks?: number | null
          is_default?: boolean
          is_product_reading_default?: boolean
          model_family?: string | null
          model_line?: string | null
          provider_id: string
          slug: string
          sort_order?: number
        }
        Update: {
          aspect_ratios?: string[] | null
          capabilities?: string[]
          created_at?: string
          display_name?: string
          enabled?: boolean
          extraction_sparks?: number | null
          id?: string
          image_sparks?: number | null
          is_default?: boolean
          is_product_reading_default?: boolean
          model_family?: string | null
          model_line?: string | null
          provider_id?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_models_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_providers: {
        Row: {
          created_at: string
          display_name: string
          enabled: boolean
          env_var_name: string
          id: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          enabled?: boolean
          env_var_name: string
          id?: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          enabled?: boolean
          env_var_name?: string
          id?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      asset_montage_parts: {
        Row: {
          created_at: string
          montage_asset_id: string
          ordem: number
          part_asset_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          montage_asset_id: string
          ordem: number
          part_asset_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          montage_asset_id?: string
          ordem?: number
          part_asset_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_montage_parts_montage_asset_id_fkey"
            columns: ["montage_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_montage_parts_part_asset_id_fkey"
            columns: ["part_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          byte_size: number | null
          created_at: string
          derived_from_asset_id: string | null
          derived_from_ms: number | null
          duration_ms: number | null
          height: number | null
          id: string
          kind: Database["public"]["Enums"]["asset_kind"]
          label: string | null
          mime_type: string
          project_id: string | null
          source: Database["public"]["Enums"]["asset_source"]
          storage_bucket: string
          storage_path: string
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          byte_size?: number | null
          created_at?: string
          derived_from_asset_id?: string | null
          derived_from_ms?: number | null
          duration_ms?: number | null
          height?: number | null
          id?: string
          kind: Database["public"]["Enums"]["asset_kind"]
          label?: string | null
          mime_type: string
          project_id?: string | null
          source: Database["public"]["Enums"]["asset_source"]
          storage_bucket?: string
          storage_path: string
          user_id: string
          width?: number | null
        }
        Update: {
          byte_size?: number | null
          created_at?: string
          derived_from_asset_id?: string | null
          derived_from_ms?: number | null
          duration_ms?: number | null
          height?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["asset_kind"]
          label?: string | null
          mime_type?: string
          project_id?: string | null
          source?: Database["public"]["Enums"]["asset_source"]
          storage_bucket?: string
          storage_path?: string
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_derived_from_asset_id_fkey"
            columns: ["derived_from_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cta_library: {
        Row: {
          canal: string
          created_at: string
          enabled: boolean
          hint: string | null
          id: string
          momento: string
          sort_order: number
          texto_pt: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          created_at?: string
          enabled?: boolean
          hint?: string | null
          id: string
          momento: string
          sort_order?: number
          texto_pt: string
        }
        Update: {
          canal?: string
          created_at?: string
          enabled?: boolean
          hint?: string | null
          id?: string
          momento?: string
          sort_order?: number
          texto_pt?: string
        }
        Relationships: []
      }
      entities: {
        Row: {
          active_version_id: string | null
          archived_at: string | null
          cover_asset_id: string | null
          created_at: string
          display_name: string
          handle: string
          id: string
          kind: Database["public"]["Enums"]["entity_kind"]
          sheet: NonNullable<Json>
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          active_version_id?: string | null
          archived_at?: string | null
          cover_asset_id?: string | null
          created_at?: string
          display_name: string
          handle: string
          id?: string
          kind: Database["public"]["Enums"]["entity_kind"]
          sheet?: NonNullable<Json>
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          active_version_id?: string | null
          archived_at?: string | null
          cover_asset_id?: string | null
          created_at?: string
          display_name?: string
          handle?: string
          id?: string
          kind?: Database["public"]["Enums"]["entity_kind"]
          sheet?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "entities_active_version_belongs_to_entity"
            columns: ["active_version_id", "id"]
            isOneToOne: false
            referencedRelation: "entity_versions"
            referencedColumns: ["id", "entity_id"]
          },
          {
            foreignKeyName: "entities_cover_asset_id_fkey"
            columns: ["cover_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_images: {
        Row: {
          asset_id: string
          created_at: string
          entity_id: string
          role: string | null
          sort_order: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          created_at?: string
          entity_id: string
          role?: string | null
          sort_order?: number
          user_id: string
        }
        Update: {
          asset_id?: string
          created_at?: string
          entity_id?: string
          role?: string | null
          sort_order?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entity_images_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_images_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_versions: {
        Row: {
          created_at: string
          entity_id: string
          id: string
          label: string | null
          sheet: NonNullable<Json>
          user_id: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          id?: string
          label?: string | null
          sheet: NonNullable<Json>
          user_id: string
          version_number: number
        }
        Update: {
          created_at?: string
          entity_id?: string
          id?: string
          label?: string | null
          sheet?: NonNullable<Json>
          user_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "entity_versions_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      extractions: {
        Row: {
          created_at: string
          entity_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          model_id: string
          node_id: string | null
          output_tokens: number | null
          project_id: string | null
          reading: Json | null
          real_cost_cents: number | null
          reference_asset_id: string | null
          source: Database["public"]["Enums"]["extraction_source"]
          source_text: string | null
          sparks_charged: number
          status: Database["public"]["Enums"]["extraction_status"]
          subject: string
          summary: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          error_message?: string | null
          id?: string
          input_tokens?: number | null
          model_id: string
          node_id?: string | null
          output_tokens?: number | null
          project_id?: string | null
          reading?: Json | null
          real_cost_cents?: number | null
          reference_asset_id?: string | null
          source: Database["public"]["Enums"]["extraction_source"]
          source_text?: string | null
          sparks_charged?: number
          status: Database["public"]["Enums"]["extraction_status"]
          subject?: string
          summary?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          error_message?: string | null
          id?: string
          input_tokens?: number | null
          model_id?: string
          node_id?: string | null
          output_tokens?: number | null
          project_id?: string | null
          reading?: Json | null
          real_cost_cents?: number | null
          reference_asset_id?: string | null
          source?: Database["public"]["Enums"]["extraction_source"]
          source_text?: string | null
          sparks_charged?: number
          status?: Database["public"]["Enums"]["extraction_status"]
          subject?: string
          summary?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "extractions_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extractions_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extractions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extractions_reference_asset_id_fkey"
            columns: ["reference_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      generations: {
        Row: {
          completed_at: string | null
          cost_charged_cents: number
          cost_real_cents: number
          created_at: string
          entity_id: string | null
          entity_version_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          media_kind: Database["public"]["Enums"]["media_kind"]
          model: string
          model_id: string | null
          node_id: string | null
          output_tokens: number | null
          params: NonNullable<Json>
          project_id: string | null
          prompt_compiled: Json | null
          prompt_user_pt: string | null
          provider: string
          provider_job_id: string | null
          result_asset_id: string | null
          scene_id: string | null
          sheet_source: string | null
          sparks_charged: number
          started_at: string | null
          status: Database["public"]["Enums"]["generation_status"]
          summary: Json | null
          updated_at: string
          user_id: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          cost_charged_cents?: number
          cost_real_cents?: number
          created_at?: string
          entity_id?: string | null
          entity_version_id?: string | null
          error_message?: string | null
          id?: string
          input_tokens?: number | null
          media_kind?: Database["public"]["Enums"]["media_kind"]
          model: string
          model_id?: string | null
          node_id?: string | null
          output_tokens?: number | null
          params?: NonNullable<Json>
          project_id?: string | null
          prompt_compiled?: Json | null
          prompt_user_pt?: string | null
          provider: string
          provider_job_id?: string | null
          result_asset_id?: string | null
          scene_id?: string | null
          sheet_source?: string | null
          sparks_charged?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["generation_status"]
          summary?: Json | null
          updated_at?: string
          user_id: string
          workflow_id?: string | null
        }
        Update: {
          completed_at?: string | null
          cost_charged_cents?: number
          cost_real_cents?: number
          created_at?: string
          entity_id?: string | null
          entity_version_id?: string | null
          error_message?: string | null
          id?: string
          input_tokens?: number | null
          media_kind?: Database["public"]["Enums"]["media_kind"]
          model?: string
          model_id?: string | null
          node_id?: string | null
          output_tokens?: number | null
          params?: NonNullable<Json>
          project_id?: string | null
          prompt_compiled?: Json | null
          prompt_user_pt?: string | null
          provider?: string
          provider_job_id?: string | null
          result_asset_id?: string | null
          scene_id?: string | null
          sheet_source?: string | null
          sparks_charged?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["generation_status"]
          summary?: Json | null
          updated_at?: string
          user_id?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "generations_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generations_entity_version_id_fkey"
            columns: ["entity_version_id"]
            isOneToOne: false
            referencedRelation: "entity_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generations_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generations_result_asset_id_fkey"
            columns: ["result_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generations_scene_belongs_to_user"
            columns: ["scene_id", "user_id"]
            isOneToOne: false
            referencedRelation: "storyboard_scenes"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "generations_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_transactions: {
        Row: {
          amount_cents: number
          cost_charged_cents: number | null
          cost_real_cents: number | null
          created_at: string
          description: string | null
          extraction_id: string | null
          generation_id: string | null
          id: string
          kind: Database["public"]["Enums"]["ledger_kind"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          cost_charged_cents?: number | null
          cost_real_cents?: number | null
          created_at?: string
          description?: string | null
          extraction_id?: string | null
          generation_id?: string | null
          id?: string
          kind: Database["public"]["Enums"]["ledger_kind"]
          user_id: string
        }
        Update: {
          amount_cents?: number
          cost_charged_cents?: number | null
          cost_real_cents?: number | null
          created_at?: string
          description?: string | null
          extraction_id?: string | null
          generation_id?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["ledger_kind"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_transactions_extraction_id_fkey"
            columns: ["extraction_id"]
            isOneToOne: false
            referencedRelation: "extractions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_transactions_generation_id_fkey"
            columns: ["generation_id"]
            isOneToOne: false
            referencedRelation: "generations"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          expires_at: string
          key: string
          used: number
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          key: string
          used?: number
        }
        Update: {
          expires_at?: string
          key?: string
          used?: number
        }
        Relationships: []
      }
      platform_owners: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_entities: {
        Row: {
          created_at: string
          entity_id: string
          project_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_entities_entity_belongs_to_user"
            columns: ["entity_id", "user_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "project_entities_project_belongs_to_user"
            columns: ["project_id", "user_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      project_social_accounts: {
        Row: {
          account_id: string
          environment: string
          project_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          environment: string
          project_id: string
          user_id: string
        }
        Update: {
          account_id?: string
          environment?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_social_accounts_account_id_user_id_environment_fkey"
            columns: ["account_id", "user_id", "environment"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id", "user_id", "environment"]
          },
          {
            foreignKeyName: "project_social_accounts_project_id_user_id_fkey"
            columns: ["project_id", "user_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      projects: {
        Row: {
          archived_at: string | null
          created_at: string
          flow_status: NonNullable<Json>
          id: string
          name: string
          sort_order: number
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          flow_status?: NonNullable<Json>
          id?: string
          name: string
          sort_order?: number
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          flow_status?: NonNullable<Json>
          id?: string
          name?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_styles: {
        Row: {
          base_style: string
          before_path: string | null
          created_at: string
          example_mime: string
          example_path: string
          from_generation_id: string | null
          id: string
          image_choice: Json | null
          image_extra_pt: string | null
          published: boolean
          published_at: string | null
          recipe_version: string | null
          title: string
          user_id: string
          video_choice: Json | null
          video_extra_pt: string | null
        }
        ComputedFields: never
        Insert: {
          base_style: string
          before_path?: string | null
          created_at?: string
          example_mime: string
          example_path: string
          from_generation_id?: string | null
          id?: string
          image_choice?: Json | null
          image_extra_pt?: string | null
          published?: boolean
          published_at?: string | null
          recipe_version?: string | null
          title: string
          user_id: string
          video_choice?: Json | null
          video_extra_pt?: string | null
        }
        Update: {
          base_style?: string
          before_path?: string | null
          created_at?: string
          example_mime?: string
          example_path?: string
          from_generation_id?: string | null
          id?: string
          image_choice?: Json | null
          image_extra_pt?: string | null
          published?: boolean
          published_at?: string | null
          recipe_version?: string | null
          title?: string
          user_id?: string
          video_choice?: Json | null
          video_extra_pt?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_styles_from_generation_id_fkey"
            columns: ["from_generation_id"]
            isOneToOne: false
            referencedRelation: "generations"
            referencedColumns: ["id"]
          },
        ]
      }
      social_account_tokens: {
        Row: {
          access_expires_at: string
          access_token: string
          account_id: string
          refresh_expires_at: string
          refresh_token: string
          renewal_owner: string | null
          renewal_until: string | null
        }
        ComputedFields: never
        Insert: {
          access_expires_at: string
          access_token: string
          account_id: string
          refresh_expires_at: string
          refresh_token: string
          renewal_owner?: string | null
          renewal_until?: string | null
        }
        Update: {
          access_expires_at?: string
          access_token?: string
          account_id?: string
          refresh_expires_at?: string
          refresh_token?: string
          renewal_owner?: string | null
          renewal_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_account_tokens_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: true
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_accounts: {
        Row: {
          checked_at: string
          created_at: string
          delete_by: string | null
          display_name: string | null
          environment: string
          id: string
          open_id: string
          platform: string
          scopes: string[]
          status: string
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          created_at?: string
          delete_by?: string | null
          display_name?: string | null
          environment: string
          id: string
          open_id: string
          platform?: string
          scopes: string[]
          status: string
          user_id: string
          username?: string | null
        }
        Update: {
          checked_at?: string
          created_at?: string
          delete_by?: string | null
          display_name?: string | null
          environment?: string
          id?: string
          open_id?: string
          platform?: string
          scopes?: string[]
          status?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          account_id: string
          asset_id: string
          choices: NonNullable<Json>
          created_at: string
          delivered_at: string | null
          id: string
          publish_id: string | null
          reason: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          asset_id: string
          choices: NonNullable<Json>
          created_at?: string
          delivered_at?: string | null
          id: string
          publish_id?: string | null
          reason?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          asset_id?: string
          choices?: NonNullable<Json>
          created_at?: string
          delivered_at?: string | null
          id?: string
          publish_id?: string | null
          reason?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_posts_account_id_user_id_fkey"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      storyboard_scenes: {
        Row: {
          acao: string
          cenario: string
          created_at: string
          cta_id: string | null
          cta_texto: string | null
          duracao_segundos: number
          edited_at: string | null
          enquadramento: string
          fala: string | null
          id: string
          imagem_aprovada_asset_id: string | null
          movimento: string
          ordem: number
          personagem_handle: string | null
          produto: string | null
          status: string
          storyboard_id: string
          transicao: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          cenario: string
          created_at?: string
          cta_id?: string | null
          cta_texto?: string | null
          duracao_segundos?: number
          edited_at?: string | null
          enquadramento: string
          fala?: string | null
          id?: string
          imagem_aprovada_asset_id?: string | null
          movimento?: string
          ordem: number
          personagem_handle?: string | null
          produto?: string | null
          status?: string
          storyboard_id: string
          transicao?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          acao?: string
          cenario?: string
          created_at?: string
          cta_id?: string | null
          cta_texto?: string | null
          duracao_segundos?: number
          edited_at?: string | null
          enquadramento?: string
          fala?: string | null
          id?: string
          imagem_aprovada_asset_id?: string | null
          movimento?: string
          ordem?: number
          personagem_handle?: string | null
          produto?: string | null
          status?: string
          storyboard_id?: string
          transicao?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "storyboard_scenes_aprovada_belongs_to_user"
            columns: ["imagem_aprovada_asset_id", "user_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "storyboard_scenes_belongs_to_user"
            columns: ["storyboard_id", "user_id"]
            isOneToOne: false
            referencedRelation: "storyboards"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      storyboards: {
        Row: {
          ajuste: string | null
          canal: string
          cenas_no_original: number | null
          created_at: string
          entity_id: string | null
          estilo: string
          formato: string
          genero: string
          id: string
          ideia: string
          node_id: string
          project_id: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ajuste?: string | null
          canal: string
          cenas_no_original?: number | null
          created_at?: string
          entity_id?: string | null
          estilo: string
          formato: string
          genero: string
          id?: string
          ideia: string
          node_id: string
          project_id: string
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ajuste?: string | null
          canal?: string
          cenas_no_original?: number | null
          created_at?: string
          entity_id?: string | null
          estilo?: string
          formato?: string
          genero?: string
          id?: string
          ideia?: string
          node_id?: string
          project_id?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "storyboards_entity_belongs_to_user"
            columns: ["entity_id", "user_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "storyboards_project_belongs_to_user"
            columns: ["project_id", "user_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance_cents: number
          created_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance_cents?: number
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance_cents?: number
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workflows: {
        Row: {
          created_at: string
          graph: NonNullable<Json>
          id: string
          name: string
          project_id: string
          sort_order: number
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          graph?: NonNullable<Json>
          id?: string
          name?: string
          project_id: string
          sort_order?: number
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          graph?: NonNullable<Json>
          id?: string
          name?: string
          project_id?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "workflows_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assert_product_reading_catalog: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      attach_video_job: {
        Args: {
          p_generation_id: string
          p_provider_job_id: string
          p_provider_urls?: Json
        }
        Returns: {
          completed_at: string | null
          cost_charged_cents: number
          cost_real_cents: number
          created_at: string
          entity_id: string | null
          entity_version_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          media_kind: Database["public"]["Enums"]["media_kind"]
          model: string
          model_id: string | null
          node_id: string | null
          output_tokens: number | null
          params: NonNullable<Json>
          project_id: string | null
          prompt_compiled: Json | null
          prompt_user_pt: string | null
          provider: string
          provider_job_id: string | null
          result_asset_id: string | null
          scene_id: string | null
          sheet_source: string | null
          sparks_charged: number
          started_at: string | null
          status: Database["public"]["Enums"]["generation_status"]
          summary: Json | null
          updated_at: string
          user_id: string
          workflow_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "generations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      begin_social_unlink: {
        Args: { p_account_id: string; p_environment: string; p_user_id: string }
        Returns: boolean
      }
      cents_per_spark: { Args: Record<PropertyKey, never>; Returns: number }
      complete_video_generation: {
        Args: {
          p_error_message?: string
          p_generation_id: string
          p_provider_job_id: string
          p_real_cost_cents?: number
          p_result_asset_id?: string
          p_status: Database["public"]["Enums"]["generation_status"]
        }
        Returns: {
          completed_at: string | null
          cost_charged_cents: number
          cost_real_cents: number
          created_at: string
          entity_id: string | null
          entity_version_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          media_kind: Database["public"]["Enums"]["media_kind"]
          model: string
          model_id: string | null
          node_id: string | null
          output_tokens: number | null
          params: NonNullable<Json>
          project_id: string | null
          prompt_compiled: Json | null
          prompt_user_pt: string | null
          provider: string
          provider_job_id: string | null
          result_asset_id: string | null
          scene_id: string | null
          sheet_source: string | null
          sparks_charged: number
          started_at: string | null
          status: Database["public"]["Enums"]["generation_status"]
          summary: Json | null
          updated_at: string
          user_id: string
          workflow_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "generations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_character: { Args: { p_entity_id: string }; Returns: boolean }
      flow_status_now: { Args: { p_project: string }; Returns: Json }
      project_status_now: {
        Args: { p_project: string }
        Returns: Database["public"]["Enums"]["project_status"]
      }
      record_extraction: {
        Args: {
          p_entity_id: string
          p_error_message?: string
          p_input_tokens?: number
          p_model_id: string
          p_output_tokens?: number
          p_real_cost_cents?: number
          p_reference_asset_id?: string
          p_source: Database["public"]["Enums"]["extraction_source"]
          p_source_text?: string
          p_status: Database["public"]["Enums"]["extraction_status"]
          p_summary?: Json
        }
        Returns: {
          created_at: string
          entity_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          model_id: string
          node_id: string | null
          output_tokens: number | null
          project_id: string | null
          reading: Json | null
          real_cost_cents: number | null
          reference_asset_id: string | null
          source: Database["public"]["Enums"]["extraction_source"]
          source_text: string | null
          sparks_charged: number
          status: Database["public"]["Enums"]["extraction_status"]
          subject: string
          summary: Json | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "extractions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_generation: {
        Args: {
          p_entity_id?: string
          p_entity_version_id?: string
          p_error_message?: string
          p_image_size?: string
          p_input_tokens?: number
          p_job_kind?: string
          p_media_kind?: Database["public"]["Enums"]["media_kind"]
          p_model_id: string
          p_node_id?: string
          p_output_tokens?: number
          p_params?: Json
          p_project_id?: string
          p_prompt_compiled?: Json
          p_prompt_user_pt?: string
          p_real_cost_cents?: number
          p_result_asset_id?: string
          p_scene_id?: string
          p_sheet_source?: string
          p_status: Database["public"]["Enums"]["generation_status"]
          p_summary?: Json
          p_workflow_id?: string
        }
        Returns: {
          completed_at: string | null
          cost_charged_cents: number
          cost_real_cents: number
          created_at: string
          entity_id: string | null
          entity_version_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          media_kind: Database["public"]["Enums"]["media_kind"]
          model: string
          model_id: string | null
          node_id: string | null
          output_tokens: number | null
          params: NonNullable<Json>
          project_id: string | null
          prompt_compiled: Json | null
          prompt_user_pt: string | null
          provider: string
          provider_job_id: string | null
          result_asset_id: string | null
          scene_id: string | null
          sheet_source: string | null
          sparks_charged: number
          started_at: string | null
          status: Database["public"]["Enums"]["generation_status"]
          summary: Json | null
          updated_at: string
          user_id: string
          workflow_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "generations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_montage: {
        Args: {
          p_byte_size: number
          p_duration_ms: number
          p_height: number
          p_label?: string
          p_part_asset_ids: string[]
          p_project_id: string
          p_storage_path: string
          p_width: number
        }
        Returns: {
          byte_size: number | null
          created_at: string
          derived_from_asset_id: string | null
          derived_from_ms: number | null
          duration_ms: number | null
          height: number | null
          id: string
          kind: Database["public"]["Enums"]["asset_kind"]
          label: string | null
          mime_type: string
          project_id: string | null
          source: Database["public"]["Enums"]["asset_source"]
          storage_bucket: string
          storage_path: string
          user_id: string
          width: number | null
        }
        SetofOptions: {
          from: "*"
          to: "assets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_product_reading: {
        Args: {
          p_error_message?: string
          p_input_tokens?: number
          p_model_id: string
          p_node_id: string
          p_output_tokens?: number
          p_project_id: string
          p_reading?: Json
          p_real_cost_cents?: number
          p_reference_asset_id: string
          p_status: Database["public"]["Enums"]["extraction_status"]
          p_summary?: Json
        }
        Returns: {
          created_at: string
          entity_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          model_id: string
          node_id: string | null
          output_tokens: number | null
          project_id: string | null
          reading: Json | null
          real_cost_cents: number | null
          reference_asset_id: string | null
          source: Database["public"]["Enums"]["extraction_source"]
          source_text: string | null
          sparks_charged: number
          status: Database["public"]["Enums"]["extraction_status"]
          subject: string
          summary: Json | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "extractions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      refuse_social_renewal: {
        Args: { p_account_id: string; p_owner: string }
        Returns: boolean
      }
      reserve_social_post: {
        Args: {
          p_account_id: string
          p_asset_id: string
          p_choices: Json
          p_environment: string
          p_post_id: string
          p_user_id: string
        }
        Returns: string
      }
      save_affiliate_account: {
        Args: {
          p_access_expires_at: string
          p_access_token: string
          p_creator_open_id: string
          p_environment: string
          p_refresh_expires_at: string
          p_refresh_token: string
          p_scopes: string[]
          p_social_account_id: string
          p_user_id: string
        }
        Returns: {
          created_at: string
          creator_open_id: string
          environment: string
          id: string
          linked_at: string
          permissions: string[] | null
          profile_read_at: string | null
          scopes: string[]
          social_account_id: string | null
          user_id: string
          username: string | null
        }
        SetofOptions: {
          from: "*"
          to: "affiliate_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      save_entity_version: {
        Args: { p_entity_id: string; p_label?: string }
        Returns: {
          created_at: string
          entity_id: string
          id: string
          label: string | null
          sheet: NonNullable<Json>
          user_id: string
          version_number: number
        }
        SetofOptions: {
          from: "*"
          to: "entity_versions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      save_social_account: {
        Args: {
          p_access_expires_at: string
          p_access_token: string
          p_account_id: string
          p_environment: string
          p_open_id: string
          p_refresh_expires_at: string
          p_refresh_token: string
          p_relink: boolean
          p_scopes: string[]
          p_user_id: string
        }
        Returns: string
      }
      set_style_published: {
        Args: { p_published: boolean; p_style_id: string }
        Returns: boolean
      }
      submit_video_generation: {
        Args: {
          p_duration_seconds: number
          p_model_id: string
          p_node_id: string
          p_params?: Json
          p_project_id: string
          p_prompt_compiled?: Json
          p_prompt_user_pt?: string
          p_resolution: string
          p_scene_id?: string
          p_summary?: Json
          p_with_audio?: boolean
          p_workflow_id?: string
        }
        Returns: {
          completed_at: string | null
          cost_charged_cents: number
          cost_real_cents: number
          created_at: string
          entity_id: string | null
          entity_version_id: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          media_kind: Database["public"]["Enums"]["media_kind"]
          model: string
          model_id: string | null
          node_id: string | null
          output_tokens: number | null
          params: NonNullable<Json>
          project_id: string | null
          prompt_compiled: Json | null
          prompt_user_pt: string | null
          provider: string
          provider_job_id: string | null
          result_asset_id: string | null
          scene_id: string | null
          sheet_source: string | null
          sparks_charged: number
          started_at: string | null
          status: Database["public"]["Enums"]["generation_status"]
          summary: Json | null
          updated_at: string
          user_id: string
          workflow_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "generations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      take_action_attempt: {
        Args: {
          p_action: string
          p_environment: string
          p_limit: number
          p_user_id: string
          p_window_seconds: number
        }
        Returns: boolean
      }
      take_login_attempt: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: number
      }
      workflow_status_now: {
        Args: { p_workflow: string }
        Returns: Database["public"]["Enums"]["project_status"]
      }
    }
    Enums: {
      asset_kind: "image" | "video" | "audio"
      asset_source: "upload" | "generation"
      entity_kind: "character" | "product" | "scene" | "outfit" | "accessory"
      extraction_source: "photo" | "text"
      extraction_status: "succeeded" | "failed"
      generation_status:
        | "queued"
        | "running"
        | "succeeded"
        | "failed"
        | "canceled"
      ledger_kind: "deposit" | "debit" | "refund" | "adjustment"
      media_kind: "image" | "video" | "text"
      project_status: "idle" | "generating" | "generated" | "error"
    }
    CompositeTypes: {
      [_ in never]: never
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
      asset_kind: ["image", "video", "audio"],
      asset_source: ["upload", "generation"],
      entity_kind: ["character", "product", "scene", "outfit", "accessory"],
      extraction_source: ["photo", "text"],
      extraction_status: ["succeeded", "failed"],
      generation_status: [
        "queued",
        "running",
        "succeeded",
        "failed",
        "canceled",
      ],
      ledger_kind: ["deposit", "debit", "refund", "adjustment"],
      media_kind: ["image", "video", "text"],
      project_status: ["idle", "generating", "generated", "error"],
    },
  },
} as const
