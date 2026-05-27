import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	output: 'standalone',
	/** В dev не кэшируем чанки `/_next/static` в браузере — иначе после правок CSS часто «старый» UI. */
	async headers() {
		if (process.env.NODE_ENV !== 'development') {
			return [];
		}
		return [
			{
				source: '/_next/static/:path*',
				headers: [{ key: 'Cache-Control', value: 'no-store, must-revalidate' }],
			},
		];
	},
};

export default nextConfig;
