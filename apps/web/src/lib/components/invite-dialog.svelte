<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { ScrollArea } from '$lib/components/ui/scroll-area/index.js';
	import ClipboardIcon from '@lucide/svelte/icons/clipboard';
	import { toast } from 'svelte-sonner';
	import { inviteTimes } from '$lib/invite-times';

	const getInviteTimeLabel = (value: string) => {
		const item = inviteTimes.find((item) => item.value === value);
		return item ? item.label : '';
	};

	let {
		open = $bindable(false),
		token,
		email,
		inviteValidFor
	}: { open?: boolean; token: string; email: string; inviteValidFor: string } = $props();

	const origin = page.url.origin;
	const inviteLink = $derived(
		`${origin}/invite?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`
	);
</script>

<Dialog.Root bind:open>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Invite created successfully</Dialog.Title>
			<Dialog.Description
				>The invite has been created. The user must access the link below to accept the invitation.
			</Dialog.Description>
		</Dialog.Header>
		<div class="min-w-0 space-y-2">
			<p>This invite will expire in {getInviteTimeLabel(inviteValidFor)}.</p>
			<div class="flex flex-row items-center gap-2 rounded-md border p-2">
				<ScrollArea
					orientation="horizontal"
					class="min-w-0 flex-1 [&_[data-scroll-area-viewport]>div]:block!"
				>
					<div class="whitespace-nowrap">{inviteLink}</div>
				</ScrollArea>
				<Button
					class="shrink-0"
					onclick={() => {
						navigator.clipboard.writeText(inviteLink);
						toast.success('Invite Copied to clipboard');
					}}><ClipboardIcon /></Button
				>
			</div>
		</div>
		<Dialog.Footer>
			<Dialog.Close>Close</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
