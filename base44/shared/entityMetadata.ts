// Entity metadata snapshot for lint-security scanning.
// RLS classifications: "open" (any authenticated user), "restricted" (owner/field-based rule),
//   "admin_only" (role:admin), "none" (no rule defined).
// Update this module when entity schemas change in base44/entities/.

export const ENTITY_METADATA = {
  UserItinerary: {
    required: ['user_email', 'title'],
    properties: ['user_email', 'title', 'description', 'start_date', 'end_date', 'status', 'current_item_id', 'visibility', 'share_code', 'total_days', 'estimated_budget', 'notes', 'tags', 'cover_image_url'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  Tour: {
    required: ['title', 'description', 'tour_type'],
    properties: ['title', 'description', 'image_url', 'theme', 'tour_type', 'estimated_duration', 'clusters', 'total_distance_km', 'is_active', 'is_featured', 'is_step_free', 'creator_name', 'average_rating', 'total_ratings', 'popular_tags'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  AppConfig: {
    required: ['config_key', 'config_value', 'active'],
    properties: ['config_key', 'config_value', 'active'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  Bundle: {
    required: ['bundle_id', 'name', 'product_id', 'tour_ids'],
    properties: ['bundle_id', 'name', 'subtitle', 'description', 'product_id', 'tour_ids', 'hero_image_url', 'tags', 'price_display', 'paywall_title', 'paywall_body', 'cta_primary', 'cta_secondary'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  Product: {
    required: ['product_id', 'type', 'status'],
    properties: ['product_id', 'store_sku_ios', 'store_sku_android', 'price_usd', 'type', 'status'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  EarlyAccessLead: {
    required: ['email', 'signup_type'],
    properties: ['email', 'signup_type'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  InfoSpot: {
    required: ['location_name', 'description'],
    properties: ['location_name', 'description', 'historical_content', 'category', 'image_url', 'historical_image_url', 'ai_confidence', 'latitude', 'longitude'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  AuditEvent: {
    required: ['event_name', 'user_email'],
    properties: ['event_name', 'user_email', 'properties'],
    rls_read: 'admin_only',
    rls_write: 'open'
  },
  TestResult: {
    required: ['test_run_id', 'case_id', 'status'],
    properties: ['test_run_id', 'case_id', 'status', 'notes', 'fail_report', 'attachments'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  TourStop: {
    required: ['tour_id', 'stop_name', 'stop_type', 'cluster', 'order', 'latitude', 'longitude'],
    properties: ['tour_id', 'stop_name', 'stop_type', 'cluster', 'order', 'latitude', 'longitude', 'then_image_url', 'now_description', 'story_beat', 'audio_script', 'did_you_know', 'photo_prompts', 'nearby_pois'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  KnownLandmark: {
    required: ['name', 'latitude', 'longitude', 'radius_meters'],
    properties: ['name', 'latitude', 'longitude', 'radius_meters', 'keywords'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  Neighborhood: {
    required: ['neighborhood_id', 'name', 'summary', 'is_free'],
    properties: ['neighborhood_id', 'name', 'slug', 'summary', 'location_hint', 'interesting_fact', 'mode_guidance', 'is_free', 'center_lat', 'center_lon', 'center_lng', 'default_zoom', 'hero_image_url', 'sort_order', 'is_map_featured', 'family_featured_8', 'nightlife_featured_8'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  NeighborhoodPOI: {
    required: ['poi_id', 'neighborhood_id', 'name', 'category', 'latitude', 'longitude'],
    properties: ['poi_id', 'neighborhood_id', 'name', 'category', 'primary_filter', 'filter_tags', 'short_blurb', 'poi_kind', 'description', 'photo_tip', 'best_modes', 'mode_notes', 'latitude', 'longitude', 'radius_m', 'is_beltline_adjacent', 'is_map_featured', 'route_ref_ids', 'popup_cta_label', 'popup_cta_url', 'google_place_id', 'map_url', 'visual_tags', 'featured_in', 'status', 'environment', 'hours', 'entry_fee', 'accessibility', 'family_friendly', 'restroom', 'weather', 'quick_pivot_ids', 'food', 'audio', 'story_bites', 'fun_facts'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  TourRating: {
    required: ['tour_id', 'user_email', 'overall_rating'],
    properties: ['tour_id', 'user_email', 'overall_rating', 'tags', 'review_text', 'completed'],
    rls_read: 'open',
    rls_write: 'restricted'
  },
  UserEntitlement: {
    required: ['user_id', 'entitlement_id', 'source', 'status'],
    properties: ['user_id', 'entitlement_id', 'feature_key', 'purchase_type', 'source', 'provider', 'provider_transaction_id', 'original_purchase_id', 'platform', 'restore_supported', 'granted_at', 'expires_at', 'last_verified_at', 'status', 'admin_notes'],
    rls_read: 'restricted',
    rls_write: 'admin_only'
  },
  Purchase: {
    required: ['user_id', 'platform', 'store_sku'],
    properties: ['purchase_id', 'user_id', 'platform', 'store_sku', 'store_transaction_id', 'receipt_or_token', 'validated', 'validated_at', 'raw_response'],
    rls_read: 'restricted',
    rls_write: 'admin_only'
  },
  AccessibilityProfile: {
    required: ['user_id'],
    properties: ['user_id', 'high_contrast_ar', 'large_type_maps', 'enhanced_voiceover', 'haptics_enabled', 'haptics_intensity', 'reduce_motion', 'reduce_transparency', 'text_scale_multiplier', 'map_label_scale_multiplier'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  GroupSession: {
    required: ['tour_id', 'host_user_id', 'invite_code'],
    properties: ['tour_id', 'host_user_id', 'invite_code', 'status', 'expires_at', 'share_live_location', 'location_update_seconds', 'privacy_mode', 'auto_reroute', 'midpoint_mode', 'members'],
    rls_read: 'open',
    rls_write: 'restricted'
  },
  MemberPresence: {
    required: ['session_id', 'user_id', 'latitude', 'longitude'],
    properties: ['session_id', 'user_id', 'latitude', 'longitude', 'accuracy_m', 'speed_mps', 'heading_deg', 'battery_pct', 'visibility'],
    rls_read: 'open',
    rls_write: 'restricted'
  },
  Team: {
    required: ['session_id', 'name'],
    properties: ['session_id', 'name', 'badge_level', 'checkins', 'photos', 'distance_m', 'time_active_s', 'points'],
    rls_read: 'open',
    rls_write: 'restricted'
  },
  LeaderboardEvent: {
    required: ['session_id', 'user_id', 'event_type', 'points'],
    properties: ['session_id', 'user_id', 'team_id', 'event_type', 'points', 'poi_id', 'metadata'],
    rls_read: 'open',
    rls_write: 'open'
  },
  CreatorProfile: {
    required: ['user_id', 'display_name'],
    properties: ['user_id', 'display_name', 'tip_jar_enabled', 'payout_account_id', 'unlock_rules', 'total_tips_received_usd', 'supporter_count'],
    rls_read: 'open',
    rls_write: 'restricted'
  },
  SupportTransaction: {
    required: ['user_id', 'creator_id', 'amount_usd', 'provider', 'status'],
    properties: ['user_id', 'creator_id', 'tour_id', 'amount_usd', 'currency', 'provider', 'provider_receipt', 'status', 'message'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  UnlockGrant: {
    required: ['user_id', 'creator_id', 'source', 'grants'],
    properties: ['user_id', 'creator_id', 'source', 'grants', 'revoked', 'revoked_at'],
    rls_read: 'restricted',
    rls_write: 'admin_only'
  },
  Organization: {
    required: ['name', 'status'],
    properties: ['name', 'status', 'plan_product_id', 'pricing_model', 'billing_customer_id', 'max_events', 'max_participants_per_event', 'license_starts_at', 'license_ends_at', 'brand_name', 'logo_url', 'primary_color', 'accent_color', 'hero_image_url', 'allowed_domains', 'features_enabled'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  Event: {
    required: ['org_id', 'name'],
    properties: ['org_id', 'name', 'city', 'timezone', 'status', 'start_at', 'end_at', 'landing_slug', 'join_code', 'join_methods', 'visibility', 'requires_checkin', 'allowed_email_domains', 'max_participants', 'team_challenges_enabled', 'quest_packs_enabled', 'analytics_enabled', 'sso_enabled'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  EventTour: {
    required: ['event_id', 'tour_id'],
    properties: ['event_id', 'tour_id', 'title_override', 'hero_override_url', 'description_override', 'callout_message', 'requires_checkin', 'geo_fence_m', 'show_sponsors_layer'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  EventParticipant: {
    required: ['event_id', 'user_id', 'email'],
    properties: ['event_id', 'user_id', 'display_name', 'email', 'team_id', 'checked_in', 'checkin_method', 'checkin_at', 'checkin_lat', 'checkin_lon', 'stops_completed', 'points', 'badges'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  EventTeam: {
    required: ['event_id', 'name'],
    properties: ['event_id', 'name', 'color', 'member_count', 'points', 'badges'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  EventAnalytics: {
    required: ['event_id', 'org_id', 'event_name'],
    properties: ['event_id', 'org_id', 'user_id', 'participant_id', 'event_name', 'tour_id', 'poi_id', 'latitude', 'longitude', 'metadata'],
    rls_read: 'admin_only',
    rls_write: 'open'
  },
  QuestPack: {
    required: ['event_id', 'title'],
    properties: ['event_id', 'title', 'description', 'max_hints_per_user', 'points_per_stop', 'bonus_for_all', 'quests'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  QARunbook: {
    required: ['runbook_id', 'addon_id', 'title', 'test_cases'],
    properties: ['runbook_id', 'addon_id', 'title', 'version', 'release_target', 'environments', 'required_device_matrix', 'prechecks', 'test_cases'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  TestRun: {
    required: ['runbook_id', 'tester_user_id', 'environment'],
    properties: ['test_run_id', 'runbook_id', 'tester_user_id', 'environment', 'device', 'started_at', 'completed_at', 'status'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  QAIssue: {
    required: ['source', 'addon_id', 'status'],
    properties: ['source', 'addon_id', 'runbook_id', 'runbook_title', 'test_run_id', 'case_id', 'test_case_title', 'test_case_priority', 'environment', 'device_info', 'fail_report', 'attachments', 'status', 'owner', 'tags', 'linked_ticket', 'resolution_notes'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  POIRating: {
    required: ['poi_id', 'user_email', 'overall_rating'],
    properties: ['poi_id', 'user_email', 'overall_rating', 'tags', 'review_text', 'visited_date', 'helpful_count'],
    rls_read: 'open',
    rls_write: 'open'
  },
  UserProgress: {
    required: ['user_email'],
    properties: ['user_email', 'total_points', 'level', 'tours_completed', 'tours_created', 'reviews_written', 'current_streak', 'longest_streak', 'last_activity_date', 'badges_earned', 'achievements_unlocked', 'neighborhoods_explored', 'total_distance_km', 'favorite_theme'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  Achievement: {
    required: ['achievement_id', 'title', 'description', 'category', 'points'],
    properties: ['achievement_id', 'title', 'description', 'icon', 'category', 'points', 'unlock_criteria', 'is_secret', 'rarity'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  ItineraryItem: {
    required: ['itinerary_id', 'day_number', 'item_type', 'title'],
    properties: ['itinerary_id', 'day_number', 'order', 'item_type', 'tour_id', 'title', 'description', 'location', 'latitude', 'longitude', 'start_time', 'duration_minutes', 'cost', 'notes', 'booking_url', 'is_booked', 'completed', 'travel_mode'],
    rls_read: 'restricted',
    rls_write: 'restricted'
  },
  Notification: {
    required: ['user_email', 'type', 'title', 'message'],
    properties: ['user_email', 'type', 'title', 'message', 'icon', 'action_url', 'is_read', 'priority', 'metadata'],
    rls_read: 'restricted',
    rls_write: 'admin_only'
  },
  MapLayerAsset: {
    required: ['layer_id', 'name', 'layer_type', 'status'],
    properties: ['layer_id', 'name', 'slug', 'layer_type', 'source_url', 'local_asset_path', 'attribution_text', 'style_json', 'geometry_type', 'enabled_default', 'sort_order', 'status', 'version_label'],
    rls_read: 'open',
    rls_write: 'admin_only'
  },
  NeighborhoodRoute: {
    required: ['route_id', 'neighborhood_id', 'route_type', 'title'],
    properties: ['route_id', 'neighborhood_id', 'route_type', 'title', 'summary', 'hero_image_url', 'stop_refs', 'est_duration_text', 'est_distance_text', 'default_center_lat', 'default_center_lng', 'default_zoom', 'is_featured', 'is_premium', 'sort_order'],
    rls_read: 'open',
    rls_write: 'admin_only'
  }
};