> 🌐 Also available in [Greek (Ελληνικά)](README.el.md)

# QRoom

A privacy-first, QR-code based Progressive Web App (PWA) to help students log their classroom seating on-device and facilitate anonymized COVID-19 contact tracing.

Originally created as **COCOTR@CE** at the Computer Engineering and Informatics Department (CEID), University of Patras, and upgraded to **QRoom** with a modern Material You / Academic Minimalist interface, dark mode support, and zero-PII anonymized reporting.

## Key Features

- **100% On-Device & Private:** Seating logs are stored exclusively in the browser's `IndexedDB` (`recordsDB`). Nothing is ever sent to a server.
- **Instant QR Check-In:** Built-in camera QR scanner (`ZXing`) with camera source selection and flashlight toggle.
- **Manual Seat Entry:** Accessible bottom-sheet fallback (`<dialog>`) with dynamic room, row, and seat-capacity pickers driven by `json/rooms.json`.
- **My Seating History:** Displays the last 7 days grouped by day, with per-entry deletion, full local data wipe, and automatic 30-day purge.
- **Zero-PII COVID Report:** Filters the preceding 7 days from a chosen date, previews the anonymized JSON payload (`room`, `row`, `seat`, `ts`), and exports via `mailto:` or clipboard.
- **QR Sticker Generator (`/generator`):** Split-screen staff tool with drag-and-drop JSON upload, label sheet presets (A4 12-up, A4 24-up, US Letter 10-up), live print preview, and scannable QR generation.
- **GitHub Pages Ready:** Uses relative paths (`./`) and works offline as an installable PWA.

## Deploying on GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` (or `master`) and `/ (root)`, then click **Save**.
4. GitHub Pages automatically serves the site over **HTTPS** (required for camera access on mobile devices).
5. The main app will be available at `https://<username>.github.io/<repo>/` and the sticker generator at `https://<username>.github.io/<repo>/generator/`.

## Configuration

### Defining Room Layouts (`json/rooms.json`)
Edit `json/rooms.json` to match your classrooms and auditoriums:

```json
{
  "rooms": [
    {
      "roomName": "Β4",
      "standardRows": {
        "nrows": 10,
        "nseats": 14
      },
      "exceptRows": [
        { "rowid": 2, "nseats": 12 }
      ]
    }
  ]
}
```

### Contact Tracing Coordinators (`json/contactpersons.json`)
Edit `json/contactpersons.json` to set the recipient email addresses used by the **Send to COVID Coordinator** action.

## License & Credits

- Provided under the **Apache 2.0 License** (see [LICENSE](LICENSE)).
- Originally created by **Andreas Komninos** (CEID, University of Patras, 2021).
- Powered by [ZXing TypeScript Library](https://github.com/zxing-js/library), [QRCode.js](https://davidshimjs.github.io/qrcodejs/), [idb](https://github.com/jakearchibald/idb), and [Tailwind CSS](https://tailwindcss.com/).
