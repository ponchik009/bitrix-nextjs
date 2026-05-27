import { GroupsWorkspace } from '@/components/groups/groups-workspace';
import { fetchMyGroups } from '@/lib/api/server';

export const metadata = { title: 'Группы' };

export default async function GroupsPage() {
	const groups = await fetchMyGroups();
	return (
		<div className="mx-auto max-w-3xl px-4 py-10">
			<GroupsWorkspace initialGroups={groups} />
		</div>
	);
}
