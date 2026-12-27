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
	title: "音乐角落",
	statusText: "播放器接口已预留",
	trackName: "本命：初星学园（学マス）",
	artist: "日系电音 · 乐队 · 偶像企划",
	note: "默认零第三方音频脚本，保证首屏速度与安全性。",
	link: "/profile/#music",
};
