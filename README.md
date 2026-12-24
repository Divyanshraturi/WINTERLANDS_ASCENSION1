<<<<<<< HEAD
# JingleRush — Christmas Ascension 2.0

A browser-based Christmas arcade adventure with five winter trials and the original Merry Mug Beats rhythm game.

## Run locally
Open `index.html` directly, or serve this folder with VS Code Live Server.

## Homepage music
The Winterland homepage features an original, locally synthesized 20-second instrumental theme. It starts after the player presses **ENTER WINTERLAND**, loops continuously, and respects the music toggle and volume slider. No external audio files or third-party music services are required.

## Player data
Player name, avatar, progress, stamps, scores, daily rewards, and audio preferences are stored in browser `localStorage`.

## Notes
- Leaderboard scores are local demo scores, not a shared online leaderboard.
- The souvenir card is generated in the browser.
- The original Merry Mug Beats rhythm game remains included.

## Latest maintenance
- Replaced the floating Santa login decoration with a snowflake.
- Added a dedicated homepage music bus so the theme fades out when a trial starts.
- Fixed trial timer cleanup and stale reflex / memory callbacks when restarting or leaving a trial.
- Fixed the Chimney Catch target refresh.
- Prevented duplicate XP, coin, and stamp completion rewards on replay; best scores can still improve.

## Validation
JavaScript syntax check, HTML parsing, duplicate-ID scan, required selector scan, and CSS brace-balance check passed. A full cross-browser / mobile QA pass is still recommended before public release.

- Removed the animated Santa-and-sleigh from the hub background.
- Resized the red Continue Adventure button with a fixed desktop max-width and full-width mobile layout.
=======
# WINTERLANDS_ASCENSION1
>>>>>>> 72151d84ea0859dc04e805eb7068322453e02de8
