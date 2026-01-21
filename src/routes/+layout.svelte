<script>
  import "./layout.css";
  import favicon from "$lib/assets/dreamIco.png";
  import { injectAnalytics } from "@vercel/analytics/sveltekit";
  let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
{@render children()}
