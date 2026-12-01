# 11/21 | Keepsake, edited

Victoria's 11/21 version of the [Keepsake scrapbook](../2026-11-18-keepsake/) (Maya's 11/18–11/19 folder is unchanged). What's new is listed under **Edit cover and a simpler home page (11/21, Victoria)** below: two fonts only, a simpler home page, Edit cover, brand colors for everyone, the Edit panel in tabs, layouts, snap guides, multi-select, note labels, locking, more page backgrounds, and new places to add and remove pages.

**To update the live link:** push your changes to `main` on GitHub. [keepsake2.netlify.app](https://keepsake2.netlify.app/) updates itself from this folder (see [Updating the live site](#updating-the-live-site)). This folder was called `2026-11-21` until 11/22.

Originally: a copy of the [live scrapbook](../2026-11-13-live/) (with Leandra's safety features), branded as **Keepsake** using Maya's handmade brand boards in Figma (Branding page: the Keepsake board, the sticker set and the multiplayer states).

**Live link: [Keepsake
](https://keepsake2.netlify.app/#/)

Join the class book with the invite code **IXD415**. Change `class` to a new room name for each test session (for example `?room=test1`) so every group starts with fresh books.

It uses the same Firebase rooms as the 11/13 live version, so the books there show up here in the Keepsake look.

**Analytics:** visits to the live site are counted with [Plausible](https://plausible.io) (Leandra's account). **Public dashboard: https://plausible.io/keepsake2.netlify.app** (anyone can view it; nobody can change it). Plausible uses no cookies and doesn't collect personal data. The script is in the `<head>` of [`index.html`](index.html). It only counts visits on keepsake2.netlify.app, not when you run the site on your own computer.

The site also sends these events ([`js/analytics.js`](js/analytics.js)). Each one only shows up in Plausible once it's added as a goal (**Site settings > Goals > Add goal > Custom event**, with the name exactly as written):

| Event | When it's sent |
|---|---|
| `Joined the scrapbook` | Someone types their name the first time |
| `Joined a book` | Someone joins a book with its invite code |
| `Created a book` | Someone makes a new book |
| `Left a book` | Someone leaves a book |
| `Opened a book` | Someone opens a book |
| `Added an idea` | A new plan on a bucket list |
| `I'm in` | Someone says they're in for a plan |
| `We did it` | A plan is marked done |
| `Added pages` | Someone adds two blank pages |
| `Added a photo` / `Added a note` / `Added a sticker` | Something added to a page |
| `Reported something` | A report (with `kind`: photo, text, sticker or plan) |

Book events carry one label, `book`: either "IxD 415 class book" or "other book". Nothing a person types (names, titles, notes, invite codes, room names) is ever sent.

## To do for Leandra (11/19): put the new changes online

Two steps. Both need Leandra's logins, so nobody else can do them.

Step 1 was for the old scrapbook-proto site. The live site is now keepsake2, which updates itself when changes are pushed to GitHub (see [Updating the live site](#updating-the-live-site)).

**1. Update the live site (Netlify).** This puts all of the 11/19 changes online: the 11/18 crit fixes (invite-only books, delete only for you, editable bucket list, backgrounds, the × remove button, videos, recently uploaded, camera roll, photo editor, tape colors, brand fonts, following someone), the cleaned-up edit panel and home page, and the paper textures.

1. Download **[keepsake-netlify-drop.zip](../2026-11-19/keepsake-netlify-drop.zip)** (or `git pull` and use this folder).
2. In [Netlify](https://app.netlify.com), open the **scrapbook-proto** site and go to **Deploys**.
3. Drag the zip onto the page. Wait for it to say **Published**.

**2. Publish the new database rules (Firebase).** This turns on videos. Until it's done, a video only shows for the person who added it, and everyone else sees a placeholder.

1. Go to the [Firebase console](https://console.firebase.google.com) and open the **scrapbook-e2dc2** project.
2. Open **Build > Realtime Database**, then the **Rules** tab.
3. Select everything in the box, delete it, and paste in the rules below. They're the same as [`database.rules.json`](database.rules.json).
4. Click **Publish**.

What changed: the only new part is the **`videos`** section. It accepts videos (`data:video/...`) up to 10 MB each. Everything else is the same as before.

```json
{
  "rules": {
    "rooms": {
      "$room": {
        ".read": "$room.matches(/^[a-z0-9-]{1,40}$/)",
        "seeded": {
          ".write": true,
          ".validate": "newData.isBoolean()"
        },
        "books": {
          "$book": {
            ".validate": "$book.matches(/^[A-Za-z0-9_-]{1,64}$/)",
            "info": {
              ".write": true,
              ".validate": "newData.isString() && newData.val().length <= 20000"
            },
            "members": {
              "$member": {
                ".write": true,
                ".validate": "$member.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.isString() && newData.val().length <= 2000"
              }
            },
            "bucket": {
              "$idea": {
                ".write": true,
                ".validate": "$idea.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.isString() && newData.val().length <= 10000"
              }
            },
            "spreads": {
              "$spread": {
                ".write": true,
                ".validate": "$spread.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.isString() && newData.val().length <= 200000"
              }
            },
            "$other": { ".validate": false }
          }
        },
        "photos": {
          "$photo": {
            ".write": true,
            ".validate": "$photo.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.isString() && newData.val().beginsWith('data:image/') && newData.val().length <= 3000000"
          }
        },
        "videos": {
          "$video": {
            ".write": true,
            ".validate": "$video.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.isString() && newData.val().beginsWith('data:video/') && newData.val().length <= 10000000"
          }
        },
        "presence": {
          "$person": {
            ".write": true,
            ".validate": "$person.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.hasChild('name') && newData.child('name').isString() && newData.child('name').val().length <= 40"
          }
        },
        "cursors": {
          "$person": {
            ".write": true,
            ".validate": "$person.matches(/^[A-Za-z0-9_-]{1,64}$/) && newData.hasChildren()"
          }
        },
        "$other": { ".validate": false }
      }
    }
  }
}
```

To check it worked: open the live link, go to a page, click **Edit**, and add a short video. If the "couldn't be shared yet" message doesn't show up, it's working.

## Updating the live site

The live site is [keepsake2.netlify.app](https://keepsake2.netlify.app/). Netlify builds it from this `keepsake` folder on the `main` branch, so it updates itself. Nobody needs to drag anything into Netlify anymore.

1. Make your changes in this folder.
2. Commit and push them to `main` on GitHub.
3. Wait a minute or two, then reload [keepsake2.netlify.app](https://keepsake2.netlify.app/). In Netlify, the site's **Deploys** page shows **Published** when it's done.

The books are saved in Firebase, so nothing is lost when the site is updated. Changes to the database rules ([`database.rules.json`](database.rules.json)) still have to be pasted into the Firebase console by hand (see step 2 above).

Before keepsake2, Keepsake ran at scrapbook-proto.netlify.app, a Netlify Drop site that only changed when someone dragged the folder onto it. That site isn't updated anymore.

## What the branding changed

- **Logo.** The real Keepsake wordmark from Figma (Figma Hand, outlined, with the olive tape and the asterisk) is in the library header and the join dialog, with the tagline "every page, together". The berry drop mark is the browser tab icon. Files are in [`brand/`](brand/).
- **Colors.** Paper, Rose dust, Berry, Olive, Taupe and Maroon from the board. Maroon replaces the navy ink everywhere, the background is warm paper, and covers use the brand colors (same cover ids, so saved books keep their cover).
- **Fonts.** Only two (since 11/21). **Figma Hand**, always lowercase, is only for the keepsake logo, the bucket list heading, and book titles (covers, the library, the open book). It shows as Kalam Bold because Figma Hand isn't a web font. **Avenir** is everything else, including buttons, dialogs and notes (Nunito where Avenir isn't installed). Miniver and Inter were removed.
- **Note fonts.** Select a note in Edit mode to pick its font: **Avenir**, **Figma Hand** (always lowercase) or **Script** (Miniver). Notes saved in Miniver show as Script.
- **Stickers.** The sticker tray is the 14 stickers from the Figma sticker set, exported as SVGs into [`brand/stickers/`](brand/stickers/). Stickers saved before the branding (stars, hearts, suns, washi tape and so on) now show as their Keepsake match.
- **Tape & doodles.** A second row in the tray has every piece from the board's Elements row, exported into [`brand/elements/`](brand/elements/): olive tape, pink tape, the berry star, the small star, the drop mark, the little notebook, and the hand-drawn heart, circle, star, sparkle, arrow and underline.
- **Covers.** Every cover is a Keepsake notebook: brand color and pattern (polka dots, sunrise, stars, stripes, waves, gingham, hearts and stars, graph paper), spiral rings down the spine like the board's notebook, real tape across the top, and the title on a paper label with a stitched edge and a doodle. Photo covers get the same tape and label.
- **Pages.** The stitched edge from the board's in-app page runs across the top of every page, and every photo gets a strip of olive or pink tape.
- **Hand-drawn touches.** The underline sits under the selected book's title and "Our bucket list", the circle goes around the page numbers, and the heart, star, sparkle and small star are scattered around the library and the join dialog.
- **People colors.** Everyone's color is from the brand palette (taupe, berry, olive first). People saved with the old colors are shown in the matching brand color. Names on tags are lowercase like the board.
- **All 9 multiplayer states from the board:**
  1. **Who's here now:** your face and everyone else's in the book header, with an olive "N here now" pill.
  2. **See what someone is touching:** a dashed outline in their color with their name tag.
  3. **Smooth drag:** things someone else moves glide on your screen.
  4. **Someone is typing:** their text box gets a solid outline and a "leandra is typing •••" pill with the board's typing dots.
  5. **Who's on which page:** in **See all spreads**, each spread shows the faces of the people on it ("you're here", "2 people").
  6. **Heads up, not a surprise:** things someone else adds fade in with a soft glow and a "new" tag, and a note says "tori added a photo to this page".
  7. **Pick who's in this book:** invite codes, unchanged from the 11/13 version.
  8. **Empty book:** a blank spread shows a dashed "nothing here yet" card with a star sticker and tape.
  9. **Just you here:** with nobody else in the book, the header says "just you" and has an **invite friends** button that copies the invite.
- **Cursors.** The live cursor is the rounded triangle from the board's Elements row, in each person's color.

What's still different from the board: the words don't appear letter by letter while someone types (they show when they finish), and the big moments use Kalam Bold because Figma Hand isn't a web font (the logo itself is the real Figma Hand artwork).

## Texture (11/19)

The handmade pieces look like real paper and tape now, everywhere they're used:
- **Washi tape** (the tape stickers in any color, the tape on photos and covers, and the logo's tape): slightly rough edges, soft fibers running along it, and a fine grain.
- **The little notebook** has paper grain and fibers.
- **Covers, cover labels, polaroid borders, pages and the background** have a soft paper grain.

The textures are in [`brand/textures/`](brand/textures/) (`grain.svg`, `fibers.svg`) and in the tape and notebook SVGs themselves.

## Home page polish (11/19)

- **More of the brand kit, kept in the margins:** a polaroid taped on with olive tape, the "together" speech bubble, the little notebook, the drop mark, the berry star, the hand-drawn heart, star and sparkle, and pink tape across the bottom corner. Smaller screens hide the extras so the books have room.
- **"every page, together"** under the books, and a hand-drawn arrow with "start a new book" pointing at **New book**.
- **Spacing:** the book title sits closer to the book, the bottom buttons sit on a paper dock, and the grid view is centered with an even ring around the picked book.

## Fonts, tape colors and following someone (11/19, from the 11/18 crit)

- **Every font on the brand board.** Select a note in Edit mode. Notes are always Avenir, so there's no font choice. **Color** has maroon, berry, taupe, olive, pink and ink.
- **A cleaner Selected panel.** It's in groups with room between them: **Size & angle**, **Tape color** (tape), and **Arrange** (Edit photo, Bring forward, Send backward, Duplicate), with **Remove** on its own line.
- **Note options drop down under + Add text box.** Adding or selecting a note opens a **Your note** dropdown right under the **+ Add text box** button with its **Size & angle**, **Font** and **Color**, all together, and the panel scrolls to it. (Photos and stickers keep Size & angle at the top of the panel.)
- **What you select comes to the front.** A selected photo, sticker or note (or the note you're typing in) shows on top of everything on your screen, so tape and other photos never get in the way of resizing or removing it. The page's real stacking order doesn't change; **Bring forward** and **Send backward** still do that.
- **The panel stays with you.** Picking a font, a color, or moving the sliders while you're typing in a note keeps you in the note: the change shows right away and you keep typing. A brand-new empty note no longer disappears when you pick its font first. Color choices are chips with their names in 2 roomy columns, and page backgrounds are 4 across with names. What's picked gets one even maroon ring.
- **Tape color.** Select an olive or pink tape sticker for **Tape color**: olive, pink, berry, rose, butter, sage, taupe or maroon. Photos' polaroid tape has the same colors (plus **No tape**) in the photo editor's **Frame & cut-out** tab.
- **Follow someone.** Open the who's here list in the bottom left and click a person. You go to their book and their pages, and your book turns whenever theirs does. A **Following tori · stop** pill shows while you're following. Turning a page yourself, or clicking them again, stops it. If they're in a book you're not in, it says so instead.

## Photo editor (11/19, from the 11/18 crit)

**The "who added this" tag** now floats above the whole spread, so it's never cut off by the page edge or hidden under other photos. Near the bottom of a page it shows above the item instead of below.

**Double-click any photo or video** to open the photo editor (it turns on Edit mode if it's off), or select it and click **Edit photo**. This works on the demo books' color-block photos too. The preview on the left shows exactly how it'll look on the page.

- **Crop.** Drag the box to move it and drag its corner to resize it. Presets: Free, Square, 4:3, 3:4 and 16:9. **Reset** goes back to the whole photo. Resizing the photo on the page still works with the corner handle or the **Size** slider.
- **Frame & cut-out.** **Polaroid** (white border and tape, the default), **Plain** (just the photo with a soft shadow), or **Cut-out sticker**: the photo in a circle, heart, star, scallop or rounded shape with a white die-cut edge, like the sticker set. Round shapes square up the crop automatically.
- **Filter.** Original, Warm, Vintage, B&W, Faded, Rosy, Film or Cool.
- **Fit it in the frame.** Under the preview, **Zoom** makes the photo bigger or smaller inside its frame or sticker shape, and dragging the photo in the preview moves it, so the part you want shows in the heart, star or circle. The frame keeps its shape while you do it.

**Save** applies it for everyone, and Undo takes it back.

**Who can edit a photo.** *Changed 11/30 (crit):* only the person who added a photo or video (or the book's creator) can crop, frame, filter, move, resize or remove it, the same rule as stickers and notes. See [11/30 crit fixes](#1130-crit-fixes-maya).

## Editing the page (11/19, from the 11/18 crit)

- **Removing things.** Select anything in Edit mode and click the berry **×** on its corner, or press Delete. The × sits in a layer above the whole spread, so tape and other photos can't cover it, and it stays inside the book even when the item hangs off the page edge. On someone else's photo, note or sticker the × is gray and explains that only they (or the book's creator) can remove it, and you can report it instead. (Anyone can still edit other people's photos; see the photo editor below.) That's Leandra's safety rule from [threats.md](../../threats.md).
- **Videos.** Drag a video onto a page or use **Browse**, like a photo. It goes on the page as a polaroid that plays on a loop with no sound. Videos can be up to 7 MB (a short phone clip), because the database stores up to 10 MB per file.
- **Recently uploaded.** Under the photo drop zone in the edit panel, the 8 newest photos and videos in the book. Click one to put it on the page you're on.
- **Camera roll.** The camera button in the book's top right (or **Camera roll** next to Recently uploaded) shows every photo and video in the book, from everyone. **Add photos or videos** uploads straight to it without putting them on a page, and clicking one adds it to the page you're on.

**Videos need the new database rules published.** See [To do for Leandra](#to-do-for-leandra-1119-put-the-new-changes-online) at the top. Until then, a video shows for the person who added it, and everyone else sees a placeholder.

## Bucket list editing and backgrounds (11/19, from the 11/18 crit)

- **Edit an idea.** Click an idea on the bucket list, then **Edit this idea**. The form opens filled in: change the name, where, when, season, cost, category or notes and **Save changes**. If the idea already has a spread, its spread title changes with it. Anyone can edit ideas from before credit existed; otherwise it's the person who added it or the book's creator.
- **Remove an idea.** In the edit form, **Remove from the list** takes it off the bucket list for everyone. Its pages stay in the book.
- **Bucket list background.** **change background** in the top right of the bucket list opens 8 papers: paper, graph paper, dots, lined, gingham, rose, butter and sage. Everyone in the book sees the one you pick.
- **Page backgrounds.** In Edit mode, **Page background** in the edit panel sets the same papers for the spread you're on. Undo works on it.

## Invite-only fixes (11/19, from the 11/18 crit)

- **A book link doesn't open a book you're not in.** Opening a link to someone else's book (like `#/book/book-ixd415`) shows "This book is invite only" with **Join with a code**. Once you join with the right code, the book opens. Your library only ever shows the books you've joined.
- **The who's here list doesn't name books you're not in.** It says "Online" instead (changed 11/30, so it doesn't even show that someone is in a book you're not in).
- **Delete only removes the book for you.** If anyone else is in the book, Delete becomes **Remove from my books**: it leaves your library and stays for everyone else, and you can join again with its code. It's only deleted for good when you're the last person in it.
- **Reset demo data is hidden in the class room** (`?room=class`), because it wipes every book for everyone. It still shows in test rooms.

People who used the 11/13 version before invite codes were added to every book automatically, and they're still members of those books.

## 11/30 crit fixes (Maya)

From the [11/30 crit notes](../../notes/crit/2026-11-30/crit-notes.md).

**Buttons around the book**
- **Arrows on either side of the book**, not under it. On the last pages, the right arrow becomes **+ Add pages**.
- **One clear button style, easy to see.** The back, camera roll and all-pages buttons, the arrows (now bigger), Edit and "← back to contents" are paper with a maroon outline and a soft shadow, and fill in maroon when you point at them. (We first tried hiding the containers until hover, but the buttons were too hard to see.)
- **Edit moved to the side**, next to who's here in the top right (it was in the middle under the title). While you're editing, the Edit panel's **Done editing** takes its place. Phones still use **Edit page** in the bottom bar.

- **White text on maroon when you hover any button** with words or an icon (season tabs, Add pages, Edit panel tabs, chips, menus, links, dialogs), so it's always readable. Buttons that show a picture (stickers, colors, backgrounds, layouts, photos) keep their outline on hover so the picture isn't covered. Checked on every screen with a contrast test.

- **Delete these pages.** A trash button in the book's top right (on any pages except the bucket list), and a red **Delete these pages** button at the bottom of the Edit panel's **Page** tab (that's where it is on phones). Both ask first and delete the two pages you're on for everyone. Same rule as before: only if everything on them is yours, or it's your book. The trash in **All spreads** still works too. Pages come in pairs (a spread), so it deletes both.
- **Room beside the book for the arrows**, so they're never cut off by the window edge or the Edit panel (the book is a little smaller to make space).

**Turning pages**
- **A folded corner** on the outer bottom corner of each page, like a real book. It lifts when you point at it, and clicking or tapping it turns the page. Until someone has turned a page once, the corner lifts on its own a few times with a small "turn the page" note.

**Live presence**
- **"here now" in one place.** The Live bar in the bottom-left corner shows how many people are here, on the home page and inside a book. The top right of a book keeps the faces of who's in it (click one to go to their pages), without a second count.

**Photos**
- **Only the person who added a photo can change it** (crop, frame, filter, move, resize, remove), plus the book's creator. Everyone else sees "Added by Wren. Only Wren can change it." Double-clicking someone else's photo does nothing. Whoever fills an empty layout frame is the one who added that photo.

**Safety (every threat in [threats.md](../../threats.md) that applies to what the app has)**
- **"This is me. Hide it."** Select someone else's photo in Edit mode and click **This is me. Hide it**. It's hidden for the whole group right away, without asking the person who posted it, and nobody is told who hid it. *(Unflattering or private photos)*
- **Hidden photos leave the camera roll too.** Before, a reported or removed photo was gone from the page but still in Recently uploaded and the camera roll.
- **Block.** Click the circles next to a book in the library, then **Block** under someone's name. They don't see you in who's here, your cursor or where you are, and you don't see them. **Unblock** undoes it. *(Feeling watched)*
- **Remove someone from the book.** Only the person who made the book sees **Remove** under each name. Nobody else is told. The removed person gets a private note ("You're no longer in Crit test"), goes back to the library if they had the book open, and can't join again with the code. *(Getting removed from the book, The class demo book)*
- **Never shows which books other people are in.** The who's here list says "Online" for someone in a book you're not in, and following them says "You can't follow them right now." *(A second book without you)*

Already covered before 11/30: credit on everything, own-only edits, reports (hidden after 2, intimate photos right away with Take It Down and StopNCII), the add limit, and removing photo location. The threats about reminders, "Can't decide?", exports and memories don't apply yet because the app doesn't have those features. Not built: "the person in the photo can remove anything added on top of it" (the app doesn't know who's in a photo) and keeping a copy of your own photos after being removed.

**Profile circles**
- **The letter sits in the middle** of every circle, at every size.
- **The bucket list's "who's in" circles** were 16px with a 7px letter in dark red on gray. They're now at least 18px, with the same letter color as every other circle (white on dark colors, dark red on light ones), and always a capital letter.
- **Stacked circles overlap less**, so the letter underneath isn't covered.

## Edit cover and a simpler home page (11/21, Victoria)

- **Edit cover.** In **New book**, or **More > Book settings** for a book you have, click **Edit cover** under the covers. Choose a color and pattern (or upload a photo), the tape and the sticker, and **drag the tape and sticker** on the preview to place them (**Put them back** resets them). Everything is in the Keepsake palette and brand kit. Code: [`js/coveredit.js`](js/coveredit.js).
- **Simpler home page.** No decorations around the edges, tagline, "start a new book" arrow or title underline, and no box behind the buttons. The logo, book title and buttons are smaller.
- **No paper grain (noise)** on the background, covers or pages.
- **Removed:** the circle around the page numbers, the stitched line across the top of each page, and the **invite friends** button in an open book.
- **Sizes:** text, buttons and people circles were made a couple of steps bigger, with more room at the bottom of the screen.
- **Who's in a book:** click the people circles on the home page for a list of everyone in the book, with who's online and who's in it now.
- **Smaller buttons** across the site (later made bigger again, see Sizes).
- **Edit panel in tabs** (Photos, Text, Stickers, Layouts, Page) with Undo/Redo up top and a Selected card; `PANEL_TABS` in [`js/editor.js`](js/editor.js) switches back to the old list.
- **New editing tools:** **Add pages** (the arrow under the book turns into **+ Add pages** on the last spread, and there's an **Add pages** tile at the end of the All spreads overview), **Remove pages** (the trash on a spread in the overview, or **Remove these pages** at the bottom of the Page tab; only when everything on them is yours, or it's your book), **page layouts** in the Layouts tab (one per page to start it; swap freely until you fill something in) with photo boxes you fill by double-clicking or dropping a photo ([`js/layouts.js`](js/layouts.js)), **snap guides** and **Center on page**, **Shift-click** to select several things and move or remove them together, note **alignment** and **labels** (paper, tag, rose, tape), and a **lock** next to the × to keep something in place.
- **Page backgrounds:** 24 papers in groups, with Opacity and Size sliders.

## Phones: the spread, then zoom in to edit (11/27, Leandra)

Changes the 11/23 phone layout below. Looking through a book on a phone now shows the **two-page spread** again, so it still feels like a book. Editing is still one page at a time.

- **The spread, as wide as the screen.** Swipe left or right, or tap **Next**, to turn to the next two pages (the 3D page flip). The bottom bar shows "pages 3–4 of 8", with one dot for the bucket list and one for each spread.
- **Edit page asks which page.** Tap **Edit page** and both pages get a dashed outline and an **Edit this page** button, with "tap the page you want to edit" underneath. Tap a page and the book zooms in on it. **Cancel** (or Esc) goes back.
- **Done zooms back out** to the spread, so you can see your changes next to the other page.
- **Double-tapping a photo** edits the page it's on.
- **Unchanged:** the bucket list is still one full-width list, editing works the same as on 11/23 (the short sheet, + Add another, pinch to zoom), and **Add pages** still goes straight into editing the first new page. Laptops are unchanged.

Code: "Phones (11/27)" and "pick a page" in [`js/book.js`](js/book.js), and "Looking through the book (11/27)" and "Edit page: tap the page you want" in [`styles.css`](styles.css).

## Phones: one page at a time (11/23, Leandra)

From the Figma mockups on the Mobile screens page ("Proposed: phone layout for opening a book"). Only on screens 700px wide or less; laptops and tablets keep the two-page spread.

- **One page at a time.** The open book shows one page at full width, so photos, stickers and text are full size. **Swipe** left or right to turn the page (it slides instead of the 3D flip). Rotating the phone sideways, or a wider screen, shows the two-page spread again.
- **The bucket list is a real list.** One scrolling page with full-size text, big checkboxes, who's in, a "p. 3 →" link for done plans, season chips that scroll sideways, and a big **+ Add an idea** button.
- **A calmer header and one bottom bar.** Top: back, the book title, this page's title, and who's here. Bottom: **All pages**, **Edit page** with dots and "page 3 of 8", and **Next** (it turns into **Add pages** on the last page). The camera roll is still in the Photos tab while editing.
- **Editing keeps the page big.** Undo, redo, "editing page 3" and **Done editing** sit across the top, and the tools (Photos, Text, Stickers, Layouts, Page) sit along the bottom. Tap a tool for a **short sheet** that covers the bottom of the screen instead of shrinking the page; tap it again or **✕** to close it. Things you add go on the page you're looking at.
- **The sheet gets out of the way.** Adding a sticker, photo or note closes the sheet so you see the full page, with **Sticker added · + Add another** to reopen it. Turn on **Keep open** to add several in a row.
- **Pinch to zoom while editing.** Pinch to zoom in (up to 300%) and use two fingers to move around. A pill shows the zoom level with **Fit page** to go back. Leaving Edit resets the zoom.

Code: the phone parts of [`js/book.js`](js/book.js) (look for "Phones (11/23)"), `setSingleSide` and `onAdded` in [`js/editor.js`](js/editor.js), `single` in `spreadPagesHtml` in [`js/pages.js`](js/pages.js), and "Phones, one page at a time" at the end of [`styles.css`](styles.css).

## Saving fixes (11/18)

- **Edit waits until it's connected.** Before, anything you did while the bottom bar said "Connecting…" was never sent, and it was wiped when the shared books loaded. Now Edit says "Still connecting…" until the books have loaded.
- **Failed saves aren't silent.** Before, if the database refused one piece of a change, the whole change disappeared without a message. Now each piece is retried on its own, and if something still doesn't save you get a message saying so.

## Run it

```bash
python3 -m http.server 8090
```

Then go to [http://localhost:8090/?room=class](http://localhost:8090/?room=class).

To put it online, drag this folder onto [Netlify Drop](https://app.netlify.com/drop) (a new site, so the 11/13 link stays as it is).

---

*Everything below is from the 11/13 live version and still applies.*

## What's different from the original

- **Join with your name.** The first time you open it, it asks what your friends should call you.
- **Books are invite only.** Your library shows only the books you're in. To join one, click **Join a book** and type its invite code. **Try the class book with the code `IXD415`.** Each book's code shows next to its people in the library (click it to copy), and **Share** copies an invite with the link and the code. New books get their own code.
- **Leave book** is in the **More** menu. The book stays for everyone else; you can come back with its code.
- **Add pages** (under the book) adds two blank pages right after the ones you're on and opens them for editing, so books without a bucket list can grow too.
- **Who's here.** A bar in the bottom-left corner shows **Live**, how many people are here, and a circle for each person. Click it to see a list of everyone here and where they are (which book, which pages, and whether they're editing). **Copy link** copies the link to send to others.
- **Live cursors.** On a spread, you see everyone else on the same pages: their cursor with their name, and a colored outline around whatever they've selected. When someone drags, resizes or rotates something, it glides on your screen as they move it. Each person gets their own color.
- **Here now.** The top right of an open book shows who else is in it. Click someone to jump to the pages they're on.
- **Rooms.** The link ends in `?room=class`. A different room name (`?room=test1`) is a separate set of books, so each test can start fresh.
- **Photos are shared.** Uploaded photos are saved to the room, so everyone sees them. They're shrunk to 1200px to keep them quick to load.
- **Reset demo data** resets the room **for everyone** on that link.

If two people edit the **same spread** at the exact same moment, the last save wins. Different spreads and different ideas never overwrite each other.

## Safety features (from [threats.md](../../threats.md))

- **Every photo, note and sticker shows who added it.** Hover over it, or select it in Edit mode, to see a tag with their name in their color. Nothing is anonymous. *(Mean captions and stickers)*
- **You can only change your own things** (photos too, since 11/30). In Edit mode you can select anyone's item, but only the person who added it can move, resize, rotate, recolor, edit or remove it. The person who **made the book** can change anything. Undo only brings back your own things, so it can never erase what someone else added. Things in the demo books from before this feature have no name on them, so anyone can still change them. *(Erasing someone from the year)*
- **Report.** Select someone else's photo, note or sticker in Edit mode and click **Report**, or open a plan on the bucket list and click **Report this plan**. It's hidden for you right away and hidden for everyone after **2 reports**. Reporting an **intimate photo** removes it for everyone on the first report and shows links to [Take It Down](https://takeitdown.ncmec.org/) and [StopNCII](https://stopncii.org/). Reported things stay in the database (hidden), so they could be reviewed. *(Mean captions, Piling on, Pressure to do risky things, An ex who's still in the group)*
- **A limit on piling on.** One person can add at most **10 things to a spread per minute**. After that they're told how many seconds to wait. *(Piling on)*
- **Photo location is removed.** Every uploaded photo is redrawn and saved as a new JPEG, which drops the hidden location (GPS) info. *(Location in photos)*
- **Tighter database rules** in [`database.rules.json`](database.rules.json): the database only accepts the kinds of data the app uses (books, photos, who's here, cursors), with size limits on each, and nobody can wipe a whole room or list every room in one request.

**What this doesn't stop:** there are no accounts, so the database can't tell people apart. Own-only edits, reports and the add limit are checked by the app, so someone who knows how to edit the code in their browser could get around them. A real version would need sign-in (for example Firebase Authentication) so the database rules can check who is making each change.

## Firebase

The shared books live in a free Firebase Realtime Database. **This is already set up** (project `scrapbook-e2dc2`, config in [`js/firebase-config.js`](js/firebase-config.js)). The steps below are how it was done, in case it ever needs redoing. If the config is emptied, this folder works like the original one-person demo.

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in with a Google account. **Create a project** (any name, Google Analytics can be off).
2. In the left menu, open **Build > Realtime Database** and click **Create Database**. Pick a location, then choose **Start in test mode**.
3. Open the **Rules** tab, replace everything with the contents of [`database.rules.json`](database.rules.json), and click **Publish**.
4. Go to **Project settings** (gear icon) > **Your apps** > the **</>** (Web) button. Register an app (any nickname, no hosting).
5. Copy the values from the `firebaseConfig` it shows into [`js/firebase-config.js`](js/firebase-config.js): `apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId`. If `databaseURL` is missing, copy it from the top of the Realtime Database page (it ends in `firebaseio.com` or `firebasedatabase.app`).
6. Commit and push. The Firebase values aren't secret; they just name the project.

**Privacy note:** anyone who has the link and room name can still read and change the books. That's fine for a class test. Don't put anything private in it.

## Run it

Open a terminal in this folder and run:

```bash
python3 -m http.server 8083
```

Then go to [http://localhost:8083/?room=class](http://localhost:8083/?room=class). To try it as two people on one computer, open the link in a normal window and a private window.

With GitHub Pages on, the link to share is:
`https://victorianeeser.github.io/Bring-People-Together/project/2026-11-13-live/?room=class`

## What was added

| File | What it does |
|---|---|
| `js/firebase-config.js` | Your Firebase project's config |
| `js/sync.js` | Sends changes to the room and applies other people's changes, shares photos, tracks who's here and their cursors |
| `js/identity.js` | Who you are in this browser: an id, the name you typed, and your live color |
| `js/moderation.js` | Safety rules: who can change what, when reported things are hidden, the add limit |
| `js/report.js` | The Report dialog and the take-down help links |
| `database.rules.json` | The Firebase Realtime Database rules to paste into the console |
| `js/join.js` | "Join a book" with an invite code |
| `js/state.js` | Same as before, plus sending every change to the room and adding you to each book |
| `js/storage.js` | Same as before, plus uploading and downloading shared photos |
| `js/book.js` | Same as before, plus redrawing an open book when someone else changes it (it waits until you finish a drag or a page turn) and drawing other people's cursors |
| `js/main.js` | Same as before, plus the join dialog and the "who's here" bar |
| `js/seed.js` | The demo books use a member called Hannah instead of "you" |
