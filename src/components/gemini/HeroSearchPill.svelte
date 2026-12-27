<script lang="ts">
import Icon from "@iconify/svelte";
import { onMount } from "svelte";
import type { QuickSearchItem } from "@/types/config";

export let placeholder = "搜索文章、作品或笔记...";
export let adminNewPostUrl = "/admin/#/collections/posts/new";
export let items: QuickSearchItem[] = [];

let query = "";
let scope: "全部" | "文章" | "档案" = "全部";
let scopeOpen = false;
let focused = false;
let pagefindReady = false;
let pagefindResults: { title: string; url: string; excerpt: string; kind: string }[] = [];

const scopes: ("全部" | "文章" | "档案")[] = ["全部", "文章", "档案"];

function selectScope(next: "全部" | "文章" | "档案") {
	scope = next;
	scopeOpen = false;
	if (query.trim()) runSearch(query);
}

async function runSearch(raw: string) {
	const q = raw.trim().toLowerCase();
	if (!q) {
		pagefindResults = [];
		return;
	}

	const localHits = items
		.filter((item) => {
			if (scope !== "全部" && item.kind !== scope) return false;
			const hay = `${item.title} ${item.description} ${item.category ?? ""} ${item.tags.join(" ")}`.toLowerCase();
			return hay.includes(q);
		})
		.slice(0, 8)
		.map((item) => ({
			title: item.title,
			url: item.url,
			excerpt: item.description || item.tags.map((t) => `#${t}`).join(" "),
			kind: item.kind,
		}));

	if (import.meta.env.PROD && pagefindReady && window.pagefind && scope !== "档案") {
		try {
			const res = await window.pagefind.search(raw);
			const pfData = await Promise.all(res.results.slice(0, 6).map((r: any) => r.data()));
			const seen = new Set(localHits.map((h) => h.url));
			const merged = [...localHits];
			for (const hit of pfData) {
				if (!seen.has(hit.url)) {
					merged.push({
						title: hit.meta?.title || "未命名页面",
						url: hit.url,
						excerpt: hit.excerpt || "",
						kind: hit.url.includes("/profile") ? "档案" : "文章",
					});
					seen.add(hit.url);
				}
			}
			pagefindResults = merged.slice(0, 8);
			return;
		} catch {
			// Fall back silently to local index
		}
	}

	pagefindResults = localHits;
}

onMount(() => {
	const checkReady = () => {
		pagefindReady =
			typeof window !== "undefined" &&
			!!window.pagefind &&
			typeof window.pagefind.search === "function";
	};
	checkReady();
	document.addEventListener("pagefindready", checkReady);

	const handleDocClick = (e: MouseEvent) => {
		const target = e.target as HTMLElement | null;
		if (!target?.closest("#gemini-hero-search")) {
			focused = false;
			scopeOpen = false;
		}
	};
	document.addEventListener("click", handleDocClick);
	return () => {
		document.removeEventListener("pagefindready", checkReady);
		document.removeEventListener("click", handleDocClick);
	};
});

// Trigger search only in browser (avoid async call during Astro SSR)
$: if (typeof window !== "undefined") {
	void runSearch(query);
}
</script>

<div id="gemini-hero-search" class="relative w-full max-w-[660px] mx-auto">
	<!-- Signature 64px White Prompt Pill (rounded-[32px], Level 2 Shadow, Zero Border) -->
	<div
		class="flex h-16 w-full items-center rounded-[32px] bg-[var(--g-surface)] px-3 sm:px-4 shadow-[var(--g-shadow-2)] transition-shadow duration-200"
	>
		<!-- Left '+' Action: Quick jump to Admin New Post -->
		<a
			href={adminNewPostUrl}
			data-no-swup
			aria-label="在后台写新文章"
			title="在后台写新文章"
			class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--g-ink-icon)] hover:bg-[var(--g-chip)] hover:text-[var(--g-ink-black)] transition-colors"
		>
			<Icon icon="material-symbols:add-rounded" class="text-[24px]" />
		</a>

		<!-- Center Input -->
		<input
			type="search"
			bind:value={query}
			on:focus={() => (focused = true)}
			placeholder={placeholder}
			aria-label="全站搜索"
			class="mx-2 sm:mx-3 h-full min-w-0 flex-1 bg-transparent text-[15px] sm:text-[17px] leading-[24px] font-normal text-[var(--g-ink)] placeholder:text-[var(--g-ink-quiet)] outline-none"
		/>

		<!-- Right Scope Picker (Transparent Pill like Gemini 'Auto') -->
		<div class="relative shrink-0">
			<button
				type="button"
				on:click={() => (scopeOpen = !scopeOpen)}
				class="inline-flex h-10 items-center gap-1 rounded-full px-3.5 text-[14px] leading-[20px] font-medium text-[var(--g-ink-muted)] hover:bg-[var(--g-chip)] transition-colors"
			>
				<span>{scope}</span>
				<Icon icon="material-symbols:keyboard-arrow-down-rounded" class="text-[18px]" />
			</button>

			{#if scopeOpen}
				<div class="absolute right-0 top-12 z-40 w-28 rounded-[20px] bg-[var(--g-surface)] p-1.5 shadow-[var(--g-shadow-2)]">
					{#each scopes as s}
						<button
							type="button"
							on:click={() => selectScope(s)}
							class="flex w-full items-center justify-between rounded-full px-3 py-1.5 text-[13px] transition-colors
							{scope === s ? 'bg-[var(--g-chip)] font-[540] text-[var(--g-ink-black)]' : 'text-[var(--g-ink)] hover:bg-[var(--g-chip-soft)]'}"
						>
							<span>{s}</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Far-Right Icon -->
		{#if query}
			<button
				type="button"
				on:click={() => (query = "")}
				aria-label="清空搜索"
				class="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--g-ink-black)] hover:bg-[var(--g-chip)] transition-colors"
			>
				<Icon icon="material-symbols:close-rounded" class="text-[20px]" />
			</button>
		{:else}
			<span
				class="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--g-ink-black)]"
				aria-hidden="true"
			>
				<Icon icon="material-symbols:search-rounded" class="text-[20px]" />
			</span>
		{/if}
	</div>

	<!-- Floating Search Results -->
	{#if focused && query.trim().length > 0}
		<div class="search-panel absolute left-0 right-0 top-[72px] z-40 max-h-[380px] overflow-y-auto rounded-[28px] bg-[var(--g-surface)] p-2.5 shadow-[var(--g-shadow-2)]">
			{#if pagefindResults.length > 0}
				<div class="flex flex-col gap-1">
					{#each pagefindResults as hit}
						<a
							href={hit.url}
							on:click={() => (focused = false)}
							class="group flex flex-col gap-0.5 rounded-[20px] px-4 py-3 hover:bg-[var(--g-chip-soft)] transition-colors"
						>
							<div class="flex items-center justify-between gap-2">
								<span class="text-[15px] leading-[20px] font-[540] text-[var(--g-ink)] group-hover:text-[var(--g-link)] transition-colors">
									{hit.title}
								</span>
								<span class="shrink-0 rounded-full bg-[var(--g-chip)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--g-ink-muted)]">
									{hit.kind}
								</span>
							</div>
							{#if hit.excerpt}
								<p class="line-clamp-2 text-[13px] leading-[18px] text-[var(--g-ink-quiet)]">
									{@html hit.excerpt}
								</p>
							{/if}
						</a>
					{/each}
				</div>
			{:else}
				<div class="px-4 py-6 text-center text-[13px] text-[var(--g-ink-quiet)]">
					未找到与 “{query}” 相关的内容，换个关键词试试。
				</div>
			{/if}
		</div>
	{/if}
</div>
