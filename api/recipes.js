// Vercel serverless function: searches TheMealDB, a free online recipe database.
//   /api/recipes?q=chicken   search by dish name, then by main ingredient
//   /api/recipes?random=1    one random recipe
//   /api/recipes?photo=Beef%20tacos   a real photo of that dish (or the closest match)
// It returns up to 6 recipes in the same shape the page uses.

const BASE = 'https://www.themealdb.com/api/json/v1/1/';

async function get(path) {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error('TheMealDB ' + r.status);
  const d = await r.json();
  return d.meals || [];
}

function clean(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal['strIngredient' + i] || '').trim();
    const amt = (meal['strMeasure' + i] || '').trim();
    if (name) ingredients.push(amt ? amt + ' ' + name : name);
  }
  const steps = String(meal.strInstructions || '')
    .split(/\r?\n+/)
    .map(s => s.replace(/^\s*(step\s*\d+[:.)]?|\d+[.)])\s*/i, '').trim())
    .filter(s => s.length > 3);
  const https = u => (typeof u === 'string' && u.startsWith('https://')) ? u : '';
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    category: meal.strCategory || '',
    area: meal.strArea || '',
    image: https(meal.strMealThumb),
    ingredients,
    steps,
    source: https(meal.strSource),
    youtube: https(meal.strYoutube)
  };
}

const STOP = new Set(['with','and','the','a','of','on','in','quick','easy','simple','homemade','cheesy','creamy','baked','one','pan','style','my','fresh','spicy','sweet','lemon','garlic']);
async function findPhoto(title, hint) {
  if (hint) {
    // a real dish name chosen for this recipe: use it when TheMealDB has it
    const m = await get('search.php?s=' + encodeURIComponent(hint));
    const hit = m.find(x => x.strMealThumb && x.strMeal.toLowerCase() === hint.toLowerCase()) || m.find(x => x.strMealThumb && x.strMeal.toLowerCase().includes(hint.toLowerCase()));
    if (hit) return { image: hit.strMealThumb, match: hit.strMeal, exact: hit.strMeal.toLowerCase() === title.toLowerCase() };
  }
  const tries = [title];
  const words = title.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  words.sort((a, b) => b.length - a.length).forEach(w => tries.push(w));
  for (const t of tries.slice(0, 4)) {
    const m = await get('search.php?s=' + encodeURIComponent(t));
    // the photo's dish name must share a main word with the recipe name
    const hit = m.find(x => x.strMealThumb && words.some(w => x.strMeal.toLowerCase().includes(w.replace(/(es|s)$/, ''))));
    if (hit) return { image: hit.strMealThumb, match: hit.strMeal, exact: hit.strMeal.toLowerCase() === title.toLowerCase() };
  }
  // no match by name: show no photo rather than a photo of a different dish
  return null;
}

module.exports = async (req, res) => {
  const photo = String(req.query?.photo || '').trim().slice(0, 80);
  const hint = String(req.query?.hint || '').trim().slice(0, 80);
  if (photo) {
    try {
      const p = await findPhoto(photo, hint);
      res.setHeader('Cache-Control', 's-maxage=86400');
      res.status(200).json(p && p.image.startsWith('https://') ? p : { image: '' });
    } catch (e) { res.status(502).json({ code: 'upstream_error', image: '' }); }
    return;
  }
  const q = String(req.query?.q || '').trim().slice(0, 60);
  const random = req.query?.random;
  try {
    let meals = [];
    if (random) {
      meals = await get('random.php');
    } else if (q) {
      meals = await get('search.php?s=' + encodeURIComponent(q));
      if (!meals.length) {
        // nothing by name: try it as a main ingredient, then load full details
        const byIng = await get('filter.php?i=' + encodeURIComponent(q.replace(/\s+/g, '_')));
        const full = await Promise.all(byIng.slice(0, 6).map(m => get('lookup.php?i=' + encodeURIComponent(m.idMeal))));
        meals = full.flat();
      }
    } else {
      res.status(400).json({ code: 'invalid_request', error: 'Add ?q=something or ?random=1' });
      return;
    }
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json({ recipes: meals.slice(0, 6).map(clean) });
  } catch (e) {
    res.status(502).json({ code: 'upstream_error', error: 'Could not reach the recipe database' });
  }
};
