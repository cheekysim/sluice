import type { Actions, PageServerLoad } from './$types';
import { hasPermission, requirePermission } from '$lib/server/permissions';
import { fail } from '@sveltejs/kit';
import { agent } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals }) => {
	await requirePermission(locals, 'nodes.read');
	const nodes = await locals.db.query.agent.findMany({
		columns: { agentId: true, agentName: true, agentIP: true, agentVersion: true }
	});
	return { nodes, canWrite: await hasPermission(locals, 'nodes.write') };
};

export const actions = {
	deleteNode: async ({ request, locals }) => {
		await requirePermission(locals, 'nodes.manage');
		const id = (await request.formData()).get('id');
		if (typeof id !== 'string') return fail(400, { success: false });

		if (id === locals.user?.id) {
			return fail(400, { success: false, message: 'You cannot delete your own account' });
		}

		await locals.db.delete(agent).where(eq(agent.agentId, id));

		const nodes = await locals.db.query.agent.findMany({
			columns: { agentId: true, agentName: true, agentIP: true, agentVersion: true }
		});
		return { success: true, nodes };
	}
} satisfies Actions;
