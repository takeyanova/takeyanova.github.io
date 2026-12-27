/**
 * 构建前自动解析 src/data/music.json 中的网易云单曲/歌单链接：
 * 1. 自动剥离 uct2 等分享跟踪参数
 * 2. 通过网易云公开接口补齐全部曲目元数据（歌名、歌手、专辑、HTTPS 高清封面）
 * 3. 使用 sharp 提取每张专辑封面的主色调与辅色，供 /music/ 极光渐变背景使用
 * 4. 缓存到 src/data/music-cache.json，防止 CI 偶发限流导致构建失败
 *
 * 注意：公开缓存中绝不写入歌单名称，保持前台为纯净统一的封面墙。
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const MUSIC_DATA_PATH = path.resolve("src/data/music.json");
const CACHE_PATH = path.resolve("src/data/music-cache.json");

const HEADERS = {
	"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
	Referer: "https://music.163.com/",
};

function parseNetEaseUrl(rawUrl) {
	if (!rawUrl || typeof rawUrl !== "string") return null;
	const songMatch = rawUrl.match(/song\?(?:[^#]*&)?id=(\d+)/i);
	if (songMatch) return { type: "song", id: songMatch[1] };
	const playlistMatch = rawUrl.match(/playlist\?(?:[^#]*&)?id=(\d+)/i);
	if (playlistMatch) return { type: "playlist", id: playlistMatch[1] };
	return null;
}

function toHttps(url) {
	if (!url) return "";
	return url.replace(/^http:\/\//i, "https://");
}

function rgbToHex(r, g, b) {
	const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
	return (
		"#" +
		[clamp(r), clamp(g), clamp(b)]
			.map((v) => v.toString(16).padStart(2, "0"))
			.join("")
	);
}

function saturation(r, g, b) {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	if (max === 0) return 0;
	return (max - min) / max;
}

function luminance(r, g, b) {
	return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** 从封面缩略图中提取最具有氛围感的主色与辅色 */
async function extractPalette(coverUrl) {
	const fallback = { primary: "#7fc4ff", secondary: "#a7c8ff" };
	if (!coverUrl) return fallback;
	try {
		const res = await fetch(`${coverUrl}?param=64y64`, { headers: HEADERS });
		if (!res.ok) return fallback;
		const buf = Buffer.from(await res.arrayBuffer());
		const { data, info } = await sharp(buf)
			.resize(24, 24, { fit: "cover" })
			.removeAlpha()
			.raw()
			.toBuffer({ resolveWithObject: true });

		const buckets = new Map();
		for (let i = 0; i < data.length; i += info.channels) {
			const r = data[i];
			const g = data[i + 1];
			const b = data[i + 2];
			const lum = luminance(r, g, b);
			// 过滤过黑或过白像素，让背景极光更有色彩层次
			if (lum < 0.08 || lum > 0.94) continue;
			const key = `${Math.floor(r / 32)}-${Math.floor(g / 32)}-${Math.floor(b / 32)}`;
			const entry = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0, sat: 0 };
			entry.r += r;
			entry.g += g;
			entry.b += b;
			entry.count += 1;
			entry.sat += saturation(r, g, b);
			buckets.set(key, entry);
		}

		if (buckets.size === 0) return fallback;

		const ranked = Array.from(buckets.values())
			.map((e) => {
				const r = e.r / e.count;
				const g = e.g / e.count;
				const b = e.b / e.count;
				const avgSat = e.sat / e.count;
				// 兼顾出现面积与饱和度，得到自然耐看的专辑氛围色
				const score = e.count * (0.45 + avgSat * 1.6);
				return { r, g, b, score };
			})
			.sort((a, b) => b.score - a.score);

		const first = ranked[0];
		const second =
			ranked.find((c) => {
				const dist =
					Math.abs(c.r - first.r) +
					Math.abs(c.g - first.g) +
					Math.abs(c.b - first.b);
				return dist > 85;
			}) ||
			ranked[1] ||
			first;

		return {
			primary: rgbToHex(first.r, first.g, first.b),
			secondary: rgbToHex(second.r, second.g, second.b),
		};
	} catch {
		return fallback;
	}
}

async function fetchSongDetails(ids) {
	if (!ids.length) return [];
	const results = [];
	// 分批请求，避免 URL 过长
	for (let i = 0; i < ids.length; i += 25) {
		const chunk = ids.slice(i, i + 25);
		const apiUrl = `https://music.163.com/api/song/detail/?ids=[${chunk.join(",")}]`;
		const res = await fetch(apiUrl, { headers: HEADERS });
		if (!res.ok) continue;
		const json = await res.json();
		for (const s of json.songs || []) {
			results.push({
				id: String(s.id),
				title: s.name || "未知曲目",
				artist: (s.artists || []).map((a) => a.name).join(" / ") || "未知歌手",
				album: s.album?.name || "",
				cover: toHttps(s.album?.picUrl || ""),
				url: `https://music.163.com/song?id=${s.id}`,
			});
		}
	}
	return results;
}

async function fetchPlaylistTrackIds(playlistId) {
	const apiUrl = `https://music.163.com/api/v6/playlist/detail?id=${playlistId}`;
	const res = await fetch(apiUrl, { headers: HEADERS });
	if (!res.ok) return [];
	const json = await res.json();
	const trackIds = (json.playlist?.trackIds || []).map((t) => String(t.id));
	if (trackIds.length > 0) return trackIds;
	return (json.playlist?.tracks || []).map((t) => String(t.id));
}

async function main() {
	if (!fs.existsSync(MUSIC_DATA_PATH)) {
		console.warn("⚠️ 未找到 src/data/music.json，跳过音乐封面抓取");
		return;
	}

	const rawConfig = JSON.parse(fs.readFileSync(MUSIC_DATA_PATH, "utf-8"));
	const existingCache = fs.existsSync(CACHE_PATH)
		? JSON.parse(fs.readFileSync(CACHE_PATH, "utf-8"))
		: { tracks: [] };

	const cacheById = new Map(
		(existingCache.tracks || []).map((t) => [String(t.id), t]),
	);

	// 1. 展开所有单曲与歌单 ID（保留录入顺序并去重）
	const orderedIds = [];
	const notesById = new Map();
	const seen = new Set();

	const addId = (id, note) => {
		const sid = String(id);
		if (note && !notesById.has(sid)) notesById.set(sid, note);
		if (!seen.has(sid)) {
			seen.add(sid);
			orderedIds.push(sid);
		}
	};

	for (const item of rawConfig.items || []) {
		const parsed = parseNetEaseUrl(item.url);
		if (!parsed) {
			console.warn(`⚠️ 跳过无法识别的链接: ${item.url}`);
			continue;
		}
		if (parsed.type === "song") {
			addId(parsed.id, item.note || "");
		} else {
			try {
				const ids = await fetchPlaylistTrackIds(parsed.id);
				for (const tid of ids) addId(tid, "");
			} catch (err) {
				console.warn(`⚠️ 拉取歌单 ${parsed.id} 失败，将使用缓存:`, err.message);
			}
		}
	}

	// 若在线展开失败且已有缓存，则直接保留旧缓存不破坏站点构建
	if (orderedIds.length === 0 && (existingCache.tracks || []).length > 0) {
		console.warn("⚠️ 未获取到新曲目，保留现有 music-cache.json");
		return;
	}

	// 2. 只抓取缓存中缺失或没有主色信息的曲目
	const missingIds = orderedIds.filter((id) => {
		const cached = cacheById.get(id);
		return !cached || !cached.cover || !cached.primary;
	});

	if (missingIds.length > 0) {
		try {
			const fetched = await fetchSongDetails(missingIds);
			for (const song of fetched) {
				const palette = await extractPalette(song.cover);
				cacheById.set(song.id, {
					...song,
					primary: palette.primary,
					secondary: palette.secondary,
				});
			}
		} catch (err) {
			console.warn("⚠️ 抓取歌曲详情失败，已保留可用缓存:", err.message);
		}
	}

	// 3. 按顺序组装最终纯净曲目列表
	const tracks = orderedIds
		.map((id) => {
			const t = cacheById.get(id);
			if (!t) return null;
			return {
				id: t.id,
				title: t.title,
				artist: t.artist,
				album: t.album,
				cover: toHttps(t.cover),
				url: `https://music.163.com/song?id=${t.id}`,
				primary: t.primary || "#7fc4ff",
				secondary: t.secondary || "#a7c8ff",
				note: notesById.get(id) || t.note || "",
			};
		})
		.filter(Boolean);

	const output = {
		updatedAt: new Date().toISOString().slice(0, 10),
		tracks,
	};

	fs.writeFileSync(CACHE_PATH, JSON.stringify(output, null, 2) + "\n", "utf-8");
	console.log(`✅ 音乐墙同步完成：共 ${tracks.length} 首曲目（含主色提取）`);
}

main();
