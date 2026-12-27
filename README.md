<div align="center">

# ⏳ Claude Auto Continue

**Hit the usage limit? Go grab a coffee. Your chat picks up again after the reset.**

A tiny userscript for [Claude.ai](https://claude.ai/) that spots the usage limit reset time and sends `continue` for you one minute later.

[![Install](https://img.shields.io/badge/Install-userscript-d97706?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/Berwiin/claude-auto-continue/main/claude-auto-continue.user.js)

[![License: MIT](https://img.shields.io/badge/license-MIT-303541)](./LICENSE)
![Languages](https://img.shields.io/badge/languages-6-303541)
![Dependencies](https://img.shields.io/badge/dependencies-none-303541)

<img src="./assets/claude-auto-continue-final-preview.svg" alt="Illustration of the Claude Auto Continue panel in the bottom right corner of Claude.ai" width="850">

</div>

## ✨ Features

| | |
|---|---|
| 🔎 **Reset detection** | Reads the reset time from Claude's usage limit notice |
| ⏱️ **Automatic continue** | Sends `continue` 60 seconds after the reset |
| 👆 **Manual button** | Sends `continue` right away with one click |
| 🛡️ **Safe with drafts** | Sends nothing if you already have text in the message box |
| 🎯 **Right chat only** | Sends automatically only in the chat where the reset was detected |
| 🌍 **Six languages** | English, Čeština, Español, Deutsch, Français, 中文 |

## 🚀 Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open the **[userscript](https://raw.githubusercontent.com/Berwiin/claude-auto-continue/main/claude-auto-continue.user.js)** and confirm the installation.
3. Refresh [Claude.ai](https://claude.ai/). The panel appears in the bottom right corner.

## 🕹️ Usage

1. Tick **Enable automatic continue** in the panel. It is off by default.
2. When you hit the limit, stay in that chat. The panel shows the detected reset and the scheduled send time.
3. Leave the tab open and the computer awake. The script does the rest.

## ⚙️ How it works

```mermaid
flowchart LR
    A[Limit notice appears] --> B[Read reset time]
    B --> C[Wait for reset + 60 s]
    C --> D{Same chat and<br>empty message box?}
    D -- Yes --> E[Send continue]
    D -- No --> F[Send nothing]
```

The page is checked every 3 seconds until a reset time is found, then a single send is scheduled. Times use your browser's local timezone.

## ⚠️ Good to know

- **It does not bypass usage limits.** It only waits for the reset, and sending `continue` counts towards your usage like any other message.
- **The notice must be in English** with a 12 hour time, for example `Your usage limit resets at 3:50 AM`. The panel language does not affect this.
- **One detection per page load.** Refresh the page before you need it to catch another reset.
- **Claude's interface can change.** If that breaks detection or sending, please open an issue.

## 🔒 Privacy

Everything runs locally in your browser. The script makes no network requests of its own and has no analytics. Your settings, the detected reset time and the address of that chat are kept in the browser's local storage.

## 🐛 Support

Found a bug? [Open an issue](https://github.com/Berwiin/claude-auto-continue/issues) and include your browser and the exact wording of the limit notice.

## 📄 License

Released under the [MIT License](./LICENSE).

<div align="center">
<sub>Unofficial community project. Not affiliated with or endorsed by Anthropic.</sub>
</div>
