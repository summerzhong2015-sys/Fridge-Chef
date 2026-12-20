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

## Files

- `index.html`: the whole app (HTML, CSS and JavaScript in one file)

## Note

This version uses Claude built into claude.ai artifacts to read photos and write recipes, so the AI steps work when the page is opened on claude.ai. To run it anywhere else, swap the AI calls for a small server that calls the Claude API (`claude-sonnet-5-5`) and keeps the API key in a `.env` file.
