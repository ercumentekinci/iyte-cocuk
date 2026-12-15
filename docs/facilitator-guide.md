# Facilitator Guide – Paper to Ocean

A ten-minute read for anyone running the workshop for the first time.

## 1. Before the session

### Materials

- [ ] Print the 30 template sheets plus the "Free Drawing" sheet on A4: `docs/sablonlar.pdf`.
      Printer settings: 100% scale, no margins. Make sure the black squares in the four corners
      print completely; the phone uses them to find the page.
- [ ] Colored pencils (bold, dark colors work best; pencil also works).
- [ ] Laptop, projector, phone, chargers.
- [ ] A well-lit table for drawing, ideally with a dark, plain surface (white paper on a white
      table is hard to find; a dark cloth or cardboard is enough).

### Check the venue Wi-Fi (5 minutes)

1. Open the aquarium page on the laptop and press **Başla** (Start). The status button in the top
   left should read "Telefon bekleniyor" (waiting for phone). Press it to open the QR code. So that
   it never distracts children watching the screen, this window never opens by itself; it closes
   itself once the phone connects, and pressing the button again (or `S`) also closes it.
2. Scan the QR code with the phone. The phone should say "Okyanusa bağlı" (connected) and the
   laptop's status should change to "Telefon bağlı" (phone connected).
3. Add a few demo creatures with `Shift` + `D` to preview the motion. Demo creatures are not
   saved, so they disappear on reload.
4. A real test capture from the phone is saved under the group's code and would end up in the
   evening export. Before the children arrive, press **Kayıtları sil** twice in the `H` panel; it
   should read "Henüz kayıt yok".

If the phone says "Bağlantı kurulamadı" (could not connect), the network may be isolating devices
from each other (common on guest networks). Use one of the **fallbacks in section 5**.

## 2. Running the session

Every child follows the same three steps, always in the same order. Predictability matters.

1. **Pick and color (5–10 min).** The child picks a template or draws a creature on the free sheet.
   Choosing a template is just as valid as drawing in detail; no need to push for "better".
   When handing out the sheet, say one sentence: **drawing and coloring stay inside the dashed blue
   line.** Color that spills past it, especially onto the black corner squares, stops the phone
   from finding the sheet.
2. **Capture and bring to life (1 min).** Place the sheet on the table. Frame the four black squares
   with the phone; when it says "**Hazır!**" (Ready), press the big button. Within a second the
   creature starts moving on top of the paper.
3. **Send (30 sec).** The child may type a name (optional) and presses **Okyanusa Gönder**
   (Send to the ocean) themselves. The phone says "Look at the big screen!" and the creature
   appears on the projector.

At the end, all creatures swim together; leave the screen on. **Do not use `⌫` to close:** it
removes the last-added creature and permanently deletes its saved record, so that fish never
reaches the memories page. Use it only to undo a bad capture right away. To clear the screen, press
`Shift` + `⌫` twice; that keeps the records.

## 3. Tips for autistic children

- **Same order, same words.** Describe each step with the same wording as the on-screen text.
- **Low sensory load.** Motion is slow and calm, and there is no sound or music. The phone
  connection window only appears when you open it.
- **A sense of control.** Let the child choose the movement style, whether to name the creature,
  and who presses the send button. Let them hold the phone if they want to.
- **No failure.** The app never reports an error; guidance is neutral ("Move a little closer").
  Every drawing is accepted as it is.
- **Little waiting.** Processing takes under a second; every child sees the result immediately.

## 4. Troubleshooting

| Symptom | Likely cause | What to do |
|---|---|---|
| Laptop stuck on "connecting to discovery service" | No internet | Check the laptop's connection; it retries automatically |
| Phone says "Okyanus bulunamadı" (ocean not found) | Aquarium page closed or wrong code | Make sure the aquarium page is open and the code in the phone's address matches the one on screen |
| Phone says "Bağlantı kurulamadı" | Network isolates devices | Use the hotspot or drag-and-drop fallback (section 5) |
| "Köşe işaretleri bulunamadı" (corner marks not found) | Squares missing or blurred | Make sure all four black squares are visible; move closer or farther; add light; use a dark background |
| Creature looks hollow (outline only) | Gap in the drawing's outline | Close the line with a bold pen and capture again |
| Wrong species detected | Paint or smudge over the type code | Tap the species chip on the phone and pick the right one |
| "Okyanusa ulaşılamadı" (could not reach the ocean) | Connection dropped | Use **Görseli kaydet** (save image), transfer it to the laptop and drop it on the aquarium page |
| Camera won't open | Chrome has no camera permission | Grant camera access in the phone's settings; the address must start with `https://` |
| Phone screen dims | Screen timeout | Keep the page in the foreground; the page keeps the screen awake while open |

## 5. Fallbacks

- **Hotspot:** If the venue network isolates devices, turn on the phone's hotspot and connect the
  laptop to it. The phone reaches the discovery service over mobile data; images stay inside the
  hotspot network.
- **Drag and drop:** If no connection can be made, tap **Görseli kaydet** (save image) on the phone,
  transfer the file to the laptop by any means (cable, AirDrop, message) and drop it on the
  aquarium page. Raw photos work too; the laptop runs the same pipeline.
- **Keyboard:** `Shift` + `D` adds demo creatures so you can still show the screen.

## 6. Privacy

Photos are processed on the phone and never uploaded. Names are optional. Creature names and
drawings are saved in the aquarium laptop's browser and survive a reload. Once exported and added to
the repository they are **public** on the memories page, so never ask for children's names; only the
fish gets a name.

## 7. After the session: publish the memories

Children can open the group's aquarium from home by scanning the QR code on their card. The
creatures are published as a static file in the repository.

### Before: prepare the cards

1. Open `kart.html` **from the GitHub Pages address**. On a local address the page shows a red
   warning and disables printing, because the QR code would not work at home. Presets can be passed in
   the address: `kart.html?code=GUN1&title=…&count=15&color=turkuaz` (colors: turkuaz, mercan, mor).
2. Enter a four-letter-or-digit group code (e.g. `GUN1`, a different one per group), the card text,
   the number of cards and the color, then press **Yazdır** (Print) at 100% scale.
3. Note the event address shown on the page (`index.html#GUN1`). Open the aquarium page with
   **this address** on event day; creatures are saved to this card only then.

### During: automatic saving

The aquarium page saves every added creature in the laptop's browser. They return when the page
is reloaded with the same code. Removing a creature with `⌫` also deletes its saved record.

Right after a reload the status may read "Kod hâlâ kullanımda, yeniden deneniyor…" (code still in
use, retrying): the signaling service remembers the old page for a few seconds. The aquarium keeps
the code and reconnects by itself. If it persists, check for another open tab with the aquarium.

### After: export

1. Open the facilitator panel with `H`. Check the saved count under "Kayıtlı anılar" and type a
   group title (e.g. "15 Aralık grubu").
2. Press **Anıları dışa aktar** (export); `GUN1.json` is downloaded.
3. Add the file **without renaming it** to the `anilar` folder of the repository: on GitHub, open the
   folder, choose **Add file → Upload files**, select the file and commit. Within minutes the cards work.
4. Test by scanning one card with a phone. The strip at the bottom shows each fish's picture and
   name; tapping one makes that fish grow and glow.

If the aquarium was opened with a different code (e.g. `#GUN1` was missing from the address), the
downloaded file has a different name. Rename it to the card's code (`GUN1.json`) before uploading;
the memories page finds the file by its name.

Note: memory files are public. Record creature names only, never children's names. To remove a
fish, delete its entry from the file and update the repository.

## 8. Clearing the screen

- Press `Shift` + `⌫` twice to clear all creatures from the screen. Saved records are kept and
  return when you reopen the page with the same code. To delete them permanently, press
  **Kayıtları sil** twice in the `H` panel (only after exporting).
- Use a new code for each new group: the "değiştir" (change) link in the panel, or add `#NEWCODE`
  to the address.
