/*
 * Part of the release build: html_job in .gitlab-ci.yml runs it before compiling.
 * It writes release-notes.md for the release page and puts the same notes into the in-game changelog.
 *
 * Each merge request merged since the last release is listed under the type in its "Release note" line:
 *     Release note (bug): Player-facing impact goes here. No technical details should be included. Keep it to one or two lines.
 *     Release note: No player-facing impact: A brief technical explanation of what is happening in one line.
 * Adding "anonymous" to the type, as in (bug, anonymous), thanks "Anonymous" instead of the commit's author.
 * docs/DoLX-ReleaseNotes.md explains how to write them.
 * The merge commits hold that text because the project's merge commit template includes %{description}.
 * Without a note, the title is used.
 *
 * DoLX_Changelog.md supplies the instructions and hand-written entries. An entry there that mentions a
 * merge request (such as !110) replaces the generated one.
 *
 * Usage: node devTools/release-notes.cjs <git directory with the history> <commit being released>
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const project = "Akoz/dol-xchange";
const projectUrl = `https://gitgud.io/${project}`;
const maintainer = "Akoz";
const additions = "Changes and Additions";
const fixes = "Fixes and Improvements";
const internal = "Behind the Scenes";
const sectionOf = { feature: additions, scenes: additions, improvement: fixes, bug: fixes };

const inGame = path.join(root, "game/special-xchange/DoLXAddition/costumUI/dolx-changelog.twee");
const [history, to] = process.argv.slice(2);

const git = (...args) => execFileSync("git", [`--git-dir=${path.resolve(history)}`, ...args], { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const lines = text => text.split("\n").filter(Boolean);
const warn = text => console.error(`WARNING: ${text}`);

/*
 * The newest release that doesn't already contain the given commit, so running a release again gives the same notes.
 * DoLX tags have three numbers (0.22.6, 0.22.4a). Vanilla tags have four (0.5.13.8).
 */
function previousRelease(to) {
	const tag = lines(git("tag", "--no-contains", to, "--sort=-creatordate")).find(name => /^\d+\.\d+\.\d+[a-z]*$/.test(name));
	if (!tag) throw new Error("No earlier release tag found in the history.");
	return tag;
}

function readCommits(from, to) {
	const vanilla = lines(git("tag", "--merged", to)).filter(name => /^\d+\.\d+\.\d+\.\d+$/.test(name));
	const log = git("log", "--format=%H%x1f%P%x1f%an%x1f%s%x1f%b%x1e", to, "--not", from, ...vanilla, "--");
	return log
		.split("\x1e")
		.map(entry => entry.trim())
		.filter(Boolean)
		.map(entry => {
			const [hash, parents, author, subject, body] = entry.split("\x1f");
			return { hash, parents: parents.split(" "), author, subject, body: (body || "").replace(/\r/g, "").trim() };
		});
}

/* The note runs from its heading to the next blank line or the Details heading. Bold and italic markers and struck-out text are removed. */
function parseNote(body) {
	const plain = body.split("\n").map(line => line.replace(/~~.+?~~|~~+/g, "").replace(/^[\s>]+/, "").trimEnd());
	const start = plain.findIndex(line => /^[#*_\s]*release notes?\b/i.test(line));
	if (start < 0) return null;
	const [, types = "", first] = plain[start].match(/^[#*_\s]*release notes?[*_:\s]*(?:\(([^)]*)\))?[*_:\s]*(.*)$/i);
	const rest = plain.slice(start + 1);
	if (!first) while (rest.length && !rest[0]) rest.shift();
	const end = rest.findIndex(line => !line || /^[#*_\s]*details\b/i.test(line) || line.startsWith("See merge request "));
	const text = [first, ...(end < 0 ? rest : rest.slice(0, end))].join(" ").replace(/\*+|__+|_+$/g, "").replace(/\s+/g, " ").trim();
	return { types: types.toLowerCase().split(/[\s,/]+/).filter(Boolean), text };
}

function readMergeRequest(commit) {
	const reference = commit.body.match(/^See merge request (\S+)!(\d+)\s*$/m);
	if (reference?.[1] !== project || /^Merge branch 'dev' into 'master'/.test(commit.subject)) return null;
	const id = Number(reference[2]);
	const note = parseNote(commit.body);
	const title = commit.body.split("\n")[0];
	const branch = lines(git("log", "--no-merges", "--format=%an", `${commit.parents[0]}..${commit.parents[1]}`));
	const request = { id, commit, author: branch[0] || commit.author, text: note?.text || title };
	const known = note?.types.filter(type => sectionOf[type]) || [];
	if (note?.types.includes("anonymous")) request.author = "Anonymous";
	if (!note?.text) request.missing = true;
	else if (/^no player-facing impact\b/i.test(note.text)) {
		request.section = internal;
		request.text = note.text.replace(/^no player-facing impact\s*[:.,-]?\s*/i, "");
		request.text = request.text ? request.text[0].toUpperCase() + request.text.slice(1) : title;
	} else if (!known.length) warn(`!${id} has no known type (bug, improvement, feature or scenes). Listed under ${fixes}.`);
	request.section ??= sectionOf[known.find(type => sectionOf[type] === additions) || known[0]] || fixes;
	return request;
}

/* Keeps the existing layout: the maintainer's entries first, then one "Thanks to" group per contributor. */
function renderSection(requests) {
	const entry = request => `- ${request.text} ([!${request.id}](${projectUrl}/-/merge_requests/${request.id}))`;
	const authors = [...new Set(requests.map(request => request.author))].sort((a, b) => (b === maintainer) - (a === maintainer) || a.localeCompare(b));
	return authors
		.map(author => {
			const own = requests.filter(request => request.author === author).map(entry);
			return author === maintainer ? own.join("\n") : `- **Thanks to ${author}:**\n${own.map(line => `  ${line}`).join("\n")}`;
		})
		.join("\n\n");
}

function insertSection(changelog, name, text) {
	const heading = `## ${name}`;
	const all = changelog.trimEnd().split("\n");
	const start = all.findIndex(line => line.trim() === heading);
	if (start < 0) return `${all.join("\n")}\n\n${heading}\n\n${text}\n`;
	const next = all.findIndex((line, i) => i > start && line.startsWith("## "));
	const end = next < 0 ? all.length : next;
	const before = all.slice(0, end).join("\n").trimEnd();
	return `${[before, text, all.slice(end).join("\n")].filter(Boolean).join("\n\n")}\n`;
}

/* Every character that SugarCube or HTML could treat as code is written as an entity, so note text can never run in the game. */
const escapeText = text => text.replace(/[^\p{L}\p{N} ,.:;?()]/gu, character => `&#${character.codePointAt(0)};`);

function renderInline(text) {
	return text
		.split(/(\*\*.+?\*\*|`[^`]+`|\[[^\]]*\]\(https?:\/\/[^\s)<>"]+\))/)
		.map(part => {
			const link = part.match(/^\[([^\]]*)\]\((.+)\)$/);
			if (link) return `<a href="${link[2].replace(/&/g, "&amp;")}" target="_blank" rel="noopener noreferrer">${escapeText(link[1])}</a>`;
			if (/^\*\*.+\*\*$/.test(part)) return `<strong>${escapeText(part.slice(2, -2))}</strong>`;
			if (/^`.+`$/.test(part)) return `<code>${escapeText(part.slice(1, -1))}</code>`;
			return escapeText(part);
		})
		.join("");
}

/* Turns the Markdown sections into the in-game layout: a heading with an icon, then a list with one nested level. */
function renderInGame(notes) {
	const sections = notes.split(/^## /m).slice(1).map(lines);
	return sections
		.filter(([name, ...body]) => !/^(Instructions|Changelog)\b/.test(name) && body.length)
		.map(([name, ...body]) => {
			const [type, icon] = name === additions ? ["new", "&#10022;"] : ["fixes", "&#9874;"];
			const items = [];
			for (const line of body) {
				const [, indent, text] = line.match(/^(\s*)(?:[-*]\s+)?(.*)$/);
				if (indent && items.length) items[items.length - 1].nested.push(renderInline(text));
				else items.push({ text: renderInline(text), nested: [] });
			}
			const list = items.map(({ text, nested }) => `<li>${text}${nested.length ? `<ul>${nested.map(entry => `<li>${entry}</li>`).join("")}</ul>` : ""}</li>`);
			return `\t\t<h2><span class="changelog-section-icon ${type}" aria-hidden="true">${icon}</span> ${escapeText(name)}</h2>\n\t\t<ul>\n\t\t\t${list.join(
				"\n\t\t\t"
			)}\n\t\t</ul>\n`;
		})
		.join("");
}

function main() {
	if (!history || !to) throw new Error("Usage: node devTools/release-notes.cjs <git directory with the history> <commit being released>");
	const from = previousRelease(to);
	const changelog = fs.readFileSync(path.join(root, "DoLX_Changelog.md"), "utf8").replace(/\r/g, "");
	const handWritten = new Set([...changelog.matchAll(/!(\d+)\b/g)].map(match => Number(match[1])));
	const commits = readCommits(from, to);
	const requests = commits
		.filter(commit => commit.parents.length > 1)
		.map(readMergeRequest)
		.filter(Boolean)
		.sort((a, b) => a.id - b.id);

	const missing = requests.filter(request => request.missing && !handWritten.has(request.id));
	if (missing.length) warn(`no release note, so the title is used: ${missing.map(request => `!${request.id}`).join(", ")}`);
	const covered = new Set(requests.flatMap(({ commit }) => lines(git("rev-list", `${commit.parents[0]}..${commit.parents[1]}`))));
	const direct = commits.filter(commit => commit.parents.length === 1 && !covered.has(commit.hash));
	if (direct.length) console.error("Commits without a merge request, not in the notes unless DoLX_Changelog.md covers them:");
	for (const commit of direct) console.error(`  ${commit.hash.slice(0, 10)} ${commit.author}: ${commit.subject}`);

	let notes = changelog;
	for (const name of [additions, fixes, internal]) {
		const listed = requests.filter(request => request.section === name && !handWritten.has(request.id));
		if (listed.length) notes = insertSection(notes, name, renderSection(listed));
	}

	const passage = fs.readFileSync(inGame, "utf8").replace(/\r/g, "");
	const start = passage.indexOf("\t\t<h2>");
	const end = passage.lastIndexOf("\t</div>\n<</widget>>");
	if (start < 0 || end < start) throw new Error("The in-game changelog's layout has changed, so the notes can't be added.");
	fs.writeFileSync(inGame, passage.slice(0, start) + renderInGame(notes) + passage.slice(end));
	fs.writeFileSync(path.join(root, "release-notes.md"), notes);
	console.log(`Release notes: ${requests.length} merge requests since ${from}.`);
}

main();
