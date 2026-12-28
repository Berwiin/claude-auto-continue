<div align="center">

# ⏳ Claude Auto Continue

**Hit the usage limit? Go grab a coffee. Your chat picks up again after the reset.**

A tiny userscript for [Claude.ai](https://claude.ai/) that spots the usage limit reset time and sends `continue` for you after a delay you choose, from 1 second to 1 hour.

[![Install](https://img.shields.io/badge/Install-userscript-d97706?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/TheBerwin/Claude-auto-continue/main/claude-auto-continue.user.js)

[![License: MIT](https://img.shields.io/badge/license-MIT-303541)](./LICENSE)
![Languages](https://img.shields.io/badge/languages-6-303541)
![Dependencies](https://img.shields.io/badge/dependencies-none-303541)

<img src="./assets/claude-auto-continue-final-preview.svg" alt="Illustration of the Claude Auto Continue panel in the bottom right corner of Claude.ai" width="850">

</div>

## ✨ Features

| | |
|---|---|
| 🔎 **Reset detection** | Reads the reset time from the notice above the message box or under the last reply |
| ⏱️ **Adjustable delay** | Sends `continue` 5, 10, 15 or 30 seconds, 1, 2 or 5 minutes after the reset, or after your own time |
| ⏳ **Live countdown** | Shows how long is left until the message is sent |
| ↔️ **Movable panel** | Drag it anywhere on the page, it remembers its place |
| 🤏 **Compact mode** | Shrinks to a small bar with just the switch and the countdown |
| 🧠 **Real notices only** | Nothing is scheduled until you actually hit the limit, text in the conversation is ignored |
| 🕓 **Your own reset time** | Enter the time yourself whenever you want to |
| ↻ **Detect again** | Checks the chat for the limit notice on demand |
| 👆 **Manual button** | Sends `continue` right away with one click |
| ⚡ **Five macros** | Your own messages, each sent with one click |
| 🛡️ **Safe with drafts** | Sends nothing if you already have text in the message box |
| 🎯 **Right chat only** | Sends automatically only in chats stopped by the limit, and waits for you to open them |
| 🔁 **Keeps watching** | After sending, it waits for the next reset in the same tab |
| 🌍 **Six languages** | English, Čeština, Español, Deutsch, Français, 中文 |

## 🚀 Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open the **[userscript](https://raw.githubusercontent.com/TheBerwin/Claude-auto-continue/main/claude-auto-continue.user.js)** and confirm the installation.
3. Refresh [Claude.ai](https://claude.ai/). The panel appears in the bottom right corner.

## 🕹️ Usage

1. Tick **Enable automatic continue** above the send button. It is off by default.
2. Choose the delay in **Send after reset**. The default is 1 minute.
3. When you hit the limit, the panel shows the detected reset, the scheduled send time and a countdown.
4. Leave the chat open and the computer awake. The script does the rest.

To cancel a scheduled send, untick the checkbox.

### If the reset is not detected

- **Detect again** checks the chat right away. It also continues a chat that says `Stopped by a usage limit. You can try again now.`
- **Reset time** lets you enter the time yourself. Type it and click **Set**. A time that has already passed today means tomorrow. Click **Cancel** to remove it.

A time you set yourself has priority over a detected one, and your delay is added to it.

### If you switch to another chat

The script sends only in the chat that is open. If you are elsewhere when the time comes, it waits and continues the stopped chat a few seconds after you open it again, up to 12 hours later. If the chat has been continued in the meantime, it sends nothing. With a reset time you set yourself, it always sends.

### Setting the delay

Pick a preset, or choose **Custom…** and type any number of seconds from 1 to 3600. You can change the delay while a send is already scheduled and the countdown adjusts right away.

Very short delays can be too early if Claude needs a moment to lift the limit. If that happens to you, try 30 seconds or more.

### Macros

Below the line in the panel there are five buttons for messages you send often.

1. Click the pencil **✎** next to a macro.
2. Enter a name for the button and the message to send, then click **Save**. Messages can have several lines.
3. Click the macro button. The message is sent to the open chat right away.

Macros work whether or not automatic continue is enabled. If you already have text in the message box, nothing is sent.

### Moving and shrinking the panel

<img src="./assets/compact-panel.svg" alt="Compact panel with the on/off switch, the countdown and the expand button" width="190">

- **Move:** drag the panel by its top bar.
- **Shrink or expand:** click the arrow button.
- **Reset the position:** double click the top bar.

The delay, position, size, language and macros are all remembered.

## ⚙️ How it works

```mermaid
flowchart LR
    A[Limit notice appears] --> B[Read reset time]
    B --> C[Wait for reset + your delay]
    C --> D{Is the chat open?}
    D -- No --> G[Wait until it is opened]
    G --> H
    D -- Yes --> H{Is the message box empty?}
    H -- Yes --> E[Send continue]
    H -- No --> F[Send nothing]
```

The page is checked every 3 seconds until a reset time is found, then a single send is scheduled. Once it is done, the script starts watching for the next reset. Times use your browser's local timezone.

## ⚠️ Good to know

- **It does not bypass usage limits.** It only waits for the reset, and sending `continue` counts towards your usage like any other message.
- **The notice must be in English**, for example `Usage limit reached · Resets tomorrow at 12:00 AM` or `Your usage limit resets Dec 28 at 12:00 AM`. Times with or without a date work, in both 12 hour and 24 hour format. The panel language does not affect this.
- **Background tabs can be a little late.** Browsers may slow down or suspend tabs you are not looking at. If the computer was asleep, the message is sent after it wakes up.
- **Claude's interface can change.** If that breaks detection or sending, please open an issue.

## 🔒 Privacy

Everything runs locally in your browser. The script makes no network requests of its own and has no analytics. Your settings, macros, detected reset times and the addresses of those chats are kept in the browser's local storage.

## 🐛 Support

Found a bug? [Open an issue](https://github.com/TheBerwin/Claude-auto-continue/issues) and include your browser and the exact wording of the limit notice.

## 📄 License

Released under the [MIT License](./LICENSE).

<div align="center">
<sub>Unofficial community project. Not affiliated with or endorsed by Anthropic.</sub>
</div>
