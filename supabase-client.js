window.TDT_SUPABASE = (function () {
  let client = null;

  function getClient() {
    if (client) return client;
    const cfg = window.TDT_CONFIG;
    if (!cfg?.SUPABASE_URL || !cfg?.SUPABASE_ANON_KEY) {
      throw new Error('Missing Supabase config in js/config.js');
    }
    client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    return client;
  }

  async function fetchOrders() {
    const { data, error } = await getClient()
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(window.TDT_MENU.transformOrder);
  }

  async function insertOrder(orderData) {
    const id = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    const { error } = await getClient().from('orders').insert({
      id,
      customer_name: orderData.customerName,
      whatsapp_number: orderData.whatsappNumber,
      email: orderData.email,
      goal: orderData.goal,
      days: orderData.days,
      diet_preferences: orderData.dietPreferences,
      custom_diet_notes: orderData.customDietNotes || null,
      delivery_method: orderData.deliveryMethod,
      status: 'pending',
    });
    if (error) throw error;
    return id;
  }

  return { getClient, fetchOrders, insertOrder };
})();
