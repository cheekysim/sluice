<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import { resolve } from '$app/paths';
	import type { Agent } from './columns';

	let { agent, id }: { agent: Agent; id: string } = $props();
	import AlertDelete from '$lib/components/alert-delete.svelte';

	let deleteDialogOpen = $state(false);
</script>

<Button
	variant="ghost"
	size="icon"
	aria-label={`Edit node ${agent.agentName}`}
	href={resolve('/(protected)/dashboard/(infrastructure)/nodes/[node]', { node: agent.agentId })}
>
	<PencilIcon />
</Button>
<Button
	variant="ghost"
	size="icon"
	aria-label={`Delete node ${agent.agentName}`}
	onclick={() => (deleteDialogOpen = true)}
>
	<TrashIcon class="text-destructive" />
</Button>

<!-- TODO: Remove row from datatable when deleted -->
<AlertDelete bind:open={deleteDialogOpen} {id} title="Delete Node?" action="?/deleteNode">
	This will permanently delete this node. View <a href={resolve('/dashboard/settings')}>Settings</a>
	to manage any related data.
</AlertDelete>
