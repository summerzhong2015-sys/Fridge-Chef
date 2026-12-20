# Fridge Chef

Snap a photo of your fridge and get 3 recipes you can cook right now.

Made for AI hack day.

## How it works

1. **Photo:** upload a fridge photo, or try the built-in sample fridge.
2. **Ingredients:** AI lists the food it sees. Tap to remove wrong items and add missing ones, then pick your time (15/30/60 min) and foods to avoid.
3. **Recipes:** get 3 recipe cards, each with a "you're missing" shopping list and step-by-step cooking mode.

## Extra features

- **Use it up first:** tap an ingredient that is about to go bad to mark it "use soon", and the recipes will use it first. Each card shows what it saves from the trash.
- **Read aloud:** tap "Read aloud" on a recipe and each step is spoken, so you can cook without touching your phone. It keeps reading as you move to the next step.

## More features

- **Cooking timers:** any step with a time gets a "Start timer" button. Timers beep when done.
- **Food saved counter:** tap "Done" on a fridge recipe to count the meals cooked and the foods used up and saved from the trash.
- **Favourites:** save any recipe and find it in the Favourites tab.
- **Diet filters:** show only vegetarian, nut-free or dairy-free recipes. The AI follows these too.
- **Difficulty labels:** Easy, Medium or Hard on every recipe.
- **My week:** add recipes to any day of the week.
- **Voice:** tap Voice and say "next step", "read it", "start timer", "add eggs" or "search pancakes".
- **Kids mode:** bigger text, "Ask an adult" tips on hot or sharp steps, and stars for every recipe cooked.
- **Share:** copy a recipe to send to a friend.

## Files

- `index.html`: the whole app (HTML, CSS and JavaScript in one file)
- `api/claude.js`: a small Vercel server function that calls the Claude API (`claude-sonnet-5-5`) with the secret API key
- `api/recipes.js`: a Vercel server function that searches [TheMealDB](https://www.themealdb.com), a free online recipe database (no key needed)

## Online recipes

On the Vercel version, the Simple recipes search has **Search online** and **Surprise me** buttons that pull recipes, photos and video links from TheMealDB. These only work on Vercel, because claude.ai pages can't reach other websites.

## Run it on Vercel

1. Import this repository on vercel.com (Add New > Project > Fridge-Chef > Import).
2. Before or after deploying, go to **Settings > Environment Variables** and add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: your Claude API key
3. Redeploy (Deployments > the latest one > ... > Redeploy) so the key is picked up.

The API key stays on Vercel's server and is never sent to the browser. Set a monthly spending limit in the Claude Console, because anyone with the link can use the app.

On claude.ai the app uses Claude built in, so no key is needed there.
