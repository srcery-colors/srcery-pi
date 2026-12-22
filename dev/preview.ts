// Development helpers: /srcery-preview shows every theme color of the active theme,
// /srcery-fetch shows a shareable summary with the palette.
import { type ExtensionAPI, getMarkdownTheme } from "@earendil-works/pi-coding-agent";
import { Markdown, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import { readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TEXT_SAMPLE = `# Heading

Text with **bold**, *italic*, \`inline code\` and a [link](https://srcery.sh).

> A quote

- A list item

---`;

const CODE_SAMPLE = `\`\`\`ts
// comment
const answer: number = 42;
function greet(name: string) {
  return "hello " + name;
}
\`\`\`

\`\`\`
code block without a language
\`\`\``;

// Swatch columns, by token name. The first match wins; the last catches the rest.
const GROUPS: [string, (token: string) => boolean][] = [
	["Backgrounds", (t) => t.endsWith("Bg")],
	["Markdown", (t) => t.startsWith("md")],
	["Syntax", (t) => t.startsWith("syntax")],
	["Thinking", (t) => t.startsWith("thinking") && t !== "thinkingText" || t === "bashMode"],
	["Messages and tools", (t) => /^(userMessage|customMessage|tool)/.test(t)],
	["General", () => true],
];
const COLUMN = 26;

// Places blocks of lines side by side, wrapping to a new row when the width runs out.
function flow(blocks: string[][], blockWidth: number, width: number): string[] {
	const perRow = Math.max(1, Math.floor(width / blockWidth));
	const out: string[] = [];
	for (let i = 0; i < blocks.length; i += perRow) {
		const row = blocks.slice(i, i + perRow);
		const height = Math.max(...row.map((block) => block.length));
		for (let y = 0; y < height; y++) {
			const cells = row.map((block) => {
				const line = truncateToWidth(block[y] ?? "", blockWidth);
				return line + " ".repeat(Math.max(0, blockWidth - visibleWidth(line)));
			});
			out.push(truncateToWidth(cells.join(""), width));
		}
		out.push("");
	}
	return out;
}

// Copied from srcery-palette's palette.json.
const PALETTE = {
	black: "#121110",
	red: "#EF2F27",
	green: "#519F50",
	yellow: "#FBB829",
	blue: "#2C78BF",
	magenta: "#E02C6D",
	cyan: "#0AAEB3",
	white: "#C5B088",
	bright_black: "#917E6B",
	bright_red: "#F75341",
	bright_green: "#98BC37",
	bright_yellow: "#FED06E",
	bright_blue: "#68A8E4",
	bright_magenta: "#FF5C8F",
	bright_cyan: "#2BE4D0",
	bright_white: "#FCE8C3",
	hard_black: "#0E0D0C",
	gray1: "#1C1B19",
	gray2: "#262522",
	gray3: "#312F2C",
	gray4: "#3B3935",
	gray5: "#45433E",
	gray6: "#504D47",
	orange: "#FF5F00",
	bright_orange: "#FF8700",
	teal: "#008080",
	dim_green: "#2E5C2E",
	dark_green: "#294229",
	dark_red: "#4F2321",
	dark_blue: "#1E5181",
	dark_yellow: "#433519",
};
type Color = keyof typeof PALETTE;

const BASE: Color[] = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
const GRAYS: Color[] = ["hard_black", "gray1", "gray2", "gray3", "gray4", "gray5", "gray6"];
const EXTRA: Color[] = ["orange", "bright_orange", "teal", "dim_green", "dark_green", "dark_red", "dark_blue", "dark_yellow"];

const LOGO = [
	"  ████████████████",
	"  ████████████████",
	"      ████    ████",
	"      ████    ████",
	"      ████    ████",
	"      ████    ████",
	"    ████      ████",
	"    ████      ██████",
];

// Exact palette colors, so the swatches don't depend on the terminal's own 16 colors.
function paint(color: Color, text: string): string {
	const rgb = [1, 3, 5].map((i) => parseInt(PALETTE[color].slice(i, i + 2), 16));
	return `\x1b[38;2;${rgb.join(";")}m${text}\x1b[39m`;
}

function fetchLines(theme: any): string[] {
	const info: [string, string][] = [
		["Theme", "Srcery (dark)"],
		["For", "Pi coding agent"],
		["Website", "https://srcery.sh"],
		["Repo", "github.com/srcery-colors/srcery-pi"],
		["Palette", "github.com/srcery-colors/srcery-palette"],
		["Install", "pi install git:github.com/srcery-colors/srcery-pi"],
		["License", "MIT"],
	];
	const right = [
		theme.bold(paint("yellow", "srcery-pi")),
		paint("bright_black", "─".repeat(49)),
		...info.map(([key, value]) => `${theme.bold(paint("yellow", key.padEnd(9)))}${paint("bright_white", value)}`),
	];
	const head = right.map((line, i) => `${paint("yellow", (LOGO[i] ?? "").padEnd(24))}${line}`);

	// One row of swatches, two lines high, with an optional row of names above.
	const blocks = (colors: Color[]) => {
		const row = "  " + colors.map((c) => paint(c, "████████")).join(" ");
		return [row, row];
	};
	const bright = BASE.map((c) => `bright_${c}` as Color);

	return [
		...head,
		"",
		"  " + BASE.map((c) => paint("white", c.padEnd(8))).join(" "),
		...blocks(BASE),
		...blocks(bright),
		"",
		...blocks(GRAYS),
		...blocks(EXTRA),
	];
}

export default function (pi: ExtensionAPI) {
	const here = dirname(realpathSync(fileURLToPath(import.meta.url)));

	pi.registerEntryRenderer("srcery-preview", (_entry, _options, theme) => ({
		render(width: number) {
			const file = join(here, "../themes/srcery.json");
			const tokens = Object.keys(JSON.parse(readFileSync(file, "utf8")).colors);
			const columns = GROUPS.map(([title]) => [theme.bold(title)]);
			for (const token of tokens) {
				const column = columns[GROUPS.findIndex(([, match]) => match(token))]!;
				column.push(
					token.endsWith("Bg")
						? theme.bg(token as any, theme.fg("text", token.padEnd(COLUMN - 2)))
						: theme.fg(token as any, `██ ${token}`),
				);
				// Show how secondary text reads on each panel.
				if (token.endsWith("Bg")) {
					column.push(theme.bg(token as any, `${theme.fg("muted", "muted")} ${theme.fg("dim", "dim".padEnd(COLUMN - 8))}`));
				}
			}
			// General first, backgrounds last.
			columns.reverse();
			const sampleWidth = Math.min(width, 78);
			const samples = [TEXT_SAMPLE, CODE_SAMPLE].map((text) =>
				new Markdown(text, 0, 0, getMarkdownTheme()).render(sampleWidth - 2),
			);
			return [...flow(columns, COLUMN, width), ...flow(samples, sampleWidth, width)];
		},
		invalidate() {},
	}));

	pi.registerEntryRenderer("srcery-fetch", (_entry, _options, theme) => ({
		render: (width: number) => fetchLines(theme).map((line) => truncateToWidth(line, width)),
		invalidate() {},
	}));

	pi.registerCommand("srcery-fetch", {
		description: "Show a shareable Srcery summary and palette",
		handler: async () => pi.appendEntry("srcery-fetch", {}),
	});

	pi.registerCommand("srcery-preview", {
		description: "Show every theme color",
		handler: async () => pi.appendEntry("srcery-preview", {}),
	});
}
