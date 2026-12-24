# Poliklinika DaVinci: design notes (version 2)

Real clinic: Rr. Dardania 202, Fushë Kosovë. Facts, staff, prices, reviews and photos come from davinci-ks.com.

## The idea
Their logo is a window into the real clinic. The first screen is flat teal with the logo cut out, showing their reception through it. One short scroll (about 0.85 of a screen) flies through the logo's head and arrives inside, with "Mirë se vjen në DaVinci." The owner asked for no yellow, no 3D logo, and one short scroll moment. The service objects and the glass body in "Ku të dhemb?" are still images.

## Page
1. **Hero.** Logo window, then the reception. Headline, book, call, live open or closed status.
2. **Facts.** Hours, public prices, one building, home visits.
3. **Ku të dhemb?** Tap the body or a chip, get the specialty, the doctors and a booking button that fills in the form. It is orientation, not diagnosis, and says so.
4. **Shërbimet.** 20 services, each with its own object.
5. **Eja brenda.** Their own photos, large.
6. **Çmimet.** Search over all 374 published prices. A price of 0 shows "Pyet në recepcion".
7. **Mjekët.** All 26 staff, cut out from their existing portraits onto brand colours.
8. **Reviews, booking, contact, short FAQ.**

## Tokens
Teal `#1a7b82`, deep `#0d4a50`, ink `#0b3136`, mint `#d6eeeb`, sky `#cfe3f0`, paper `#f7fbfa`. White buttons on teal, teal buttons on light. No yellow. Bricolage Grotesque for headings, Figtree for text.

## Assets
The body and the 20 objects were modelled from code in Blender (`tools/render/`). No AI generated images and no stock. The portraits were cut out with an offline background remover.

## Rules
Reduced motion: the first screen stays still, no fly-through. The hero is one photo and a canvas, no video. No em dashes in copy. Reviews stay as patients wrote them.
