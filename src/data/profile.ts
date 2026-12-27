import profileJson from "./profile.json";

export type ArchiveItem = {
	title: string;
	year?: string;
	creator?: string;
	tag?: string;
	score?: string;
	status?:
		| "最爱"
		| "强烈推荐"
		| "推荐"
		| "通关"
		| "在玩"
		| "常玩"
		| "已看"
		| "在看"
		| "待玩"
		| "收藏";
	comment?: string;
	url?: string;
};

export type MusicGroup = {
	category: string;
	description: string;
	artists: string[];
};

export type ProfileDetails = {
	headline: string;
	intro: string;
	basics: { label: string; value: string }[];
	personality: string[];
	hobbies: { name: string; desc: string }[];
	musicGroups: MusicGroup[];
	anime: ArchiveItem[];
	novels: ArchiveItem[];
	games: ArchiveItem[];
	movies: ArchiveItem[];
};

export const profileDetails = profileJson as ProfileDetails;

export const musicSlotConfig = {
	enable: true,
	title: "声音收藏",
	statusText: "19 首封面流光墙",
	trackName: "声音收藏",
	artist: "点击封面直达网易云",
	note: "构建期自动提取每张专辑封面主色调。",
	link: "/music/",
};
