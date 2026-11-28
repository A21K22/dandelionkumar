# The Tarot Witch 🔮

An interactive 3D fortune-telling machine from the Green Town penny arcade, built for the **Logical-Mathematical** option of the *Dandelion Wine* project. You pull the lever, the witch consults her crystal ball, the fate dial spins, and one of 13 "logical fortunes" comes out of the slot. Each card is one logical bit.

## How it works
- **Drag the red knob all the way down** to pull the lever. You can also press Space.
- The faster you pull, the farther the **fate dial** spins. Where it stops (I–XIII) decides which card comes out. Cards you've already seen are skipped until all 13 are revealed.
- **The Deck** button shows all 13 cards, so a teacher can grade every one without pulling the lever 13 times.
- Built with [Three.js](https://threejs.org) and [Vite](https://vitejs.dev). Every model, texture and sound is generated in code, so there are no asset files.

## Filling in the cards
Everything you write goes in **`src/cards.js`**.
- Replace each `[bracketed placeholder]` with your own work. Placeholders show up on the card with a dashed outline, so you can spot unfinished ones.
- Start a line with `• ` to make it a bullet point.
- Fill in `pages: 'pp. 12–14'` with the pages you used.
- To add a picture (good for the map and the blueprint), put the image file in a folder named `public/` and set `image: '/map.jpg'`.

## Run it on your computer
```bash
npm install
npm run dev
```
Then open the link it prints, usually http://localhost:5173.

## Deploy on Vercel
1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repo.
3. Vercel detects **Vite** on its own. The build command is `npm run build` and the output folder is `dist`. Click **Deploy**.

After that, every push to GitHub redeploys the site automatically.
