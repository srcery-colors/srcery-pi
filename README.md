<p align="center">
  <img src="https://raw.githubusercontent.com/srcery-colors/srcery-assets/master/logo/logo.svg">
</p>

<p align="center">
  <a href="https://srcery.sh">
    <img alt="Website" src="https://img.shields.io/website?url=https%3A%2F%2Fsrcery.sh&up_color=%23519f50&down_color=%23ef2f27&style=flat-square&labelColor=%23312f2c">
  </a>
  <a href="https://discord.gg/G6vBMmZ">
    <img alt="Discord" src="https://img.shields.io/discord/714101903377694741?style=flat-square&logo=discord&logoColor=%23fce8c3&label=Discord&labelColor=%23312f2c&color=%232c78bf">
  </a>
  <a href="https://www.npmjs.com/package/@srcery-colors/srcery-palette">
    <img alt="Palette version" src="https://img.shields.io/npm/v/@srcery-colors/srcery-palette?color=%23FBB829&label=Palette%20version&logo=npm&logoColor=%23fce8c3&style=flat-square&labelColor=%23312f2c">
  </a>
</p>

<p align="center">
  An occult color scheme for the <a href="https://github.com/earendil-works/pi">Pi</a>
  coding agent. Clearly defined contrasting colors with a pinch of earthly tint
  for that lived-in feel.
</p>

## Screenshots

![Srcery theme in Pi](assets/images/screenshot.png)

<details>
<summary>All theme colors</summary>

![Every Srcery theme color in Pi, with markdown and code samples](assets/images/preview.png)

</details>

## Requirements

- [Pi](https://github.com/earendil-works/pi)
- A terminal with 24-bit color. Pi approximates the colors on 256-color
  terminals.

> [!TIP]
> The theme is designed for the Srcery background. We maintain a
> [repository of terminal configurations](https://github.com/srcery-colors/srcery-terminal)
> to set your terminal colors to match.

## Installation

```sh
pi install git:github.com/srcery-colors/srcery-pi
```

<details>
<summary>Manually</summary>

Copy [themes/srcery.json](./themes/srcery.json) to `~/.pi/agent/themes/`.

</details>

## Usage

Open `/settings` in Pi, select **Theme** and choose `srcery`.

## Contributing

Issues and pull requests are welcome. All colors come from the
[Srcery palette](https://github.com/srcery-colors/srcery-palette).

To see every theme color on one screen, start Pi from a clone of this repository
and run `/srcery-preview`. `/srcery-fetch` shows a summary with the palette.

```sh
pi -e ./dev/preview.ts
```

## License

Released under the [MIT License](./LICENSE).
