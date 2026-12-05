# knight-owl

# Knight Owl Chess

A responsive chess homepage inspired by Chess.com, built with plain HTML, CSS and JavaScript. Instead of copying Chess.com, I made my own idea: a cosy club for people who play late in the evening. The logo, chess pieces, night-sky picture and icons are simple SVGs made for this project.

## What's on the page

1. **Navigation bar**: logo, links, Log in and Sign up (becomes a Menu button on small screens)
2. **Hero**: night-sky background, heading, tagline and Play now button
3. **Chessboard**: a playable mate-in-one puzzle
4. **Features**: Play online, Puzzles, Lessons and Tournaments cards
5. **Call to action**: create an account
6. **Footer**: links, social icons and copyright

## Interactive features

- Mobile menu (closes on link click or Escape)
- Play now window with a choice of game length
- Sign up and Log in forms with validation messages
- Chess puzzle with legal moves, checkmate detection, hint and reset
- Board colour switcher
- Lesson tips, tournament countdown and "Save my seat" button
- Pop-up messages (toasts) after actions

## How to run

1. Download or clone this repository.
2. Open `index.html` in a browser. No installation is needed.

Optional: in VS Code, right-click `index.html` and choose **Open with Live Server**.

## Folder structure

```
index.html
css/style.css
js/script.js
images/        logo, background, pieces, icons
fonts/         Bricolage Grotesque and Instrument Sans (Open Font License)
screenshots/
README.md
```

## Screenshots

![Desktop](screenshots/desktop-full.png)

| Mobile | Mobile menu |
|---|---|
| ![Mobile](screenshots/mobile-full.png) | ![Menu](screenshots/mobile-menu.png) |

![Puzzle solved](screenshots/puzzle-solved.png)

![Play now](screenshots/play-now.png)

## Limitations

- This is a front-end demo: there is no real online play, and accounts are not saved (refreshing the page resets everything).
- The puzzle does not handle castling, en passant or promotion, because this position doesn't need them.

## Credits

Layout ideas are inspired by [Chess.com](https://www.chess.com/), for educational use only. This project is not affiliated with Chess.com.
