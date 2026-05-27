import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
	const paths = new Set<string>(['/']);
	try {
		const body = (await request.json()) as { path?: string; paths?: string[] };
		if (Array.isArray(body.paths)) {
			for (const p of body.paths) {
				if (typeof p === 'string' && p.startsWith('/')) {
					paths.add(p);
				}
			}
		}
		if (body.path && typeof body.path === 'string' && body.path.startsWith('/')) {
			paths.add(body.path);
		}
	} catch {
		/* default / */
	}
	for (const path of paths) {
		revalidatePath(path);
	}
	return NextResponse.json({ ok: true, paths: [...paths] });
}
