# Poliklinika DaVinci: design notes (version 2)

Real clinic: Rr. Dardania 202, Fushë Kosovë. Facts, staff, prices, reviews and photos come from davinci-ks.com.

## The idea
Their logo is Leonardo's Vitruvian figure. Here it becomes a real object: white porcelain on their teal. The same material is used for every service object and for the glass body in "Ku të dhemb?", so the whole site reads as one set made for this clinic. The owner asked for simple, so motion is limited to one 2.8 second intro that plays once and rests.

## Page
1. **Hero.** The logo assembles, stretches once and rests. Headline, book, call, live open or closed status.
2. **Facts.** Hours, public prices, one building, home visits.
3. **Ku të dhemb?** Tap the body or a chip, get the specialty, the doctors and a booking button that fills in the form. It is orientation, not diagnosis, and says so.
4. **Shërbimet.** 20 services, each with its own object.
5. **Eja brenda.** Their own photos, large.
6. **Çmimet.** Search over all 374 published prices. A price of 0 shows "Pyet në recepcion".
7. **Mjekët.** All 26 staff, cut out from their existing portraits onto brand colours.
8. **Reviews, booking, contact, short FAQ.**

## Tokens
Teal `#1f8a91`, deep `#0d4a50`, ink `#0b3136`, mint `#d6eeeb`, paper `#f7fbfa`, yellow `#ffc62e` (booking actions and the open light), coral only inside the objects. Bricolage Grotesque for headings, Figtree for text.

## Assets
The figure, the body and the 20 objects were modelled from code in Blender (`tools/render/`). No AI generated images and no stock. The portraits were cut out with an offline background remover.

## Rules
Reduced motion or data saver: the finished still, no video download. If the film is slow or fails, the still appears by itself. No em dashes in copy. Reviews stay as patients wrote them.
