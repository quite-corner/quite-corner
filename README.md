# quiet-corner

A small static website: plain HTML, CSS and JavaScript. No build step, no dependencies, no tracking.

## Files

- `index.html` - structure
- `style.css` - styling
- `script.js` - behaviour and content (the ntfy topic goes here)
- `robots.txt` - asks search engines not to index the site
- `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` - make it installable as an app

## 1. Notifications (ntfy)

When the send button is tapped, the message is posted to a topic on https://ntfy.sh and arrives as a push notification in the ntfy app.

1. Install the ntfy app (Google Play or F-Droid) and tap "+" to subscribe to the topic that is set in `script.js` under `CONFIG.ntfyTopic`.
2. Optional: change the topic to your own long random string (letters, digits, `-` and `_`, 8 to 64 characters). Use the same string in the app.
3. Test it without the site:

       curl -d "test" ntfy.sh/YOUR_TOPIC

Notes:

- The topic is visible in the public source. Anyone who finds it could post to it or read it, so keep it long and random, and don't put anything private on this channel.
- It is one-way. You can't reply through it.
- The message goes through ntfy.sh, a third party. The site itself sends nothing else, but any web request reveals an IP address to the server it goes to.
- If the topic is empty, the button shows a setup note instead.

## 2. Test locally

    python -m http.server 8000

Open `http://localhost:8000`. To test on a phone on the same Wi-Fi, open `http://<computer-ip>:8000`.

## 3. Publish with GitHub Pages

The URL `https://quiet-corner.github.io` needs a GitHub *account or organisation* named `quiet-corner`, with a repository named exactly `quiet-corner.github.io`.

Simpler option: create a repository called `quiet-corner` under your existing account. The URL becomes `https://<your-username>.github.io/quiet-corner/` (your username is visible in it).

Steps:

1. Turn on "Keep my email addresses private" in GitHub Settings > Emails, and use your noreply address for commits.
2. Create the repository (public).
3. Upload these files to the root of the repository (or `git push` them).
4. Go to Settings > Pages. Under "Build and deployment", choose "Deploy from a branch", branch `main`, folder `/ (root)`. Save.
5. Wait a minute or two, then open the site URL.

## Installing it like an app (PWA)

The site is installable. On Android, open it in Chrome, tap the menu (three dots), then "Add to Home screen" or "Install app". It then opens full screen with its own icon.

- It needs the https address (GitHub Pages provides this), not a local file.
- `sw.js` loads the newest files when online and falls back to saved copies offline. Pushed updates reach installed copies the next time she opens it online.
- Icons are `icon-*.png`; names and colours are in `manifest.webmanifest`.

## Privacy

- No analytics, ads, fonts or scripts from other sites.
- Mood choices and thought-experiment answers are never stored or sent.
- Notebook entries are saved in the browser's localStorage on that device only. They do not sync across devices and disappear if browser data is cleared. There is a delete button for each note and for all of them.
- GitHub Pages sites are public by default. Keep personal details out of the repository, including its commit history.
