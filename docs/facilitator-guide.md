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

1. Open the aquarium page on the laptop and press **Başla** (Start). The status should read
   "Telefon bekleniyor" (waiting for phone) and a QR code should be visible.
2. Scan the QR code with the phone. The phone should say "Okyanusa bağlı" (connected) and the
   laptop's status should change to "Telefon bağlı" (phone connected).
3. Add a few demo creatures with `Shift` + `D` to preview the motion.

If the phone says "Bağlantı kurulamadı" (could not connect), the network may be isolating devices
from each other (common on guest networks). Use one of the **fallbacks in section 5**.

## 2. Running the session

Every child follows the same three steps, always in the same order. Predictability matters.

1. **Pick and color (5–10 min).** The child picks a template or draws a creature on the free sheet.
   Choosing a template is just as valid as drawing in detail; no need to push for "better".
2. **Capture and bring to life (1 min).** Place the sheet on the table. Frame the four black squares
   with the phone; when it says "**Hazır!**" (Ready), press the big button. Within a second the
   creature starts moving on top of the paper.
3. **Send (30 sec).** The child may type a name (optional) and presses **Okyanusa Gönder**
   (Send to the ocean) themselves. The phone says "Look at the big screen!" and the creature
   appears on the projector.

At the end, all creatures swim together. Remove them one by one with `⌫`, or simply leave the
screen on.

## 3. Tips for autistic children

- **Same order, same words.** Describe each step with the same wording as the on-screen text.
- **Low sensory load.** Motion is slow and calm; sound is off by default. The ambient sound
  (`M`) soothes some children and bothers others; decide for your group.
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

Photos are processed on the phone and never uploaded. Names are optional and appear on screen for
a few seconds only. Reloading the aquarium page clears all creatures.

## 7. After the session: publish the memories

Children can open the group's aquarium from home by scanning the QR code on their card. The
creatures are published as a static file in the repository.

### Before: prepare the cards

1. Open `kart.html` and enter a four-letter-or-digit group code (e.g. `GUN1`). Use a different
   code for each group.
2. Enter the text to print on the card and the number of cards, then press **Yazdır** (Print).
3. Note the event address shown on the page (`index.html#GUN1`). Open the aquarium page with
   **this address** on event day; creatures are saved to this card only then.

### During: automatic saving

The aquarium page saves every added creature in the laptop's browser. They return when the page
is reloaded with the same code. Removing a creature with `⌫` also deletes its saved record.

### After: export

1. Open the facilitator panel with `H`. Check the saved count under "Kayıtlı anılar" and type a
   group title (e.g. "15 Aralık grubu").
2. Press **Anıları dışa aktar** (export); `anilar-GUN1.json` is downloaded.
3. Add the file to the `anilar` folder of the repository: on GitHub, open the folder, choose
   **Add file → Upload files**, select the file and commit. Within minutes the cards work.
4. Test by scanning one card with a phone.

Note: memory files are public. Record creature names only, never children's names. To remove a
fish, delete its entry from the file and update the repository.

## 8. Clearing the screen

- Press `Shift` + `⌫` twice to clear all creatures from the screen. Saved records are kept and
  return when you reopen the page with the same code.
- Use a new code for each new group: the "değiştir" (change) link in the panel, or add `#NEWCODE`
  to the address.
