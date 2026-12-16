# WikiThis app mocks (2027)

Clickable, high-fidelity phone mocks for the WikiThis app. They follow one evening's topic, "Why do mushrooms appear after rain?", from start to finish.

## Files

- `gen.py` builds every screen from one design system. Run `python3 gen.py <outdir>` to write the `.dc.html` screens and `canvas.json`.
- `project/` holds the output of `gen.py`, already generated.

Change a screen by editing `gen.py` and running it again. Don't edit the files in `project/` by hand.

## Screens

| Row | Screens |
| --- | --- |
| Start | Welcome on iOS, Welcome on the web |
| The evening | Tonight, Look Closer (camera), Building, Topic, Film, Play, Receipts |
| With a kid, and after | Your Brief, Teach It Back, Spore Print, Map, That's Tonight, Membership |
| Dark appearance | Each themed screen again, with `dark` set to true |

## Who it's for

WikiThis is for adults 18 and over, learning alone or with a kid. There is no question asking whether you're a parent.

- **On iOS** there is a one-time age check. The app asks Apple's [Declared Age Range](https://developer.apple.com/documentation/declaredagerange) API whether you're 18 or older, and only the age range is shared, never a birthday. If you decline, you're asked to confirm that you're 18 or older yourself. Either answer is saved, and the app never asks again.
- **In a browser** there is no gate. People start learning right away.

## Design system

- **Type:** the SF Pro stack, with Inter standing in where SF Pro isn't available. The type scale is 34, 28, 20, 17, 15 and 13 px.
- **Layout:** iOS inset grouped lists, capsule buttons and a floating glass tab bar.
- **Color:** light and true-dark tokens are set in `theme()`. Amber marks tonight's topic and green marks anything checked.
- **Accessibility:** touch targets are at least 44 px and text contrast is at least 4.5:1.
- **Interaction:** every tappable element either links to another screen or changes state. None of them are dead.

Prices on the Membership screen are placeholders, written as `[YOUR PRICE]`.
