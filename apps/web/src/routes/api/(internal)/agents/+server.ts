import { error, json } from '@sveltejs/kit';
import { ErrorCode, NatsError, RequestStrategy, StringCodec } from 'nats';
import { getNats } from '$lib/server/nats';
import { requirePermission } from '$lib/server/permissions';
import type { RequestHandler } from './$types';
import { agent } from '$lib/server/db/schema';

const sc = StringCodec();

/** Asks every connected agent for its details. */
export const GET: RequestHandler = async ({ locals }) => {
	await requirePermission(locals, 'nodes.read');

	const agents: { agentId: string; agentName: string; agentIP: string; agentVersion: string }[] =
		[];
	try {
		const nc = await getNats();
		const replies = await nc.requestMany('agent.query', sc.encode(''), {
			strategy: RequestStrategy.Timer,
			maxWait: 1500
		});
		for await (const reply of replies) {
			agents.push(JSON.parse(sc.decode(reply.data)));
		}
	} catch (err) {
		if (err instanceof NatsError && err.code === ErrorCode.NoResponders) {
			return json({ agents: [] });
		}
		console.error('Failed to query agents:', err);
		error(503, 'Failed to query agents');
	}

	// Save agents to db
	console.log(agents);
	await locals.db
		.insert(agent)
		.values(agents)
		.onConflictDoUpdate({
			target: agent.agentId,
			set: {
				agentName: agent.agentName,
				agentIP: agent.agentIP,
				agentVersion: agent.agentVersion
			}
		});

	return json({ agents });
};
