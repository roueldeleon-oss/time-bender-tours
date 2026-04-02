import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { tour_id } = await req.json();

    if (!tour_id) {
      return Response.json({ error: 'tour_id is required' }, { status: 400 });
    }

    // Fetch the base tour and its stops in parallel
    const [tours, stops] = await Promise.all([
      base44.asServiceRole.entities.Tour.filter({ id: tour_id }),
      base44.asServiceRole.entities.TourStop.filter({ tour_id }, 'order', 200),
    ]);

    const tour = tours[0];
    if (!tour) {
      return Response.json({ error: 'Tour not found' }, { status: 404 });
    }

    // Try to get authenticated user (optional — app is public)
    let userEmail = 'anonymous';
    try {
      const user = await base44.auth.me();
      if (user?.email) userEmail = user.email;
    } catch (_) { /* guest user, continue */ }

    // Create the UserItinerary from the tour
    const itinerary = await base44.asServiceRole.entities.UserItinerary.create({
      user_email: userEmail,
      title: tour.title,
      description: tour.description,
      status: 'in_progress',
      cover_image_url: tour.image_url || null,
      tags: tour.theme ? [tour.theme] : [],
      total_days: 1,
      notes: '',
    });

    // Transform TourStops into ItineraryItems
    // Group by cluster (each cluster = day) or all day 1
    const clusters = [...new Set(stops.map(s => s.cluster).filter(Boolean))];
    const clusterDayMap = {};
    clusters.forEach((c, i) => { clusterDayMap[c] = i + 1; });

    const itemsToCreate = stops.map((stop) => ({
      itinerary_id: itinerary.id,
      day_number: stop.cluster ? (clusterDayMap[stop.cluster] || 1) : 1,
      order: stop.order,
      item_type: 'custom_stop',
      tour_id: tour_id,
      title: stop.stop_name,
      description: stop.story_beat || stop.now_description || '',
      latitude: stop.latitude,
      longitude: stop.longitude,
      completed: false,
      travel_mode: 'walk', // default; user can override per stop
      notes: stop.did_you_know || '',
    }));

    if (itemsToCreate.length > 0) {
      await base44.asServiceRole.entities.ItineraryItem.bulkCreate(itemsToCreate);
    }

    console.log(`Instantiated tour ${tour_id} into itinerary ${itinerary.id} with ${itemsToCreate.length} stops for user ${userEmail}`);

    return Response.json({
      itinerary_id: itinerary.id,
      title: itinerary.title,
      stop_count: itemsToCreate.length,
    });

  } catch (error) {
    console.error('instantiateTour error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});