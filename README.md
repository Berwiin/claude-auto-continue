# Claude Auto Continue

A small Tampermonkey userscript for Claude.ai. It detects the usage-limit reset time and can send `continue` 60 seconds later.

![Claude Auto Continue interface preview](./assets/claude-auto-continue-final-preview.svg)

## Features

- Detects the reset time shown in Claude's usage-limit notice.
- Optionally sends `continue` 60 seconds after the reset.
- Includes a manual send button.
- Keeps the message composer untouched if it already contains text.
- Provides six interface languages: English, Czech, Spanish, German, French and Chinese.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open the [userscript](https://raw.githubusercontent.com/Berwiin/claude-auto-continue/main/claude-auto-continue.user.js).
3. Confirm the installation in Tampermonkey.
4. Open or refresh [Claude.ai](https://claude.ai/).

## Usage

Use the floating panel in Claude to enable or disable automatic continuation, select a language, or send `continue` manually.

The reset time is interpreted using the browser's local timezone. Automatic sending is limited to the chat in which the reset was detected.

## Notes

This userscript interacts with Claude's page interface, which may change. Compatibility is not guaranteed, and message delivery should always be checked.

The browser and tab must remain open for the scheduled action to run. The script does not bypass usage limits or guarantee that Claude will be available immediately after a reset.

## Privacy

The script runs locally in the browser on Claude.ai. Settings and reset information are stored in browser local storage; chat content is not sent to a third-party service.

## Support

Report bugs or compatibility issues in [GitHub Issues](https://github.com/Berwiin/claude-auto-continue/issues).

## License

[MIT](./LICENSE)

Unofficial community project. Not affiliated with or endorsed by Anthropic.
