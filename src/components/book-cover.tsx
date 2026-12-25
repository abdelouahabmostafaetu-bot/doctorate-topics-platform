"use client";

import { useState } from "react";

// غلاف كتاب مع بديل أنيق عند فشل تحميل الصورة (روابط خارجية قد تنقطع أحيانًا)
export function BookCover({
	src,
	title,
	className = "",
}: {
	src: string | null;
	title: string;
	className?: string;
}) {
	const [failed, setFailed] = useState(false);
	if (!src || failed) {
		return (
			<div
				className={`flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center ${className}`}
			>
				<span className="text-[10px] font-medium tracking-wide text-muted-foreground/70">
					BOOK
				</span>
				<span className="line-clamp-4 text-[11px] font-medium leading-4 text-muted-foreground">
					{title}
				</span>
			</div>
		);
	}
	return (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			src={src}
			alt={title}
			loading="lazy"
			referrerPolicy="no-referrer"
			onError={() => setFailed(true)}
			className={`h-full w-full object-cover ${className}`}
		/>
	);
}
