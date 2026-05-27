import { notFound } from 'next/navigation';
import { GroupWorkspace } from '@/components/groups/group-workspace';
import { fetchGroupArticles, fetchGroupDetail } from '@/lib/api/server';

type Props = { params: Promise<{ id: string }> };

export default async function GroupPage({ params }: Props) {
	const { id } = await params;
	const groupId = Number(id);
	if (!Number.isFinite(groupId) || groupId <= 0) {
		notFound();
	}
	const [group, articles] = await Promise.all([
		fetchGroupDetail(groupId),
		fetchGroupArticles(groupId),
	]);
	if (!group) {
		notFound();
	}
	return <GroupWorkspace group={group} articles={articles} />;
}
