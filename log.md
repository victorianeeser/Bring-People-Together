# Log

Updated at least weekly. For each entry: what we tested, with whom, what happened, what surprised us. Oldest at the top.

## Nov 2

- **Victoria:** created the repo
- **Maya:** set up the log, todo, numbers and notes
- **Everyone:** added names to the README

## Nov 3

- **Leandra:** tried 3 multiplayer products, added interview takeaways and a transcript
- **Maya:** tried 3 multiplayer products, added interview notes, wrote README paragraph

## Nov 4

- **Victoria:** organized the README by name and the notes by person, tried 3 multiplayer products, added notes and transcripts from 3 interviews, wrote README paragraph, updated numbers and log
- **Maya:** came up with 10 storyboard ideas from her interviews, sketched all 10 by hand, added cropped sketches and descriptions, added her 3 interview transcripts, prototyped storyboard 9 "Settle It" (an iMessage-style group chat where a quick mini game decides the plan and the winner picks), tested the idea with 5 people (Addie, Lanie, Anthony, Charles, Megan), documented their reactions and the prototype changes they led to, added prototype 1 screens
- **Leandra** came up with 10 storyboard sketches from interviews. Picked "study group" idea to pursue prototyping.

## Nov 7

- **Leandra** finished a rough prototype of the study group web app. Ready for testing and tested the prototype with two people.

## Nov 8

- **Victoria:** made a prototype of the Bucket List idea (a shared checklist that turns finished plans into scrapbook pages) with Claude Code

## Nov 9

- **Everyone:** got feedback in class crit ([notes](notes/crit/2026-11-09/crit-notes.md))
- **Victoria:** tested the [Bucket List prototype](notes/victoria/2026-11-08/bucketlist/README.md) with 5 people and changed it based on what they said, including a light and dark mode. [Notes](notes/victoria/2026-11-08/victoria-bucketlist-user-testing.md)

## Nov 10

- **Leandra:** researched existing scrapbook and bucket list platforms (Canva, Mixbook, Memora, The Bucket App) and made a moodboard for the group's digital bucket list and scrapbook platform
- **Everyone:** worked in Figma on inspo, concept, user persona, research, branding, and wireframes (screenshot of [Victoria's workboard](notes/victoria/2026-11-10/figma-board-progress.webp))
- **Everyone:** decided to move forward with Victoria's bucket list and scrapbook idea, and started a [rough draft](project/2026-11-10-rough-draft/) from her prototype
- **Maya:** built a shared whiteboard where several people can draw on the same board at the same time from one link, put it online, and added it to [notes/multiplayer-poc](notes/multiplayer-poc/) ([try it](https://mayawalsh19-art.github.io/multiplayer-poc/?room=class)); in Figma, compared 6 apps that turn photos and plans into books, made 2 inspo boards with notes, and wrote persona notes from her interviews; wrote our final idea and who we're designing for in the README; typed up Monday's [crit notes](notes/crit/2026-11-09/crit-notes.md)

## Nov 12

- **Maya:** created [branding/logo options](notes/maya/2026-11-12/maya.md), created [threats.md](threats.md) and filled it out

## Nov 13

- **Victoria:** redid the [prototype](project/2026-11-13/) so it flows better, getting it ready for this weekend's user testing
- **Leandra:** made a [live version](project/2026-11-13-live/) of the prototype with Claude Code so several people can use it at the same time for our 5-person test: shared books, photos, and a "who's here" bar, synced through Firebase. Set up the Firebase project, tested it with two browsers, and put it online with Netlify ([try it](https://scrapbook-proto.netlify.app/?room=class))
- **Victoria:** tested the [prototype](project/2026-11-13/) with 5 people in person on one shared laptop, one at a time and then as a group. Testers liked testing together. Found that everyone gets added to all three books automatically, "live here" isn't clickable, and the page flip jumps when the edit button pushes the book down. [Notes and photo](notes/victoria/2026-11-13/victoria-user-testing.md)

## Nov 14

- **Leandra:** tested the [live version](project/2026-11-13-live/) with 5 people at the library, each on their own laptop. Joining, adding bucket list ideas and adding stickers all synced to everyone. Found that everyone's circle in the "who's here" bar is the same peach color, and other people see moved items jump instead of slide. [Notes](notes/leandra/2026-11-14/group-testing-notes.md)

## Nov 15

- **Maya:** tested the [live scrapbook](project/2026-11-13-live/) with 5 people. Everyone knew what to click and how to add things, and adding friends was easy. Found that stickers can't be deleted and show up on every spread. [Notes, photos and video](notes/maya/2026-11-15/maya-user-testing.md)

## Nov 16

- **Maya:** added [crit notes](notes/crit/2026-11-16/crit-notes.md) from class, made the [to do list](todo.md) for Wednesday, November 18

## Nov 17

- **Maya:** made the logo more handwritten, made two handmade brand boards (Stuck Together and Keepsake), a sticker set, and 9 multiplayer state designs in Figma. [Notes and images](notes/maya/2026-11-17/maya.md)
- **Leandra:** added safety features from [threats.md](threats.md) to the [live scrapbook](project/2026-11-13-live/) with Claude Code: every photo, note and sticker shows who added it; only the person who added something (or the book's creator) can change or remove it; anyone can report a photo, note, sticker or plan (hidden for them right away, for everyone after 2 reports, and intimate photos are removed on the first report with links to Take It Down and StopNCII); and a limit of 10 additions per person per spread per minute. Set up tighter Firebase database rules ([database.rules.json](project/2026-11-13-live/database.rules.json)) that block wiping a room, unexpected data and oversized uploads, and tested everything with two browsers
- **Victoria:** added to the [live scrapbook](project/2026-11-13-live/): invite codes, an IxD 415 book, leave book, add pages, live dragging, live cursors, a who's here list and a book picker

## Nov 18

- **Maya:** branded the scrapbook prototype as Keepsake with Claude Code: new logo, colors, fonts (secondary font changed to Avenir), stickers, tape and doodles, notebook covers, and all 9 multiplayer states. Tested it and fixed changes not saving. [Notes and images](notes/maya/2026-11-18/maya.md), [prototype](project/2026-11-18-keepsake/)
- **Maya:** added [crit notes](notes/crit/2026-11-18/crit-notes.md) from class
- **Maya:** made the [to do list](todo.md) for Monday, November 23
- **Leandra:** put the [Keepsake version](project/2026-11-18-keepsake/) online at the [live link](https://scrapbook-proto.netlify.app/?room=class) with Claude Code, replacing the 11/13 version. Added [Plausible](https://plausible.io) analytics to count visits (no cookies, no personal data), plus events for key actions like joining, opening or making a book, adding ideas, pages, photos, notes and stickers, and reporting something

## Nov 19

- **Maya:** fixed the [11/18 crit](notes/crit/2026-11-18/crit-notes.md) items in the [Keepsake prototype](project/2026-11-18-keepsake/) with Claude Code: invite-only books, delete only for you, editable bucket list, page backgrounds, videos, camera roll, photo editor (crop, cut-out stickers, filters), tape colors, all brand fonts, and following someone's pages
- **Maya:** cleaned up the edit panel and home page, added more branding elements and paper textures (also in Figma). [Notes and images](notes/maya/2026-11-19/maya.md), [zip for Leandra to put online](project/2026-11-19/keepsake-netlify-drop.zip)

## Nov 21

- **Victoria:** made a new [Keepsake version](project/keepsake/) with two fonts, a simpler home page, Edit cover and editing tools, and put it at the new [live link](https://keepsake2.netlify.app/)

## Nov 22

- **Victoria:** updated the [Keepsake prototype](project/keepsake/) for class ([live link](https://keepsake2.netlify.app/))
- **Victoria:** made two [TikTok videos](notes/tiktok-videos/) (due Nov 23)
- **Victoria:** user tested [Keepsake](https://keepsake2.netlify.app/) with 11 people at a cafe in St. Louis. [Notes](notes/victoria/2026-11-24/victoria-user-testing.md)
- **Maya:** user tested [Keepsake](https://keepsake2.netlify.app/) with 6 people so far. [Notes and recordings](notes/maya/2026-11-22-keepsake-user-testing/user-test-thoughts.md)

## Nov 23

- **Maya:** user tested [Keepsake](https://keepsake2.netlify.app/) with Lily, Cami, Emmie and Alyssa (10 people so far). [Notes and recordings](notes/maya/2026-11-22-keepsake-user-testing/user-test-thoughts.md#lily-1123)
- **Leandra:** with Claude Code, rebuilt the [Keepsake](project/keepsake/) phone version as 6 editable screens in Figma (join, home, join a book, open book, spread, edit spread) on a new [Mobile screens page](https://www.figma.com/design/eXyBNM0n3Ky0jqW9cRPPvq/Bring-People-Together?node-id=204-568), with Keepsake color variables, reusable components and Maya's stickers. Found that the open book is too small to read on phones, so designed a [new phone layout](https://www.figma.com/design/eXyBNM0n3Ky0jqW9cRPPvq/Bring-People-Together?node-id=206-348): the bucket list as a full-width list, one page at a time with swiping, a simpler header and bottom bar, and editing that keeps the page full size (a shorter sticker sheet, pinch to zoom, and "+ Add another" after placing a sticker)
- **Leandra:** with Claude Code, built the new phone layout into the [live Keepsake site](https://keepsake2.netlify.app/): one page at a time with swiping, the bucket list as a list, a bottom bar with Edit page and page dots, and editing with a short sheet, "+ Add another" and pinch to zoom ([what changed](project/keepsake/README.md#phones-one-page-at-a-time-1123-leandra)). Laptops keep the two-page spread

## Nov 24

- **Victoria:** user tested [Keepsake](https://keepsake2.netlify.app/) with 6 more people at the cafe in St. Louis. [Notes](notes/victoria/2026-11-24/victoria-user-testing.md)
- **Leandra:** user tested the new phone layout on [Keepsake](https://keepsake2.netlify.app/) with 10 people on their phones: 2 on 11/24, 5 at Thanksgiving (11/26), and 3 over a group call (11/27), where I sent the link and talked them through it. They found it self-explanatory and pretty easy, jumped straight into adding stickers and photos, and loved seeing things move live and who's on the page. What to fix: zooming felt a little choppy, switching between tool tabs was slow, it wasn't clear that changes save automatically or whether to drag or tap to add things, the pop-up sheet felt too big and couldn't be dragged down, and they wanted more fonts and bigger text. [Notes and photos](notes/leandra/2026-11-24/leandra-phone-testing.md)

## Nov 27

- **Victoria:** user tested [Keepsake](https://keepsake2.netlify.app/) with my 3 cousins. [Notes](notes/victoria/2026-11-24/victoria-user-testing.md)
- **Leandra:** with Claude Code, pointed the repo to the current live site, [keepsake2.netlify.app](https://keepsake2.netlify.app/): the "Try it live" and [Plausible dashboard](https://plausible.io/keepsake2.netlify.app) links in the README, and the steps for [updating the live site](project/keepsake/README.md#updating-the-live-site) (it now updates itself when changes are pushed to GitHub, no more dragging into Netlify)
- **Leandra:** with Claude Code, changed the phone version of the [live Keepsake site](https://keepsake2.netlify.app/): a book now shows the two-page spread again, so it still feels like a book. Tap **Edit page**, pick the page you want, and the book zooms in on it. **Done** zooms back out to the spread ([what changed](project/keepsake/README.md#phones-the-spread-then-zoom-in-to-edit-1127-leandra))

## Nov 28

- **Maya:** user tested [Keepsake](https://keepsake2.netlify.app/) with Logan (11 people so far). [Notes and recording](notes/maya/2026-11-22-keepsake-user-testing/user-test-thoughts.md#logan-1128)

## Nov 30

- **Leandra:** added [crit notes](notes/crit/2026-11-30/crit-notes.md) from class
- **Victoria:** wrote up [user testing notes](notes/victoria/2026-11-24/victoria-user-testing.md) by date (11/22, 11/24, 11/27), 20 people total, and updated [numbers](numbers.md)
- **Maya:** marked everyone's user testing done and made the next [to do list](todo.md): 7 more user tests each and the presentation (12/7), and refining the prototype from the [11/30 crit notes](notes/crit/2026-11-30/crit-notes.md) (12/2). Added photo, safety and profile circle items to the crit notes
- **Maya:** with Claude Code, made the [11/30 crit fixes](project/keepsake/README.md#1130-crit-fixes-maya) in [Keepsake](project/keepsake/): arrows beside the book, clearer buttons, Edit on the side, a page corner to turn the page, the Live count only in the corner, only you can edit your photos, "This is me. Hide it", block, remove someone, and profile circles that fit

## Dec 1

- **Leandra:** moved the live site to my Netlify, since the old one (keepsake2) ran out of deploy credits. Keepsake is now at [keepsake-proto.netlify.app](https://keepsake-proto.netlify.app/), and the [visitor stats](https://plausible.io/keepsake-proto.netlify.app) moved with it (same count, just renamed). Updated the links in the README and the steps for [updating the live site](project/keepsake/README.md#updating-the-live-site) (drag the `keepsake` folder into Netlify, since pushing to GitHub no longer updates it)

## Dec 2

- **Maya:** added [crit notes](notes/crit/2026-12-02/crit-notes.md) from class and updated the [to do list](todo.md): everyone makes the final presentation together by Wednesday 12/9. Split up the presentation slides (Maya process, Leandra solution, Victoria intro and problem/research, everyone what we learned). Leandra refines the prototype from the 12/2 crit notes, and Victoria makes the live demo book and its code

## Dec 3

- **Maya:** finished the last 7 [user tests](notes/maya/2026-12-03-keepsake-user-testing/user-test-thoughts.md) (Jami, Brian, Patricia, Perry, Sophia, Cami E and Megan) and updated [numbers](numbers.md)
- **Victoria:** user tested [Keepsake](https://keepsake-proto.netlify.app/) online with 6 people, all at the same time. Everyone could use it together and they liked all the features. They want Delete moved into More, to see who's live in each book instead of the total, and a sticker sometimes went behind the middle divider when dragged. Updated [numbers](numbers.md). [Notes](notes/victoria/2026-12-03/victoria-user-testing.md)
- **Victoria:** with Claude Code, polished [Keepsake](project/keepsake/):
  - **Stickers:** added Vacation stickers and a rainbow and camera
  - **Pages:** blue dots and blue gingham paper
  - **People:** Mute and Block in a ⋯ menu, custom 6-character invite codes, faces at the top right show who's on which page when you hover
  - **Buttons:** bigger buttons, and a pencil for Edit
  - **Bucket list:** a cleaner page, a "← bucket list" tab on the book's top edge, and a way to undo "We did it!"

## Dec 4

- **Maya:** finished my [presentation slides](notes/maya/2026-12-04-presentation-slides/presentation-slides.md): simplified process slides, added 4 user testing slides, put the deck in order, wrote speaker notes and my "what we learned" post-it. Added a "5 in live interaction" tally to [numbers](numbers.md), fixed the README links (everyone's tests, storyboards, presentation) and added a Storyboards + Testing page to our [Figma file](https://www.figma.com/design/eXyBNM0n3Ky0jqW9cRPPvq/Bring-People-Together?node-id=297-2)
- **Leandra:** user tested [Keepsake](https://keepsake-proto.netlify.app/) with 5 people at work, 3 at the same time and 2 on their own. They liked the idea and found it fun and intuitive. They noticed new stickers all land in the middle of the page, there is still no "Saved" status, and wondered if profile pictures would make people easier to tell apart. Also tested with Kira and Tessa over a group call, who liked seeing who's in on each plan; flipping between pages with different backgrounds was a little glitchy. Updated [numbers](numbers.md). [Notes](notes/leandra/2026-12-04/leandra-user-testing.md)

## Dec 6

- **Maya:** marked everyone's user testing done in the [to do list](todo.md), since we reached 100 of 100 in [numbers](numbers.md)
- **Victoria:** wrote up her [12/3 test](notes/victoria/2026-12-03/victoria-user-testing.md) with a screenshot of all 6 in the book at once, and updated [numbers](numbers.md) to 100 of 100

## Dec 7

- **Maya:** linked our [final presentation slides](https://www.figma.com/slides/4EhCgs0Byf13EpFVGf2jUC/Keepsake?node-id=2-130) for Wednesday in the README and [to do list](todo.md). Noted in [numbers](numbers.md) that we met the 5-at-once goal (6 live on 12/3). Put everyone's slide images in their own notes folder ([Maya](notes/maya/2026-12-04-presentation-slides/presentation-slides.md), [Victoria](notes/victoria/2026-12-07-presentation-slides/presentation-slides.md), [Leandra](notes/leandra/2026-12-07-presentation-slides/presentation-slides.md)) and added my 30 ideas, 3 prototypes and testing in real life slides. Marked the presentation, everyone's slides, the demo book and Leandra's prototype refinements done in the [to do list](todo.md); then marked the "what we learned" slides done (post-its from all three of us), so everything for Wednesday is done
- **Victoria:** finished the intro and problem/research slides, and made the book for the live demo, its join code and the live demo slides. Added her "what we learned" post-it and [12/4 crit notes](notes/crit/2026-12-04/crit-notes.md): move Delete into More (only the book's maker can delete) and stickers sometimes disappearing when dragged between pages
- **Victoria:** final polish on the [prototype](project/keepsake/) before the presentation:
  - **Welcome:** you pick your own color when you first join
  - **Add an idea:** fits on one screen with Cancel and Save at the top, lines between sections, and 8 categories with their own icons and colors. You can pick more than one, and the icons show on the bucket list too
  - **Stickers:** 8 new vacation stickers, flip-flops redrawn as a real pair, all doodles one color with no shadow and sorted by thickness. Tape and doodle color can be changed from a dropdown, like photo tape
  - **Book settings:** Cancel and Save at the top, a small edit button for the cover, and the bucket list switch moved under the invite code
  - **Smaller things:** Grey replaces Sky, a smaller bucket list tab, page-turn hint, Add pages button and toasts. Removed "Remove these pages" and the IXD415 test hint
  - **Checked:** works on phone, and up to 100 people can be live at once (15 for the presentation is fine)
- **Leandra:** finished the solution slides and refined the [prototype](project/keepsake/) from the [12/2 crit notes](notes/crit/2026-12-02/crit-notes.md). Added her "what we learned" post-it

## Dec 8

- **Victoria:** pulled the [prototype](project/keepsake/) and checked it matches the [live site](https://keepsake-proto.netlify.app/), then revamped the bucket list before the presentation:
  - **Bucket list:** smaller, medium-weight titles, 6 ideas on the left page and 7 on the right, spaced to fill the page. Long lists keep the same spacing on every page, and the list stays in the same spot when you switch seasons or open and close the book
  - **Dates:** ideas can have an optional date, picked from a calendar and shown on the list
  - **Sort:** a new Sort button to order ideas by season, date, category, newest or A to Z. Its arrow stays put when you flip back to the bucket list
  - **Season tabs:** soft rose, with a lighter hover so it's easy to tell apart from the selected tab
  - **Add an idea:** smaller so nothing gets cut off. Category has an "Other" option where you type your own, and cost can be an exact amount
  - **Smaller things:** search is now a round button like the other two and opens slowly, the page corner only peels when you hover, removed the "turn the page" hints, smaller "Nothing for Summer yet" and "Add an idea", Remove turns white on hover, a smaller keepsake logo, and a clearer who's-here list (you at the top, then only other people by book, with no empty groups)
