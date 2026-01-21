<script>
  import "./layout.css";
  import favicon from "$lib/assets/dreamIco.png";

  let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
{@render children()}
