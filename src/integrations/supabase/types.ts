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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          id: string
          password_hash: string
          username: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          link_url: string | null
          meta_description: string | null
          meta_title: string | null
          page: string | null
          page_location: string | null
          priority: number | null
          sort_order: number
          subtitle: string | null
          title: string
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          page?: string | null
          page_location?: string | null
          priority?: number | null
          sort_order?: number
          subtitle?: string | null
          title?: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          page?: string | null
          page_location?: string | null
          priority?: number | null
          sort_order?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image: string | null
          image_url: string | null
          is_active: boolean
          is_featured: boolean
          name: string
          parent_id: string | null
          price: number | null
          show_in_premium_collection: boolean
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          name: string
          parent_id?: string | null
          price?: number | null
          show_in_premium_collection?: boolean
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          name?: string
          parent_id?: string | null
          price?: number | null
          show_in_premium_collection?: boolean
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          created_at: string
          email: string | null
          enquiry_type: string | null
          id: string
          message: string | null
          name: string
          notes: string | null
          phone: string | null
          product_features: string[] | null
          product_id: string | null
          product_name: string | null
          product_price: string | null
          product_weight: string | null
          scheme_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          enquiry_type?: string | null
          id?: string
          message?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          product_features?: string[] | null
          product_id?: string | null
          product_name?: string | null
          product_price?: string | null
          product_weight?: string | null
          scheme_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          enquiry_type?: string | null
          id?: string
          message?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          product_features?: string[] | null
          product_id?: string | null
          product_name?: string | null
          product_price?: string | null
          product_weight?: string | null
          scheme_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      jewelry_schemes: {
        Row: {
          benefits: string | null
          created_at: string
          description: string | null
          duration: string | null
          features: string[] | null
          id: string
          image: string | null
          image_url: string | null
          is_active: boolean
          min_amount: string | null
          name: string
          scheme_type: string | null
          sort_order: number
          subtitle: string | null
          title: string | null
        }
        Insert: {
          benefits?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          features?: string[] | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          min_amount?: string | null
          name: string
          scheme_type?: string | null
          sort_order?: number
          subtitle?: string | null
          title?: string | null
        }
        Update: {
          benefits?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          features?: string[] | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          min_amount?: string | null
          name?: string
          scheme_type?: string | null
          sort_order?: number
          subtitle?: string | null
          title?: string | null
        }
        Relationships: []
      }
      page_content: {
        Row: {
          button_text: string | null
          button_url: string | null
          content: Json | null
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          page_name: string
          page_slug: string | null
          section_name: string
          section_type: string | null
          sort_order: number
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          button_text?: string | null
          button_url?: string | null
          content?: Json | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          page_name: string
          page_slug?: string | null
          section_name: string
          section_type?: string | null
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          button_text?: string | null
          button_url?: string | null
          content?: Json | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          page_name?: string
          page_slug?: string | null
          section_name?: string
          section_type?: string | null
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      price_settings: {
        Row: {
          api_source: string | null
          auto_update_enabled: boolean
          currency: string | null
          description: string | null
          gold_price_18k: number | null
          gold_price_22k: number | null
          gold_price_24k: number | null
          gold_type: string | null
          id: string
          last_updated_at: string
          metal_type: string | null
          price_per_gram: number | null
          silver_price: number | null
          updated_at: string
        }
        Insert: {
          api_source?: string | null
          auto_update_enabled?: boolean
          currency?: string | null
          description?: string | null
          gold_price_18k?: number | null
          gold_price_22k?: number | null
          gold_price_24k?: number | null
          gold_type?: string | null
          id?: string
          last_updated_at?: string
          metal_type?: string | null
          price_per_gram?: number | null
          silver_price?: number | null
          updated_at?: string
        }
        Update: {
          api_source?: string | null
          auto_update_enabled?: boolean
          currency?: string | null
          description?: string | null
          gold_price_18k?: number | null
          gold_price_22k?: number | null
          gold_price_24k?: number | null
          gold_type?: string | null
          id?: string
          last_updated_at?: string
          metal_type?: string | null
          price_per_gram?: number | null
          silver_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          features: string[] | null
          gallery_images: string[] | null
          id: string
          is_active: boolean
          is_featured: boolean
          main_image: string | null
          meta_description: string | null
          meta_title: string | null
          name: string
          price: number | null
          short_description: string | null
          slug: string
          sort_order: number
          subcategory_id: string | null
          weight: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          main_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name: string
          price?: number | null
          short_description?: string | null
          slug: string
          sort_order?: number
          subcategory_id?: string | null
          weight?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          main_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          price?: number | null
          short_description?: string | null
          slug?: string
          sort_order?: number
          subcategory_id?: string | null
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      saree_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image: string | null
          image_url: string | null
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      saree_products: {
        Row: {
          care_instructions: string | null
          color: string | null
          created_at: string
          description: string | null
          fabric: string | null
          features: string[] | null
          gallery_images: string[] | null
          id: string
          is_active: boolean
          is_featured: boolean
          main_image: string | null
          meta_description: string | null
          meta_title: string | null
          name: string
          occasion: string | null
          pattern: string | null
          price: number | null
          saree_category_id: string | null
          short_description: string | null
          slug: string
          sort_order: number
          updated_at: string
          weight: string | null
        }
        Insert: {
          care_instructions?: string | null
          color?: string | null
          created_at?: string
          description?: string | null
          fabric?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          main_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name: string
          occasion?: string | null
          pattern?: string | null
          price?: number | null
          saree_category_id?: string | null
          short_description?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
          weight?: string | null
        }
        Update: {
          care_instructions?: string | null
          color?: string | null
          created_at?: string
          description?: string | null
          fabric?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          main_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          occasion?: string | null
          pattern?: string | null
          price?: number | null
          saree_category_id?: string | null
          short_description?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saree_products_saree_category_id_fkey"
            columns: ["saree_category_id"]
            isOneToOne: false
            referencedRelation: "saree_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      silver_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image: string | null
          image_url: string | null
          is_active: boolean
          name: string
          price: number | null
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          name: string
          price?: number | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          name?: string
          price?: number | null
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      silver_products: {
        Row: {
          created_at: string
          description: string | null
          features: string[] | null
          gallery_images: string[] | null
          id: string
          is_active: boolean
          is_featured: boolean
          main_image: string | null
          meta_description: string | null
          meta_title: string | null
          name: string
          price: number | null
          purity: string | null
          short_description: string | null
          silver_category_id: string | null
          slug: string
          sort_order: number
          weight: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          main_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name: string
          price?: number | null
          purity?: string | null
          short_description?: string | null
          silver_category_id?: string | null
          slug: string
          sort_order?: number
          weight?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          main_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          price?: number | null
          purity?: string | null
          short_description?: string | null
          silver_category_id?: string | null
          slug?: string
          sort_order?: number
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "silver_products_silver_category_id_fkey"
            columns: ["silver_category_id"]
            isOneToOne: false
            referencedRelation: "silver_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_type: string | null
          setting_value: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_type?: string | null
          setting_value?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_type?: string | null
          setting_value?: string | null
        }
        Relationships: []
      }
      store_locations: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          email: string | null
          features: string[] | null
          gallery_images: string[] | null
          hours: Json | null
          id: string
          image: string | null
          image_url: string | null
          is_active: boolean
          latitude: number | null
          longitude: number | null
          map_url: string | null
          name: string
          phone: string | null
          pincode: string | null
          sort_order: number
          state: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          hours?: Json | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          latitude?: number | null
          longitude?: number | null
          map_url?: string | null
          name: string
          phone?: string | null
          pincode?: string | null
          sort_order?: number
          state?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          features?: string[] | null
          gallery_images?: string[] | null
          hours?: Json | null
          id?: string
          image?: string | null
          image_url?: string | null
          is_active?: boolean
          latitude?: number | null
          longitude?: number | null
          map_url?: string | null
          name?: string
          phone?: string | null
          pincode?: string | null
          sort_order?: number
          state?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
