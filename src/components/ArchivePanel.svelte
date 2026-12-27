<script lang="ts">
import { onMount } from "svelte";
import I18nKey from "../i18n/i18nKey";
import { i18n } from "../i18n/translation";
import { getPostUrlBySlug, url } from "../utils/url-utils";

export let tags: string[] = [];
export let categories: string[] = [];
export let sortedPosts: Post[] = [];

interface Post {
	slug: string;
	data: {
		title: string;
		tags: string[];
		category?: string | null;
		published: Date;
	};
}

interface Group {
	year: number;
	posts: Post[];
}

let groups: Group[] = [];
let activeFilterLabel = "";

function formatDate(date: Date) {
	const d = new Date(date);
	const month = (d.getMonth() + 1).toString().padStart(2, "0");
	const day = d.getDate().toString().padStart(2, "0");
	return `${month}-${day}`;
}

onMount(() => {
	const params = new URLSearchParams(window.location.search);
	tags = params.has("tag") ? params.getAll("tag") : [];
	categories = params.has("category") ? params.getAll("category") : [];
	const uncategorized = params.get("uncategorized");

	let filteredPosts: Post[] = sortedPosts;

	if (tags.length > 0) {
		activeFilterLabel = `标签：#${tags.join(" #")}`;
		filteredPosts = filteredPosts.filter(
			(post) =>
				Array.isArray(post.data.tags) &&
				post.data.tags.some((tag) => tags.includes(tag)),
		);
	}

	if (categories.length > 0) {
		activeFilterLabel = `分类：${categories.join(" / ")}`;
		filteredPosts = filteredPosts.filter(
			(post) => post.data.category && categories.includes(post.data.category),
		);
	}

	if (uncategorized) {
		activeFilterLabel = "未分类";
		filteredPosts = filteredPosts.filter((post) => !post.data.category);
	}

	const grouped = filteredPosts.reduce(
		(acc, post) => {
			const year = new Date(post.data.published).getFullYear();
			if (!acc[year]) acc[year] = [];
			acc[year].push(post);
			return acc;
		},
		{} as Record<number, Post[]>,
	);

	groups = Object.keys(grouped)
		.map((yearStr) => ({
			year: Number.parseInt(yearStr, 10),
			posts: grouped[Number.parseInt(yearStr, 10)],
		}))
		.sort((a, b) => b.year - a.year);
});
</script>

<div class="flex flex-col gap-5">
	{#if activeFilterLabel}
		<div class="flex items-center justify-between rounded-full bg-[var(--g-surface)] px-5 py-2.5 shadow-[var(--g-shadow-1)] text-[13px]">
			<span class="text-[var(--g-ink-muted)]">当前筛选：<strong class="font-[540] text-[var(--g-ink)]">{activeFilterLabel}</strong></span>
			<a href={url("/archive/")} class="text-[var(--g-link)] hover:underline">清除筛选</a>
		</div>
	{/if}

	{#if groups.length > 0}
		{#each groups as group}
			<section class="gemini-surface-card px-6 py-6 md:px-8">
				<div class="mb-4 flex items-baseline justify-between">
					<h2 class="text-[22px] leading-[28px] font-[350] text-[var(--g-ink)] font-mono">
						{group.year}
					</h2>
					<span class="rounded-full bg-[var(--g-chip)] px-3 py-0.5 text-[12px] font-medium text-[var(--g-ink-muted)]">
						{group.posts.length} {i18n(group.posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount)}
					</span>
				</div>

				<div class="flex flex-col gap-1">
					{#each group.posts as post}
						<a
							href={getPostUrlBySlug(post.slug)}
							class="group flex items-center justify-between gap-4 rounded-full px-4 py-2.5 hover:bg-[var(--g-chip-soft)] transition-colors"
						>
							<div class="flex min-w-0 items-center gap-4">
								<span class="shrink-0 font-mono text-[13px] text-[var(--g-ink-quiet)]">
									{formatDate(post.data.published)}
								</span>
								<span class="truncate text-[15px] leading-[20px] font-[450] text-[var(--g-ink)] group-hover:text-[var(--g-link)] transition-colors">
									{post.data.title}
								</span>
							</div>
							{#if post.data.tags?.length}
								<div class="hidden sm:flex shrink-0 items-center gap-1.5">
									{#each post.data.tags.slice(0, 3) as t}
										<span class="rounded-full bg-[var(--g-canvas)] px-2.5 py-0.5 text-[12px] text-[var(--g-ink-quiet)]">
											#{t}
										</span>
									{/each}
								</div>
							{/if}
						</a>
					{/each}
				</div>
			</section>
		{/each}
	{:else}
		<div class="gemini-surface-card px-8 py-12 text-center text-[15px] text-[var(--g-ink-quiet)]">
			暂无文章，去 <a href={url("/admin/")} data-no-swup class="text-[var(--g-link)] underline decoration-dotted underline-offset-4">写作后台</a> 写第一篇吧。
		</div>
	{/if}
</div>
