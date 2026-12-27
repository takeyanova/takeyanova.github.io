import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "我的个人空间",
	subtitle: "记录思考、作品与生活",
	lang: "zh_CN",
	themeColor: {
		hue: 215,
		fixed: true, // Gemini color discipline: single restrained sky-blue accent
	},
	banner: {
		enable: false,
		src: "assets/images/demo-banner.png",
		position: "center",
		credit: {
			enable: false,
			text: "",
			url: "",
		},
	},
	toc: {
		enable: true,
		depth: 2,
	},
	favicon: [],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		{
			name: "个人档案",
			url: "/profile/",
		},
		LinkPreset.Archive,
		LinkPreset.About,
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/demo-avatar.png",
	name: "你的昵称",
	bio: "记录日常思考、喜欢的音乐、动漫、小说与游戏。",
	links: [
		{
			name: "X / Twitter",
			icon: "fa6-brands:x-twitter",
			url: "https://x.com",
		},
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/takeyanova",
		},
		{
			name: "Steam",
			icon: "fa6-brands:steam",
			url: "https://store.steampowered.com",
		},
	],
};

export const geminiShellConfig = {
	brandName: "MySpace",
	greeting: "你好，欢迎来到我的个人空间。",
	searchPlaceholder: "搜索文章、作品或笔记...",
	locationLabel: "中国",
	locationSubtext: "Astro · GitHub Pages",
	adminUrl: "/admin/",
	adminLabel: "写作后台",
	newPostLabel: "写新文章",
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};
