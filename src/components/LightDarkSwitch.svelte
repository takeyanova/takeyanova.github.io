<script lang="ts">
import { DARK_MODE, LIGHT_MODE } from "@constants/constants.ts";
import Icon from "@iconify/svelte";
import { getStoredTheme, setTheme } from "@utils/setting-utils.ts";
import { onMount } from "svelte";
import type { LIGHT_DARK_MODE } from "@/types/config.ts";

let mode: LIGHT_DARK_MODE = LIGHT_MODE;

onMount(() => {
	const stored = getStoredTheme();
	mode = stored === DARK_MODE ? DARK_MODE : LIGHT_MODE;
});

function toggleScheme() {
	mode = mode === DARK_MODE ? LIGHT_MODE : DARK_MODE;
	setTheme(mode);
}
</script>

<button
	type="button"
	aria-label={mode === DARK_MODE ? "切换到亮色模式" : "切换到暗色模式"}
	title={mode === DARK_MODE ? "切换到亮色模式" : "切换到暗色模式"}
	id="scheme-switch"
	on:click={toggleScheme}
	class="gemini-icon-btn inline-flex h-9 w-9 bg-[var(--g-chip-soft)] hover:bg-[var(--g-chip)] text-[var(--g-ink-black)]"
>
	{#if mode === DARK_MODE}
		<Icon icon="material-symbols:wb-sunny-outline-rounded" class="text-[19px]" />
	{:else}
		<Icon icon="material-symbols:dark-mode-outline-rounded" class="text-[19px]" />
	{/if}
</button>
