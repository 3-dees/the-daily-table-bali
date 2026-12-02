window.TDT_MENU = (function () {
  const weeklyMenu = [
    {
      day: 'monday',
      dish: 'Grilled Chicken Breast with Quinoa & Roasted Vegetables',
      description:
        'Herb-marinated chicken breast served with fluffy quinoa and seasonal roasted vegetables',
      protein: 'Chicken breast',
      carbs: 'Quinoa',
      vegetables: 'Broccoli, carrots, bell peppers',
    },
    {
      day: 'tuesday',
      dish: 'Pan-Seared Salmon with Sweet Potato & Asparagus',
      description:
        'Fresh salmon fillet with crispy skin, served with roasted sweet potato and tender asparagus',
      protein: 'Salmon fillet',
      carbs: 'Sweet potato',
      vegetables: 'Asparagus, green beans',
    },
    {
      day: 'wednesday',
      dish: 'Beef Stir-Fry with Brown Rice & Mixed Greens',
      description:
        'Lean beef strips stir-fried with ginger and garlic, served over brown rice with fresh greens',
      protein: 'Lean beef strips',
      carbs: 'Brown rice',
      vegetables: 'Bok choy, snap peas, carrots',
    },
    {
      day: 'thursday',
      dish: 'Turkey Meatballs with Zucchini Noodles & Marinara',
      description:
        'Homemade turkey meatballs in house marinara sauce, served over zucchini noodles',
      protein: 'Ground turkey',
      carbs: 'Minimal (from sauce)',
      vegetables: 'Zucchini noodles, cherry tomatoes',
    },
    {
      day: 'friday',
      dish: 'Tofu & Vegetable Curry with Basmati Rice',
      description:
        'Aromatic coconut curry with crispy tofu and mixed vegetables, served with fragrant basmati rice',
      protein: 'Firm tofu',
      carbs: 'Basmati rice',
      vegetables: 'Cauliflower, peas, carrots, spinach',
    },
  ];

  const baseRecipePerPerson = { protein: 150, carbs: 150, vegetables: 200 };

  function getMacroProportions(goal) {
    switch (goal) {
      case 'lean':
        return { protein: 1.3, carbs: 0.7, vegetables: 1.4 };
      case 'bulk':
        return { protein: 1.2, carbs: 1.5, vegetables: 0.8 };
      default:
        return { protein: 1.0, carbs: 1.0, vegetables: 1.0 };
    }
  }

  function calculateIngredients(orders, day) {
    const dayOrders = orders.filter((o) => o.days && o.days.includes(day));
    const totals = {
      'Chicken Breast (kg)': 0,
      'Salmon (kg)': 0,
      'Lean Beef (kg)': 0,
      'Ground Turkey (kg)': 0,
      'Tofu (kg)': 0,
      'Quinoa (kg)': 0,
      'Sweet Potato (kg)': 0,
      'Brown Rice (kg)': 0,
      'Basmati Rice (kg)': 0,
      'Broccoli (kg)': 0,
      'Carrots (kg)': 0,
      'Bell Peppers (kg)': 0,
      'Asparagus (kg)': 0,
      'Green Beans (kg)': 0,
      'Bok Choy (kg)': 0,
      'Snap Peas (kg)': 0,
      'Zucchini (kg)': 0,
      'Cherry Tomatoes (kg)': 0,
      'Cauliflower (kg)': 0,
      'Peas (kg)': 0,
      'Spinach (kg)': 0,
    };

    const menuItem = weeklyMenu.find((m) => m.day === day);
    if (!menuItem) return {};

    dayOrders.forEach((order) => {
      const macros = getMacroProportions(order.goal);
      const proteinGrams = (baseRecipePerPerson.protein * macros.protein) / 1000;
      const carbGrams = (baseRecipePerPerson.carbs * macros.carbs) / 1000;
      const vegGrams = (baseRecipePerPerson.vegetables * macros.vegetables) / 1000;

      if (menuItem.protein.includes('Chicken')) totals['Chicken Breast (kg)'] += proteinGrams;
      if (menuItem.protein.includes('Salmon')) totals['Salmon (kg)'] += proteinGrams;
      if (menuItem.protein.includes('Beef')) totals['Lean Beef (kg)'] += proteinGrams;
      if (menuItem.protein.includes('Turkey')) totals['Ground Turkey (kg)'] += proteinGrams;
      if (menuItem.protein.includes('Tofu')) totals['Tofu (kg)'] += proteinGrams;

      if (menuItem.carbs.includes('Quinoa')) totals['Quinoa (kg)'] += carbGrams;
      if (menuItem.carbs.includes('Sweet Potato')) totals['Sweet Potato (kg)'] += carbGrams;
      if (menuItem.carbs.includes('Brown Rice')) totals['Brown Rice (kg)'] += carbGrams;
      if (menuItem.carbs.includes('Basmati')) totals['Basmati Rice (kg)'] += carbGrams;

      if (menuItem.vegetables.includes('Broccoli')) totals['Broccoli (kg)'] += vegGrams * 0.3;
      if (menuItem.vegetables.includes('Carrots')) totals['Carrots (kg)'] += vegGrams * 0.2;
      if (menuItem.vegetables.includes('Bell')) totals['Bell Peppers (kg)'] += vegGrams * 0.2;
      if (menuItem.vegetables.includes('Asparagus')) totals['Asparagus (kg)'] += vegGrams * 0.4;
      if (menuItem.vegetables.includes('Green Beans')) totals['Green Beans (kg)'] += vegGrams * 0.3;
      if (menuItem.vegetables.includes('Bok choy')) totals['Bok Choy (kg)'] += vegGrams * 0.3;
      if (menuItem.vegetables.includes('Snap peas')) totals['Snap Peas (kg)'] += vegGrams * 0.2;
      if (menuItem.vegetables.includes('Zucchini')) totals['Zucchini (kg)'] += vegGrams * 0.5;
      if (menuItem.vegetables.includes('Cherry')) totals['Cherry Tomatoes (kg)'] += vegGrams * 0.2;
      if (menuItem.vegetables.includes('Cauliflower')) totals['Cauliflower (kg)'] += vegGrams * 0.3;
      if (menuItem.vegetables.includes('Peas')) totals['Peas (kg)'] += vegGrams * 0.2;
      if (menuItem.vegetables.includes('Spinach')) totals['Spinach (kg)'] += vegGrams * 0.1;
    });

    const filtered = {};
    Object.entries(totals).forEach(([key, value]) => {
      if (value > 0) filtered[key] = Math.round(value * 100) / 100;
    });
    return filtered;
  }

  function transformOrder(row) {
    return {
      id: row.id,
      customerName: row.customer_name,
      whatsappNumber: row.whatsapp_number,
      email: row.email,
      goal: row.goal,
      days: row.days,
      dietPreferences: row.diet_preferences || [],
      customDietNotes: row.custom_diet_notes,
      deliveryMethod: row.delivery_method,
      status: row.status,
      createdAt: new Date(row.created_at),
    };
  }

  return { weeklyMenu, calculateIngredients, transformOrder, getMacroProportions };
})();
